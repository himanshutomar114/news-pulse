import psycopg2
from db import get_connection
from fetcher import fetch_articles
from extractor import extract_body
from clusterer import cluster_articles

def save_to_db(clusters):
    conn = get_connection()
    cur = conn.cursor()
    total_articles = 0

    for cluster in clusters:
        # Insert cluster
        cur.execute(
            "INSERT INTO clusters (label) VALUES (%s) RETURNING id",
            (cluster["label"],)
        )
        cluster_id = cur.fetchone()[0]

        for article in cluster["articles"]:
            try:
                cur.execute("""
                    INSERT INTO articles (url, title, summary, body, source, published_at, cluster_id)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (url) DO NOTHING
                """, (
                    article["url"],
                    article["title"],
                    article["summary"],
                    article["body"],
                    article["source"],
                    article["published_at"],
                    cluster_id
                ))
                total_articles += 1
            except Exception as e:
                print(f"⚠️  Skipped article: {e}")

    conn.commit()
    cur.close()
    conn.close()
    print(f"✅ Saved {len(clusters)} clusters and {total_articles} articles to DB")

def run():
    print("=== News Pulse Scraper ===\n")

    # Step 1: Fetch articles from RSS
    articles = fetch_articles()

    # Step 2: Extract full body for each article
    print("\nExtracting article bodies (this takes ~1-2 mins)...")
    for i, article in enumerate(articles):
        print(f"  [{i+1}/{len(articles)}] {article['title'][:60]}...")
        article["body"] = extract_body(article["url"])

    # Step 3: Cluster articles by topic
    print()
    clusters = cluster_articles(articles, threshold=0.15)

    if not clusters:
        print("❌ No clusters found — try lowering the threshold")
        return

    # Step 4: Save to database
    print()
    save_to_db(clusters)

    print("\n=== Done! ===")

if __name__ == "__main__":
    run()
