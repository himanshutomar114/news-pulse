import feedparser
from datetime import datetime

FEEDS = {
    "BBC": "http://feeds.bbci.co.uk/news/rss.xml",
    "NPR": "https://feeds.npr.org/1001/rss.xml",
    "Guardian": "https://www.theguardian.com/world/rss",
}

def parse_date(entry):
    # Try different date fields different feeds use
    for field in ["published_parsed", "updated_parsed"]:
        val = getattr(entry, field, None)
        if val:
            try:
                return datetime(*val[:6])
            except:
                pass
    return datetime.now()

def fetch_articles():
    articles = []

    for source, url in FEEDS.items():
        print(f"Fetching {source}...")
        try:
            feed = feedparser.parse(url)
            for entry in feed.entries[:20]:  # max 20 per feed
                article = {
                    "url": entry.get("link", ""),
                    "title": entry.get("title", "").strip(),
                    "summary": entry.get("summary", "").strip(),
                    "source": source,
                    "published_at": parse_date(entry),
                    "body": ""
                }
                if article["url"] and article["title"]:
                    articles.append(article)
        except Exception as e:
            print(f"❌ Failed to fetch {source}: {e}")

    print(f"\n✅ Fetched {len(articles)} articles total")
    return articles

if __name__ == "__main__":
    articles = fetch_articles()
    for a in articles[:3]:
        print(f"\n[{a['source']}] {a['title']}")
        print(f"  URL: {a['url']}")
        print(f"  Date: {a['published_at']}")
