import logging
import os
import time

from dotenv import load_dotenv
from psycopg2 import InterfaceError, OperationalError
from psycopg2.pool import ThreadedConnectionPool

load_dotenv(encoding="utf-8")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SSL_CERT = os.path.join(BASE_DIR, "root.crt")

logger = logging.getLogger(__name__)


def create_pool():
    return ThreadedConnectionPool(
        minconn=1,
        maxconn=10,
        dsn=os.getenv("DATABASE_URL"),
        sslrootcert=SSL_CERT,
        connect_timeout=10,
        keepalives=1,   
        keepalives_idle=30,
        keepalives_interval=10,
        keepalives_count=5,
    )


poolChat = create_pool()


def connect_database():
    global poolChat

    for attempt in range(3):
        conn = None

        try:
            conn = poolChat.getconn()

            if conn.closed:
                poolChat.putconn(conn, close=True)
                conn = None
                continue

            with conn.cursor() as test_cursor:
                test_cursor.execute("SELECT 1")

            return conn, conn.cursor()

        except (OperationalError, InterfaceError) as error:
            logger.warning(
                "Chat database connection lost (%s/3): %s",
                attempt + 1,
                error,
            )

            if conn is not None:
                try:
                    poolChat.putconn(conn, close=True)
                except Exception:
                    logger.exception("Could not return chat connection to pool")

            if attempt == 2:
                raise RuntimeError(f"Chat database connection failed: {error}") from error

            time.sleep(0.5)

        except Exception:
            if conn is not None:
                try:
                    poolChat.putconn(conn, close=True)
                except Exception:
                    logger.exception("Could not return chat connection to pool")
            raise

    raise RuntimeError("Unable to establish chat database connection")
