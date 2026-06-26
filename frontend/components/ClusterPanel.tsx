'use client'

import { ClusterDetail } from '@/lib/api'

interface Props {
  cluster: ClusterDetail
  onClose: () => void
}

export default function ClusterPanel({ cluster, onClose }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl p-5 h-fit sticky top-6">
      <div className="flex items-start justify-between mb-4">
        <h2 className="text-lg font-semibold text-white capitalize">
          {cluster.label}
        </h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-white text-xl leading-none"
        >
          x
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        {cluster.articles.length} articles
      </p>

      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {cluster.articles.map(article => (
          <div key={article.id} className="bg-gray-800 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                {article.source}
              </span>
              <span className="text-xs text-gray-500">
                {new Date(article.published_at).toLocaleTimeString()}
              </span>
            </div>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-white font-medium leading-snug hover:text-blue-400 transition"
            >
              {article.title}
            </a>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
              {article.summary}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
