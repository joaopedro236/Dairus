import re
import time
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import ComplementNB
from sklearn.pipeline import FeatureUnion, make_pipeline
from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
from LLM.dataset import ALLOWED_CATEGORIES, generate_synthetic_dataset

_CACHED_MODEL = None
_LAST_TRAIN_TIME = 0
MODEL_CACHE_TTL = 3600

STOPWORDS_PT = [
    "a", "o", "as", "os", "de", "do", "da", "dos", "das", "em", "no", "na",
    "nos", "nas", "por", "para", "com", "sem", "sob", "sobre", "entre", "e",
    "ou", "mas", "que", "se", "como", "mais", "menos", "muito", "pouco",
    "seu", "sua", "seus", "suas", "um", "uma", "uns", "umas", "ao", "aos",
    "à", "às", "pelo", "pela", "pelos", "pelas", "isso", "isto", "aquilo",
    "veja", "conteudo", "conteúdo", "completo", "envolvendo", "gira", "torno",
]


def _clean_text(text: str) -> str:
    raw = text.lower()
    clean = re.sub(r"http\S+|www\S+", "", raw)
    clean = re.sub(r"[^a-záàâãéèêíïóôõöúçñ0-9\s]", "", clean)
    return re.sub(r"\s+", " ", clean).strip()


def identify_post_type(title: str = "", description: str = "") -> dict:
    global _CACHED_MODEL, _LAST_TRAIN_TIME
    now = time.time()

    if _CACHED_MODEL is None or (now - _LAST_TRAIN_TIME) > MODEL_CACHE_TTL:
        rows = generate_synthetic_dataset(total_per_category=2000)

        conn_posts = None
        cursor_posts = None
        try:
            conn_posts, cursor_posts = connect_database()
            cursor_posts.execute(
                """
                SELECT title, description, category
                FROM "Posts"
                WHERE category = ANY(%s)
                  AND (title IS NOT NULL OR description IS NOT NULL)
                """,
                (list(ALLOWED_CATEGORIES),),
            )
            db_rows = cursor_posts.fetchall()
            if db_rows:
                rows.extend(db_rows)
        except Exception as e:
            print(f"DB Read Warning: {str(e)}")
        finally:
            release_database(conn_posts, cursor_posts, poolPost)

        texts = list()
        categories = list()
        allowed_set = set(ALLOWED_CATEGORIES)

        for row_title, row_desc, category in rows:
            cat = str(category).strip().lower()
            if cat not in allowed_set:
                continue

            clean = _clean_text(f"{row_title or ''} {row_desc or ''}")
            if clean:
                texts.append(clean)
                categories.append(cat)

        vectorizer = FeatureUnion(
            [
                (
                    "words",
                    TfidfVectorizer(
                        ngram_range=(1, 2),
                        stop_words=STOPWORDS_PT,
                        sublinear_tf=True,
                    ),
                ),
                (
                    "chars",
                    TfidfVectorizer(
                        analyzer="char_wb",
                        ngram_range=(3, 5),
                        sublinear_tf=True,
                    ),
                ),
            ]
        )

        model = make_pipeline(vectorizer, ComplementNB(alpha=0.5))
        model.fit(texts, categories)

        _CACHED_MODEL = model
        _LAST_TRAIN_TIME = now

    new_clean = _clean_text(f"{title or ''} {description or ''}")
    if not new_clean:
        return {"Status": False, "Error": "Invalid text for analysis."}

    prediction = str(_CACHED_MODEL.predict([new_clean])[0])
    if prediction not in ALLOWED_CATEGORIES:
        prediction = ALLOWED_CATEGORIES[0]

    return {"Status": True, "type": prediction}
