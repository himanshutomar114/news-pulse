'use client'

import { Cluster } from '@/lib/api'

interface Props {
  clusters: Cluster[]
  onClusterClick: (id: number) => void
  selectedId?: number
}

const SOURCE_COLORS: Record<string, string> = {
  BBC: 'bg-red-500',
  NPR: 'bg-blue-500',
  Guardian: 'bg-green-500',
}

export default function Timeline({ clusters, onClusterClick, selectedId }: Props) {
  if (clusters.length === 0) {
    return <div className="text-gray-500 text-center py-20">No clusters to display</div>
  }

  const times = clusters.flatMap(c => [
    new Date(c.start_time).getTime(),
    new Date(c.end_time).getTime()
  ])
  const minTime = Math.min(...times)
  const maxTime = Math.max(...times)
  const range = maxTime - minTime || 1

  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs text-gray-500 mb-2 px-2">
        <span>{new Date(minTime).toLocaleTimeString()}</span>
        <span>← time →</span>
        <span>{new Date(maxTime).toLocaleTimeString()}</span>
      </div>

      {clusters.map(cluster => {
        const start = new Date(cluster.start_time).getTime()
        const end = new Date(cluster.end_time).getTime()
        const leftPct = ((start - minTime) / range) * 100
        const widthPct = Math.max(((end - start) / range) * 100, 2)
        const isSelected = selectedId === cluster.id
        const articleCount = parseInt(cluster.article_count)

        return (
          <div
            key={cluster.id}
            className="relative h-14 bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-800 transition"
            onClick={() => onClusterClick(cluster.id)}
          >
            {/* Timeline bar */}
            <div
              className={`absolute top-3 h-8 rounded-md flex items-center px-2 transition-all ${
                isSelected ? 'ring-2 ring-white' : ''
              } ${SOURCE_COLORS[cluster.sources[0]] || 'bg-purple-500'} bg-opacity-80`}
              style={{
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                minWidth: '80px',
                opacity: 0.7 + (articleCount * 0.1)
              }}
            >
              <span className="text-white text-xs font-medium truncate">
                {cluster.label}
              </span>
            </div>

            {/* Article count badge */}
            <div className="absolute right-2 top-4 text-xs text-gray-500">
              {cluster.article_count} articles · {cluster.sources.join(', ')}
            </div>
          </div>
        )
      })}
    </div>
  )
}
