import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def get_connection():
    url = os.getenv("DATABASE_URL")
    if not url:
        raise Exception("DATABASE_URL is not set — check your .env file")
    conn = psycopg2.connect(url)
    return conn

if __name__ == "__main__":
    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) FROM articles;")
        count = cur.fetchone()[0]
        print(f"✅ Connected! Articles in DB: {count}")
        cur.close()
        conn.close()
    except Exception as e:
        print(f"❌ Error: {e}")
