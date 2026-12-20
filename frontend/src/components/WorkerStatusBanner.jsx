import { useState } from 'react'
import { DEMO_VIDEO_URL, LOCAL_SETUP_URL } from '../config/demo'

const DISMISS_KEY = 'cicd_worker_banner_dismissed'

export function WatchDemoLink({ className = '' }) {
  if (DEMO_VIDEO_URL) {
    return (
      <a
        href={DEMO_VIDEO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 underline underline-offset-2 font-medium hover:text-amber-100 transition ${className}`}
      >
        Watch Live Execution ↗
      </a>
    )
  }

  return (
    <span
      title="Demo video link will be added here once uploaded"
      className={`inline-flex items-center gap-1 opacity-70 cursor-not-allowed ${className}`}
    >
      Demo video (coming soon)
    </span>
  )
}

export function WorkerStatusPill() {
  return (
    <span
      title="API & dashboard are live. Docker build execution runs on self-hosted workers."
      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/30 whitespace-nowrap"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      Worker: Self-Hosted
    </span>
  )
}

export default function WorkerStatusBanner({ isDemoUser = false }) {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  if (dismissed) return null

  function handleDismiss() {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {}
  }

  return (
    <div
      role="region"
      aria-label="Worker execution status"
      className="bg-amber-500/10 border-b border-amber-500/30 px-6 py-2.5"
    >
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-amber-200">
        <div className="flex items-start sm:items-center gap-2">
          <span className="text-amber-400 font-bold shrink-0">!</span>
          <p className="leading-relaxed">
            <span className="font-semibold text-amber-100">
              {isDemoUser ? 'Read-Only Demo · ' : ''}Control Plane Live · Self-Hosted Worker Offline:
            </span>{' '}
            API, auth, webhooks, Redis queue, and logs are live. Docker build containers run on self-hosted workers to prevent untrusted code execution on shared cloud hosts.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-auto">
          <WatchDemoLink />
          <a
            href={LOCAL_SETUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 font-medium hover:text-amber-100 transition"
          >
            Run Locally ↗
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss status notice"
            className="text-amber-300/80 hover:text-amber-100 px-1 transition"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}
