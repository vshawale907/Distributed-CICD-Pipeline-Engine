import { useState } from 'react'
import { DEMO_VIDEO_URL, LOCAL_SETUP_URL } from '../config/demo'

const DISMISS_KEY = 'cicd_worker_banner_dismissed'

export function ExternalLinkIcon({ className = 'w-3 h-3' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  )
}

export function WatchDemoLink({ className = '' }) {
  if (DEMO_VIDEO_URL) {
    return (
      <a
        href={DEMO_VIDEO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 underline underline-offset-2 font-medium hover:text-amber-100 transition whitespace-nowrap ${className}`}
      >
        Watch Live Execution
        <ExternalLinkIcon />
      </a>
    )
  }

  return (
    <span
      title="Demo video link will be added here once uploaded"
      className={`inline-flex items-center gap-1 opacity-75 cursor-not-allowed whitespace-nowrap ${className}`}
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
      className="bg-amber-500/10 border-b border-amber-500/30 px-6 py-2"
    >
      <div className="max-w-6xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-amber-200">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
          <p className="truncate sm:whitespace-normal">
            <span className="font-semibold text-amber-100">
              {isDemoUser ? 'Read-Only Demo · ' : ''}Control Plane Live · Worker Self-Hosted:
            </span>{' '}
            Docker builds run locally for security &amp; cost isolation.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-auto whitespace-nowrap">
          <WatchDemoLink />
          <a
            href={LOCAL_SETUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-2 font-medium hover:text-amber-100 transition"
          >
            Run Locally
            <ExternalLinkIcon />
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
