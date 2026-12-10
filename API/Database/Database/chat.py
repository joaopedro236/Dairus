import logging

from Database.Conn.chat import connect_database, poolChat
from Database.Conn.release_database import release_database

logger = logging.getLogger(__name__)


def database():
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS chat_messages (
                id BIGSERIAL PRIMARY KEY,
                room_id TEXT NOT NULL,
                sender_id TEXT NOT NULL,
                sender_name TEXT NOT NULL,
                sender_image TEXT,
                recipient_id TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
            """
        )
        conn.commit()
    except Exception:
        if conn:
            conn.rollback()
        logger.exception("Could not initialize chat messages table")
        raise
    finally:
        release_database(conn, cursor, poolChat)
