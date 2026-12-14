from fastapi import APIRouter, Request
from Database.Conn.posts import connect_database,poolPost
from Database.Conn.users import connect_database as connect_user_database, poolUser
from Database.Conn.release_database import release_database
from Database.Conn.redis import redis_client
import json
from fastapi.encoders import jsonable_encoder
from Services.qrcode import get_qrcode
from LLM.dataset import ALLOWED_CATEGORIES
router = APIRouter()
CACHE_TTL = 60
CATEGORY_INDEX = {
    category: index
    for index, category in enumerate(ALLOWED_CATEGORIES)
}


def _include_reposted_status(response, session_token):
    reposted_ids = set()
    posts = response.get("posts", [])
    owner_session_tokens = [
        post.pop("_user_session_token", None)
        for post in posts
    ]
    session_tokens = list(
        {token for token in owner_session_tokens if token}
    )
    active_by_session_token = {}
    preference_scores = [0] * len(ALLOWED_CATEGORIES)
    conn_user = None
    cursor_user = None
    if session_token or session_tokens:
        try:
            conn_user, cursor_user = connect_user_database()
            if session_token:
                cursor_user.execute(
                    """
                    SELECT session_token, active, reposted, feed
                    FROM users
                    WHERE session_token = ANY(%s::uuid[])
                       OR session_token = %s::uuid
                    """,
                    (session_tokens, session_token)
                )
            else:
                cursor_user.execute(
                    """
                    SELECT session_token, active, reposted, feed
                    FROM users
                    WHERE session_token = ANY(%s::uuid[])
                    """,
                    (session_tokens,)
                )

            for user_session_token, active, reposted, feed in cursor_user.fetchall():
                user_session_token = str(user_session_token)
                active_by_session_token[user_session_token] = active
                if session_token and user_session_token == str(session_token):
                    reposted_ids = set(reposted or [])
                    preference_scores = [
                        int(feed[index] or 0) if feed and index < len(feed) else 0
                        for index in range(len(ALLOWED_CATEGORIES))
                    ]
        finally:
            release_database(conn_user, cursor_user, poolUser)

    def preference_score(post):
        category = str(post.get("category") or "").strip().lower()
        category_index = CATEGORY_INDEX.get(category)
        if category_index is None:
            return 0
        return preference_scores[category_index]

    posts.sort(key=preference_score, reverse=True)
    for post, owner_session_token in zip(posts, owner_session_tokens):
        post["active"] = active_by_session_token.get(owner_session_token, False)
        post["reposted"] = post["id"] in reposted_ids
        post.pop("category", None)
    return response


@router.get('/getPosts/{postsQuantity}')
def getPosts(postsQuantity: int, request: Request):
    connPosts = None
    cursorPosts = None
    session_token = request.cookies.get("user_session_token")
    cache_key = f"posts:getposts:{postsQuantity}:v5"
    cached_response = None
    try:
        cached = redis_client.get(cache_key)
        if cached:
            cached_response = json.loads(cached)
    except Exception as e:
        print(f'Redis Error {str(e)}')
    if cached_response:
        try:
            return _include_reposted_status(cached_response, session_token)
        except Exception as e:
            return {"Status": False, "Error": str(e)}
    try:
        connPosts, cursorPosts = connect_database()
        cursorPosts.execute("""
            SELECT
                p.id,
                p.title,
                p.description,
                p.image_url,
                p.likes,
                p.deslikes,
                p."viewsQuantity",
                p.chart_value,
                p.chart_type,
                p.link_qrcode,

                u.name,
                u.image_url AS user_image_url,

                COALESCE(c.comments, '[]'::json) AS comments,
                u.active AS user_active,
                u.session_token AS user_session_token,
                p.globe,
                p.globe_locations,
                p.category

            FROM "Posts" p

            LEFT JOIN users u
                ON p.session_token = u.session_token

            LEFT JOIN LATERAL (
                SELECT
                    json_agg(
                        json_build_object(
                            'text', comment.text,
                           
                            'name', cu.name,
                            'comment_image_url', cu.image_url,
                            'active', cu.active
                        )
                    ) AS comments

                FROM unnest(p.comments) WITH ORDINALITY AS comment(text, position)

                LEFT JOIN unnest(p.comments_session_token)
                    WITH ORDINALITY AS comment_user(session_token, position)
                    USING (position)

                LEFT JOIN users cu
                    ON cu.session_token = comment_user.session_token

            ) c ON TRUE
            ORDER BY p.id DESC
            LIMIT %s
        """, (postsQuantity,))
        results = cursorPosts.fetchall()
        posts = []
        for row in results:
            qrcode = None
            if row[9]:
                qrcode_result = get_qrcode(row[9])
                if qrcode_result["Status"]:
                    qrcode = qrcode_result["Qrcode"]
                else:
                    return {"Status": False, "Error": qrcode_result["Error"]}
            post = {
                "id": row[0],
                "title": row[1],
                "description": row[2],
                "post_image_url": row[3],
                "likes": row[4],
                "deslikes": row[5],
                "viewsQuantity": row[6],
                "chart_value": row[7],
                "chart_type": row[8],
                "qrcode": qrcode,
                "name": row[10],
                "image_url": row[11],
                "comments": row[12] or [],
                "active": row[13],
                "_user_session_token": (
                    str(row[14]) if row[14] else None
                ),
                "globe": row[15],
                "globe_locations": row[16],
                "category": row[17],
            }

            posts.append(post)
        response = {"Status":True, "posts":posts}
        try:
            redis_client.setex(
                cache_key,
                CACHE_TTL,
                json.dumps(
                    jsonable_encoder(response),
                    ensure_ascii = False
                )
            )
        except Exception as e:
            print(f"Redis save Error: {str(e)}")
        return _include_reposted_status(response, session_token)
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(connPosts, cursorPosts, poolPost)
