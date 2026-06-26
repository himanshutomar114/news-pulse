'use client'
import { useEffect, useState } from 'react'
import { getTimeline, getCluster, triggerIngest, getIngestStatus, Cluster, ClusterDetail } from '@/lib/api'

const SC: Record<string, string> = { BBC: '#ef4444', NPR: '#3b82f6', Guardian: '#22c55e' }
const SB: Record<string, string> = { BBC: 'rgba(239,68,68,0.12)', NPR: 'rgba(59,130,246,0.12)', Guardian: 'rgba(34,197,94,0.12)' }

export default function Home() {
  const [clusters, setClusters] = useState<Cluster[]>([])
  const [activeSources, setActiveSources] = useState<string[]>([])
  const [sources, setSources] = useState<string[]>([])
  const [selected, setSelected] = useState<ClusterDetail | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const fetchTimeline = async () => {
    const res = await getTimeline()
    setClusters(res.data)
    const s = [...new Set(res.data.flatMap((c: Cluster) => c.sources))] as string[]
    setSources(s)
    setActiveSources(s)
  }

  useEffect(() => { fetchTimeline() }, [])

  const filtered = clusters.filter(c =>
    c.sources.some(s => activeSources.includes(s)) && parseInt(c.article_count) >= 2
  )

  const times = filtered.flatMap(c => [new Date(c.start_time).getTime(), new Date(c.end_time).getTime()])
  const minT = times.length ? Math.min(...times) : 0
  const maxT = times.length ? Math.max(...times) : 1
  const range = maxT - minT || 1
  const fmt = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const totalArticles = clusters.reduce((a, c) => a + parseInt(c.article_count), 0)

  const selectCluster = async (id: number) => {
    setSelectedId(id)
    const res = await getCluster(id)
    setSelected(res.data)
  }

  const toggleSource = (src: string) => {
    setActiveSources(prev => prev.includes(src) ? prev.filter(s => s !== src) : [...prev, src])
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    setStatus('Triggering scraper...')
    const res = await triggerIngest()
    const { jobId } = res.data
    const poll = setInterval(async () => {
      const s = await getIngestStatus(jobId)
      if (s.data.status === 'done') {
        clearInterval(poll)
        setStatus('Done!')
        await fetchTimeline()
        setRefreshing(false)
        setStatus('')
      } else if (s.data.status === 'error') {
        clearInterval(poll)
        setStatus('Scraper failed')
        setRefreshing(false)
      } else {
        setStatus('Fetching articles...')
      }
    }, 2000)
  }

  return (
    <div style={{ display:'flex', height:'100vh', background:'#0a0a0a', color:'#fff', fontFamily:'system-ui,sans-serif', overflow:'hidden' }}>
      <div style={{ width:240, background:'#111', borderRight:'1px solid #1e1e1e', display:'flex', flexDirection:'column', flexShrink:0 }}>
        <div style={{ padding:'20px 16px', borderBottom:'1px solid #1e1e1e' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:32, height:32, background:'#2563eb', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>📰</div>
            <div>
              <div style={{ fontSize:15, fontWeight:600 }}>News Pulse</div>
              <div style={{ fontSize:11, color:'#555' }}>Live topic tracker</div>
            </div>
          </div>
        </div>
        <div style={{ padding:'12px 16px', borderBottom:'1px solid #1e1e1e' }}>
          <div style={{ fontSize:11, color:'#444', marginBottom:8, letterSpacing:'0.05em' }}>SOURCES</div>
          {sources.map(s => (
            <div key={s} onClick={() => toggleSource(s)} style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 8px', borderRadius:6, cursor:'pointer', marginBottom:4, background: activeSources.includes(s) ? SB[s] : 'transparent', opacity: activeSources.includes(s) ? 1 : 0.4, transition:'all 0.15s' }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:SC[s]||'#a855f7', flexShrink:0 }} />
              <span style={{ fontSize:13, fontWeight:500, color:SC[s]||'#a855f7' }}>{s}</span>
              <span style={{ marginLeft:'auto', fontSize:11, color:'#444' }}>{clusters.filter(c => c.sources.includes(s)).length}</span>
            </div>
          ))}
        </div>
        <div style={{ padding:'12px 16px', borderBottom:'1px solid #1e1e1e' }}>
          <div style={{ fontSize:11, color:'#444', marginBottom:8, letterSpacing:'0.05em' }}>STATS</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
            {([['Clusters', filtered.length], ['Articles', totalArticles], ['Sources', sources.length], ['Today', new Date().toLocaleDateString('en',{day:'numeric',month:'short'})]] as [string, string|number][]).map(([label, val]) => (
              <div key={label} style={{ background:'#1a1a1a', borderRadius:6, padding:'10px 12px' }}>
                <div style={{ fontSize:11, color:'#444', marginBottom:2 }}>{label}</div>
                <div style={{ fontSize:18, fontWeight:600 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding:'12px 16px', marginTop:'auto', borderTop:'1px solid #1e1e1e' }}>
          <button onClick={handleRefresh} disabled={refreshing} style={{ width:'100%', padding:'8px 0', background:'#2563eb', color:'#fff', border:'none', borderRadius:6, fontSize:13, fontWeight:500, cursor: refreshing ? 'not-allowed' : 'pointer', opacity: refreshing ? 0.7 : 1 }}>
            {refreshing ? '⏳ Refreshing...' : '🔄 Refresh data'}
          </button>
          {status && <div style={{ fontSize:11, color:'#555', textAlign:'center', marginTop:6 }}>{status}</div>}
        </div>
      </div>
      <div style={{ flex:1, padding:24, overflowY:'auto' }}>
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:18, fontWeight:600, marginBottom:4 }}>Topic timeline</div>
          <div style={{ fontSize:13, color:'#555' }}>{clusters.length} clusters · {sources.join(', ')}</div>
        </div>
        {filtered.length > 0 && (
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#444', padding:'0 2px', marginBottom:8 }}>
            <span>{fmt(minT)}</span><span>← time axis →</span><span>{fmt(maxT)}</span>
          </div>
        )}
        <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:24 }}>
          {filtered.map(c => {
            const s = new Date(c.start_time).getTime()
            const e = new Date(c.end_time).getTime()
            const left = Math.round(((s - minT) / range) * 85)
            const width = Math.max(Math.round(((e - s) / range) * 85), 4)
            const color = SC[c.sources[0]] || '#a855f7'
            const count = parseInt(c.article_count)
            const isSel = selectedId === c.id
            return (
              <div key={c.id} onClick={() => selectCluster(c.id)} style={{ position:'relative', height:52, borderRadius:10, cursor:'pointer', background: isSel ? (SB[c.sources[0]]||'#1a1a1a') : '#111', border:`1px solid ${isSel ? color : '#1e1e1e'}`, transition:'all 0.15s' }}>
                <div style={{ position:'absolute', top:10, height:32, left:`${left}%`, width:`${width}%`, minWidth:100, background:color, borderRadius:6, display:'flex', alignItems:'center', padding:'0 10px', opacity:0.9 }}>
                  <span style={{ color:'#fff', fontSize:12, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{c.label}</span>
                </div>
                <div style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ fontSize:11, color:'#444' }}>{count} {count===1?'article':'articles'}</span>
                  {c.sources.map(src => (
                    <span key={src} style={{ fontSize:10, padding:'2px 6px', borderRadius:20, background:SB[src]||'rgba(168,85,247,0.1)', color:SC[src]||'#a855f7', fontWeight:500 }}>{src}</span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        {selected && (
          <div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <div style={{ fontSize:14, fontWeight:600 }}>{selected.label}</div>
              <button onClick={() => { setSelected(null); setSelectedId(null) }} style={{ background:'none', border:'none', color:'#555', cursor:'pointer', fontSize:20 }}>×</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {selected.articles.map(a => (
                <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" style={{ display:'block', background:'#111', border:'1px solid #1e1e1e', borderRadius:8, padding:12, textDecoration:'none', color:'inherit' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:6 }}>
                    <span style={{ fontSize:10, padding:'2px 7px', borderRadius:20, background:SB[a.source]||'rgba(168,85,247,0.1)', color:SC[a.source]||'#a855f7', fontWeight:500 }}>{a.source}</span>
                    <span style={{ fontSize:11, color:'#555' }}>{new Date(a.published_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                  </div>
                  <div style={{ fontSize:13, fontWeight:500, lineHeight:1.4, marginBottom:4 }}>{a.title}</div>
                  <div style={{ fontSize:12, color:'#666', lineHeight:1.5 }}>{a.summary.replace(/<[^>]*>/g, '').slice(0, 200)}</div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
