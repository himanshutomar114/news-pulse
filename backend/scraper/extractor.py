import trafilatura

def extract_body(url):
    try:
        downloaded = trafilatura.fetch_url(url)
        if not downloaded:
            return ""
        text = trafilatura.extract(downloaded)
        return text or ""
    except Exception as e:
        print(f"⚠️  Could not extract {url}: {e}")
        return ""

if __name__ == "__main__":
    # Test with one real article
    test_url = "https://www.bbc.co.uk/news/articles/c5yzl5xl3gjo"
    print("Extracting article body...")
    body = extract_body(test_url)
    if body:
        print(f"✅ Got {len(body)} characters")
        print(f"\nPreview:\n{body[:300]}")
    else:
        print("❌ Could not extract body — will fall back to summary")
