
import os
from dotenv import load_dotenv
from psycopg2.pool import ThreadedConnectionPool

load_dotenv(encoding="utf-8")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SSL_CERT = os.path.join(BASE_DIR, "root.crt")

poolPost = ThreadedConnectionPool(
    minconn=1,
    maxconn=10,
    dsn=os.getenv("DATABASE_URL"),
    sslrootcert=SSL_CERT,
    connect_timeout=10,
    keepalives=1,
    keepalives_idle=30,
    keepalives_interval=10,
    keepalives_count=5
)


def connect_database():
    conn = poolPost.getconn()

    try:
        if conn.closed:
            poolPost.putconn(conn, close=True)
            conn = poolPost.getconn()

        cursor = conn.cursor()
        return conn, cursor

    except Exception as e:
        poolPost.putconn(conn, close=True)
        raise Exception(f"Database Error: {e}")