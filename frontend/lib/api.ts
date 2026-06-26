import axios from 'axios'

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
})

export interface Cluster {
  id: number
  label: string
  article_count: string
  start_time: string
  end_time: string
  sources: string[]
}

export interface Article {
  id: number
  url: string
  title: string
  summary: string
  body: string
  source: string
  published_at: string
  cluster_id: number
}

export interface ClusterDetail extends Cluster {
  articles: Article[]
}

export const getClusters = () => API.get<Cluster[]>('/clusters')
export const getTimeline = () => API.get<Cluster[]>('/timeline')
export const getCluster = (id: number) => API.get<ClusterDetail>(`/clusters/${id}`)
export const triggerIngest = () => API.post('/ingest/trigger')
export const getIngestStatus = (jobId: string) => API.get(`/ingest/status/${jobId}`)
