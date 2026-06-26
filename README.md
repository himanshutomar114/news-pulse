
# News Pulse

A full-stack application that pulls live articles from multiple news RSS feeds, automatically groups related articles into topic clusters using TF-IDF, and displays those clusters as a visual timeline.

## Live Demo

- Frontend: (add your Vercel URL here)

- Backend API: (add your Render URL here)

## Architecture

news-pulse/
├── scraper/ # Python — RSS ingestion, article extraction, TF-IDF clustering
├── backend/ # Node.js — REST API serving clusters and timeline data 
└── frontend/ # Next.js — visual timeline dashboard## Tech Stack

| Layer | Tech | Purpose |

|-------|------|---------|

| Scraper | Python, feedparser, trafilatura, scikit-learn | RSS ingestion and topic clustering |

| Backend | Node.js, Express, PostgreSQL | REST API |

| Frontend | Next.js, React | Timeline UI |

| Database | Supabase (PostgreSQL) | Persistent storage |

| Deployment | Vercel + Render | Hosting |

## News Sources

- BBC News — http://feeds.bbci.co.uk/news/rss.xml

- NPR — https://feeds.npr.org/1001/rss.xml

- The Guardian — https://www.theguardian.com/world/rss

## Topic Grouping Approach

Used **TF-IDF with cosine similarity** (scikit-learn):

1. Each article's title and summary are vectorized using TfidfVectorizer

2. Cosine similarity is computed between all article pairs

3. Articles above a similarity threshold (0.15) are grouped into the same cluster

4. Each cluster is labeled with its top 3 TF-IDF terms

**Why TF-IDF over keyword overlap?** TF-IDF weights rare but meaningful words more heavily than common ones, producing more semantically coherent clusters with less tuning.

**Known limitation:** Guardian articles sometimes cluster by source metadata (e.g. "australia news") rather than story topic, because their RSS summaries are shorter and contain boilerplate tags. Full body extraction partially mitigates this.

## Setup Instructions

### Prerequisites

- Python 3.10+

- Node.js 18+

- A Supabase account (free tier)

### Database

Run this SQL in your Supabase SQL editor:

```sql

CREATE TABLE IF NOT EXISTS clusters (

  id SERIAL PRIMARY KEY,

  label TEXT NOT NULL,

  created_at TIMESTAMP DEFAULT NOW()

);

CREATE TABLE IF NOT EXISTS articles (

  id SERIAL PRIMARY KEY,

  url TEXT UNIQUE NOT NULL,

  title TEXT,

  summary TEXT,

  body TEXT,

  source TEXT,

  published_at TIMESTAMP,

  cluster_id INTEGER REFERENCES clusters(id)

);

```

### Scraper

```bash

cd scraper

python -m venv venv

source venv/bin/activate

pip install -r requirements.txt

cp .env.example .env  # add your DATABASE_URL

python main.py

```

### Backend

```bash

cd backend

npm install

cp .env.example .env  # add DATABASE_URL and SCRAPER_PATH

node index.js

```

### Frontend

```bash

cd frontend

npm install

cp .env.example .env.local  # add NEXT_PUBLIC_API_URL

npm run dev

```

## API Endpoints

| Method | Endpoint | Description |

|--------|----------|-------------|

| GET | /clusters | List all topic clusters |

| GET | /clusters/:id | Cluster detail with articles |

| GET | /timeline | Clusters formatted for timeline |

| POST | /ingest/trigger | Trigger scraper pipeline |

| GET | /ingest/status/:jobId | Poll scraper job status |

## Deployment

| Component | Platform |

|-----------|----------|

| Frontend | Vercel |

| Backend API | Render |

| Database | Supabase |

| Scraper | Triggered via API |

