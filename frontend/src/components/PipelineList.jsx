import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { isSamplePipeline, LOCAL_RUN_COMMAND } from '../config/demo'

const STATUS = {
  success: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  failed:  'bg-red-500/20 text-red-400 border-red-500/30',
  running: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
}

function PlayIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 001.5.86l11-6.86a1 1 0 000-1.72l-11-6.86A1 1 0 008 5.14z" />
    </svg>
  )
}

export default function PipelineList() {
  const [pipelines, setPipelines] = useState([])
  const [loading, setLoading] = useState(true)
  const [queuedNotice, setQueuedNotice] = useState(null)
  const [triggerError, setTriggerError] = useState(null)
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    fetchPipelines()
    const i = setInterval(fetchPipelines, 5000)
    return () => clearInterval(i)
  }, [])

  async function fetchPipelines() {
    try {
      const res = await apiFetch('/api/pipelines')
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data)) setPipelines(data)
    } finally {
      setLoading(false)
    }
  }

  async function trigger(id) {
    setTriggerError(null)
    try {
      const res = await apiFetch(`/api/pipelines/${id}/trigger`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setTriggerError(data.error || 'Failed to trigger pipeline')
        return
      }
      setQueuedNotice({ runId: data.runId, pipelineId: id })
      fetchPipelines()
    } catch (err) {
      setTriggerError(err.message)
    }
  }

  if (loading) return <p className="text-slate-400 text-center py-20">Loading...</p>

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Pipelines</h1>
          <p className="text-xs text-slate-400 mt-1">
            {isAdmin
              ? 'Triggering a pipeline queues a job in Redis. Start a self-hosted Docker worker to execute containers.'
              : 'Read-only demo view — manual triggering is disabled for viewer accounts.'}
          </p>
        </div>
      </div>

      {queuedNotice && (
        <div className="mb-4 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-amber-100">Run #{queuedNotice.runId} queued in Redis.</span>{' '}
            It will stay <span className="font-mono">pending</span> until a self-hosted Docker worker is running (
            <code className="bg-slate-900/70 px-1.5 py-0.5 rounded">{LOCAL_RUN_COMMAND}</code>).
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to={`/runs/${queuedNotice.runId}`} className="underline underline-offset-2 font-medium hover:text-amber-100">
              View Run #{queuedNotice.runId} →
            </Link>
            <button type="button" onClick={() => setQueuedNotice(null)} className="text-amber-300/80 hover:text-amber-100">
              ✕
            </button>
          </div>
        </div>
      )}

      {triggerError && (
        <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-300 flex items-center justify-between">
          <span>{triggerError}</span>
          <button type="button" onClick={() => setTriggerError(null)} className="hover:underline">Dismiss</button>
        </div>
      )}

      {pipelines.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-12 text-center text-slate-400 border border-slate-700">
          <p className="mb-4 text-base text-slate-300">No pipelines yet.</p>
          <Link
            to="/?tab=github"
            className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition"
          >
            Connect a GitHub Repository →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {pipelines.map(p => (
            <div key={p.id} className="bg-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 border border-slate-700">
              <div>
                <div className="font-semibold flex items-center gap-2">
                  <span>{p.repo_name}</span>
                  {isSamplePipeline(p) && (
                    <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 border border-slate-600">
                      sample
                    </span>
                  )}
                </div>
                <div className="text-sm text-slate-400 mt-1">
                  {p.branch} · {p.total_runs} runs
                  {p.last_run_at && ` · ${new Date(p.last_run_at).toLocaleString()}`}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {p.last_status && (
                  <span className={`text-xs px-3 py-1 rounded-full border font-medium ${STATUS[p.last_status]}`}>
                    {p.last_status}
                  </span>
                )}
                {isAdmin ? (
                  <button
                    onClick={() => trigger(p.id)}
                    title="Queues a job in Redis (requires self-hosted Docker worker to execute)"
                    className="inline-flex items-center gap-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg transition"
                  >
                    <PlayIcon />
                    Run
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    title="Disabled in read-only demo mode — requires admin role and self-hosted Docker worker"
                    className="inline-flex items-center gap-1.5 text-sm bg-slate-700/60 text-slate-400 border border-slate-600/60 px-4 py-2 rounded-lg cursor-not-allowed"
                  >
                    <PlayIcon />
                    Run
                  </button>
                )}
                <Link to={`/runs?pipelineId=${p.id}`}
                  className="text-sm bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg transition">
                  History
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
