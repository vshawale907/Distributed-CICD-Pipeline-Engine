import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { WatchDemoLink, ExternalLinkIcon } from './WorkerStatusBanner'
import { LOCAL_SETUP_URL } from '../config/demo'

export default function LoginPage({ onGoToSignUp }) {
  const { login, loginDemo } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDemoLogin() {
    setError(null)
    setDemoLoading(true)
    try {
      await loginDemo()
    } catch (err) {
      setError(err.message)
      setDemoLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-4xl mb-4">
            ⚡
          </div>
          <h1 className="text-3xl font-bold text-white">CI/CD Engine</h1>
          <p className="text-slate-400 mt-2 text-sm">Sign in to your workspace</p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-slate-100
                           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-slate-100
                           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400 flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              id="login-submit"
              type="submit"
              disabled={loading || demoLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed
                         text-white font-semibold py-2.5 rounded-lg transition text-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Signing in…
                </>
              ) : 'Sign in'}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-slate-800 px-3 text-slate-400">or explore instantly</span>
            </div>
          </div>

          <button
            id="demo-login-btn"
            type="button"
            onClick={handleDemoLogin}
            disabled={loading || demoLoading}
            className="w-full bg-slate-700/80 hover:bg-slate-700 border border-slate-600 disabled:opacity-50 disabled:cursor-not-allowed
                       text-slate-100 font-medium py-2.5 rounded-lg transition text-sm flex items-center justify-center gap-2"
          >
            {demoLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-slate-200" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Loading demo workspace…
              </>
            ) : 'Try Demo Account (Read-Only)'}
          </button>
          <p className="text-[11px] text-slate-400 text-center mt-2">
            Explore pre-seeded sample pipelines, build logs, and 30-day metrics with no sign-up.
          </p>
        </div>

        <div className="mt-4 bg-amber-500/10 border border-amber-500/25 rounded-xl px-4 py-3 text-xs text-amber-200/90 space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Control Plane Live · Self-Hosted Docker Worker
          </div>
          <p className="text-amber-200/80 leading-relaxed">
            The API, OAuth, webhooks, Redis queue, and dashboard are live. Docker build containers run on self-hosted workers for security and cost isolation.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <WatchDemoLink />
            <a
              href={LOCAL_SETUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-2 font-medium hover:text-amber-100 transition"
            >
              Run Worker Locally
              <ExternalLinkIcon />
            </a>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?{' '}
          <button
            id="goto-signup"
            onClick={onGoToSignUp}
            className="text-emerald-400 hover:text-emerald-300 font-medium transition"
          >
            Create one
          </button>
        </p>
      </div>
    </div>
  )
}
