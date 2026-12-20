import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiFetch } from '../utils/api'
import { isSampleRun } from '../config/demo'

const ICONS  = { success:'✅', failed:'❌', running:'🔄', pending:'⏳' }
const COLORS = { success:'text-emerald-400', failed:'text-red-400', running:'text-blue-400', pending:'text-yellow-400' }

export default function RunHistory() {
  const [runs, setRuns] = useState([])
  const [loading, setLoading] = useState(true)
  const [params] = useSearchParams()
  const pipelineId = params.get('pipelineId')

  useEffect(() => {
    fetchRuns()
    const i = setInterval(fetchRuns, 3000)
    return () => clearInterval(i)
  }, [pipelineId])

  async function fetchRuns() {
    try {
      const url = `/api/runs${pipelineId ? `?pipelineId=${pipelineId}` : ''}`
      const res = await apiFetch(url)
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data)) setRuns(data)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <p className="text-slate-400 text-center py-20">Loading...</p>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Run History</h1>
      {runs.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-12 text-center text-slate-400 border border-slate-700">No runs yet.</div>
      ) : (
        <div className="space-y-2">
          {runs.map(r => (
            <Link key={r.id} to={`/runs/${r.id}`}
              className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-slate-500 transition">
              <div className="flex items-center gap-3">
                <span>{ICONS[r.status] || '⏳'}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm">{r.repo_name}</span>
                    <span className="text-slate-500">·</span>
                    <span className="font-mono text-xs text-slate-400">{r.commit_sha?.slice(0,8)}</span>
                    {isSampleRun(r) && (
                      <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 border border-slate-600">
                        sample
                      </span>
                    )}
                  </div>
                  {r.status === 'pending' && (
                    <p className="text-[11px] text-amber-300/80 mt-0.5">
                      Queued in Redis · waiting for self-hosted Docker worker
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`text-sm font-semibold ${COLORS[r.status]}`}>{r.status}</span>
                <span className="text-xs text-slate-500">{new Date(r.triggered_at).toLocaleString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
