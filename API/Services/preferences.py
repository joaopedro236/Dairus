import logging

from LLM.dataset import ALLOWED_CATEGORIES

logger = logging.getLogger(__name__)
CATEGORY_INDEX = {
    category: index
    for index, category in enumerate(ALLOWED_CATEGORIES)
}


def update_user_preferences(cursor, session_token: str, post_id: int, delta: int = 1) -> bool:
    if delta not in (-1, 1):
        raise ValueError("Preference changes must be either -1 or 1.")

    cursor.execute(
        'SELECT category FROM "Posts" WHERE id = %s;',
        (post_id,),
    )
    post = cursor.fetchone()
    if not post:
        logger.warning("Skipping preference update: post %s was not found", post_id)
        return False

    category = str(post[0] or "").strip().lower()
    category_index = CATEGORY_INDEX.get(category)
    if category_index is None:
        logger.warning(
            "Skipping preference update: post %s has unsupported category %r",
            post_id,
            post[0],
        )
        return False

    preference_slots = ", ".join(
        f"COALESCE(feed[{index + 1}], 0) + %s"
        for index in range(len(ALLOWED_CATEGORIES))
    )
    increments = [
        delta if index == category_index else 0
        for index in range(len(ALLOWED_CATEGORIES))
    ]
    cursor.execute(
        f"""
        UPDATE users
        SET feed = ARRAY[{preference_slots}]::INTEGER[]
        WHERE session_token = %s
        RETURNING id;
        """,
        (*increments, session_token),
    )
    if cursor.fetchone() is None:
        raise LookupError("User not found while updating preferences.")

    return True
