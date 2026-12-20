import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { apiFetch } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { WatchDemoLink, ExternalLinkIcon } from './WorkerStatusBanner'
import { isSampleRun, LOCAL_RUN_COMMAND, LOCAL_SETUP_URL } from '../config/demo'

export default function LogViewer() {
  const { runId } = useParams()
  const { token } = useAuth()
  const [run, setRun] = useState(null)
  const [logs, setLogs] = useState([])
  const [done, setDone] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const wsRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  useEffect(() => {
    let cancelled = false
    setDone(false)
    setError(null)
    setLogs([])

    async function init() {
      const data = await loadRun(cancelled)
      if (!cancelled && data && (data.status === 'pending' || data.status === 'running')) {
        openWebSocket()
      }
    }

    init()
    return () => {
      cancelled = true
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [runId, token])

  async function loadRun(cancelled = false) {
    try {
      const res = await apiFetch(`/api/runs/${runId}`)
      if (!res.ok) {
        if (!cancelled) setError(res.status === 404 ? 'Run not found.' : 'Failed to load run details.')
        return null
      }
      const data = await res.json()
      if (cancelled) return null
      setRun(data)

      if (data.status === 'success' || data.status === 'failed') {
        setDone(true)
        const logsRes = await apiFetch(`/api/runs/${runId}/logs`)
        if (logsRes.ok && !cancelled) {
          const logsData = await logsRes.json()
          setLogs(Array.isArray(logsData) ? logsData.map(l => l.line) : [])
        }
      }
      return data
    } catch (err) {
      if (!cancelled) setError(err.message)
      return null
    }
  }

  function openWebSocket() {
    if (!token || wsRef.current) return

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const WS_URL = import.meta.env.VITE_WS_URL || `${protocol}//${window.location.host}/ws`
    const ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`)
    wsRef.current = ws

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'subscribe', runId: parseInt(runId) }))
    }

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data)
      if (data.type === 'subscribed') return

      if (data.line === '__PIPELINE_DONE__') {
        setDone(true)
        loadRun()
        return
      }

      if (data.line) setLogs(prev => [...prev, data.line])
    }
  }

  function handleCopyCommand() {
    navigator.clipboard?.writeText(LOCAL_RUN_COMMAND)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      })
      .catch(() => {})
  }

  const COLOR = { success:'text-emerald-400', failed:'text-red-400', running:'text-blue-400', pending:'text-amber-400' }
  const STEP_BADGE = {
    success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    failed:  'bg-red-500/15 text-red-400 border-red-500/30',
    running: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  }

  function lineColor(line) {
    if (line.includes('❌') || line.includes('[stderr]')) return 'text-red-400'
    if (line.includes('✅') || line.includes('PASSED'))   return 'text-emerald-400'
    if (line.includes('🚀') || line.includes('▶️'))       return 'text-blue-400'
    if (line.includes('📦') || line.includes('📋'))       return 'text-yellow-400'
    return 'text-slate-300'
  }

  const isPending = run?.status === 'pending'

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link to="/runs" className="text-slate-400 hover:text-white text-sm">← Runs</Link>
        <span className="text-slate-600">·</span>
        <span className="text-slate-400 text-sm">Run #{runId}</span>
        {run && <span className={`text-sm font-semibold ${COLOR[run.status]}`}>{run.status}</span>}
        {run && isSampleRun(run) && (
          <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 border border-slate-600">
            sample run
          </span>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {run && (
        <div className="bg-slate-800 rounded-xl p-4 mb-4 border border-slate-700 flex flex-wrap gap-6 text-sm">
          <span><span className="text-slate-400">Repo: </span>{run.repo_name}</span>
          <span><span className="text-slate-400">Commit: </span><code>{run.commit_sha?.slice(0,8)}</code></span>
          <span><span className="text-slate-400">Triggered: </span>{new Date(run.triggered_at).toLocaleString()}</span>
          <span className="ml-auto">
            {isPending ? (
              <span className="text-amber-400 font-medium">● Queued · awaiting worker</span>
            ) : !done ? (
              <span className="text-blue-400 animate-pulse">● Live</span>
            ) : (
              <span className="text-slate-500">Stream ended</span>
            )}
          </span>
        </div>
      )}

      {run?.steps?.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {run.steps.map(step => (
            <div
              key={step.id}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${STEP_BADGE[step.status] || STEP_BADGE.pending}`}
            >
              <span>{step.status === 'success' ? '✓' : step.status === 'failed' ? '✕' : '•'}</span>
              <span>{step.name}</span>
              {step.exit_code !== null && step.exit_code !== undefined && (
                <span className="opacity-70 font-mono">exit {step.exit_code}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="bg-slate-950 rounded-xl border border-slate-700 p-5 font-mono text-sm h-[500px] overflow-y-auto">
        {logs.length === 0 && isPending ? (
          <div className="h-full flex items-center justify-center font-sans">
            <div className="max-w-lg w-full bg-slate-900 border border-amber-500/30 rounded-xl p-6 text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                Job Queued in Redis · Self-Hosted Worker Offline
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                This live deployment runs the API, OAuth, webhooks, Redis queue, and WebSocket server. Docker build execution requires a self-hosted worker (not exposed on shared cloud hosting for security and cost reasons).
              </p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 flex items-center justify-between gap-3 text-left">
                <code className="text-xs text-emerald-400 break-all">{LOCAL_RUN_COMMAND}</code>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded shrink-0 transition"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-amber-200 pt-1">
                <WatchDemoLink />
                <a
                  href={LOCAL_SETUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-2 font-medium hover:text-amber-100 transition"
                >
                  Setup Guide on GitHub
                  <ExternalLinkIcon />
                </a>
              </div>
            </div>
          </div>
        ) : logs.length === 0 && !done ? (
          <p className="text-slate-500 animate-pulse">Waiting for logs...</p>
        ) : logs.length === 0 && done ? (
          <p className="text-slate-500">No log lines recorded for this run.</p>
        ) : null}
        {logs.map((line, i) => (
          <div key={i} className={`leading-6 ${lineColor(line)}`}>{line}</div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
