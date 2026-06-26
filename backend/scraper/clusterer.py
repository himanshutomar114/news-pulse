from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def get_top_words(tfidf_matrix, vectorizer, indices, n=3):
    feature_names = vectorizer.get_feature_names_out()
    mean_scores = np.asarray(tfidf_matrix[indices].mean(axis=0)).flatten()
    top_indices = mean_scores.argsort()[-n:][::-1]
    return " | ".join([feature_names[i] for i in top_indices])

def cluster_articles(articles, threshold=0.3):
    if not articles:
        print("No articles to cluster")
        return []

    texts = [
        (a.get("title") or "") + " " + (a.get("summary") or "")
        for a in articles
    ]

    print(f"Clustering {len(articles)} articles...")

    vectorizer = TfidfVectorizer(
        stop_words="english",
        max_features=5000,
        ngram_range=(1, 2)
    )
    tfidf_matrix = vectorizer.fit_transform(texts)
    similarity_matrix = cosine_similarity(tfidf_matrix)

    assigned = [-1] * len(articles)
    cluster_id = 0

    for i in range(len(articles)):
        if assigned[i] != -1:
            continue
        assigned[i] = cluster_id
        for j in range(i + 1, len(articles)):
            if assigned[j] == -1 and similarity_matrix[i][j] >= threshold:
                assigned[j] = cluster_id
        cluster_id += 1

    clusters = []
    for cid in range(cluster_id):
        indices = [i for i, a in enumerate(assigned) if a == cid]
        if len(indices) < 2:
            continue

        label = get_top_words(tfidf_matrix, vectorizer, indices)
        cluster_articles_list = [articles[i] for i in indices]

        clusters.append({
            "label": label,
            "articles": cluster_articles_list
        })

    print(f"✅ Found {len(clusters)} clusters")
    return clusters

if __name__ == "__main__":
    test_articles = [
        {"title": "King Charles reveals royal tax bill doubles", "summary": "The King has revealed his tax bill as royal funding increases to 100 million pounds."},
        {"title": "Royal family funding set to double says palace", "summary": "Buckingham Palace confirms royal public funding will double this year."},
        {"title": "England win cricket match against Australia", "summary": "England beat Australia in a thrilling test match at Lords cricket ground."},
        {"title": "Cricket: England beat Australia at Lords", "summary": "England defeated Australia in the test series at Lords cricket ground London."},
    ]

    clusters = cluster_articles(test_articles, threshold=0.2)
    for c in clusters:
        print(f"\nCluster: {c['label']}")
        for a in c["articles"]:
            print(f"  - {a['title']}")
