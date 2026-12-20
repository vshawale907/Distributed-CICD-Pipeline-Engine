import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import PipelineList from './components/PipelineList'
import RunHistory from './components/RunHistory'
import LogViewer from './components/LogViewer'
import LoginPage from './components/LoginPage'
import SignUpPage from './components/SignUpPage'
import MetricsDashboard from './components/MetricsDashboard'
import GitHubIntegration from './components/GitHubIntegration'
import GitHubCallback from './components/GitHubCallback'
import WorkerStatusBanner, { WorkerStatusPill } from './components/WorkerStatusBanner'
import { DEMO_EMAIL } from './config/demo'

export default function App() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [page, setPage] = useState('pipelines')
  const [authPage, setAuthPage] = useState('login')

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('tab') === 'github') {
      setPage('github')
    }
  }, [location])

  // Allow callback page to render even if unauthenticated/during token state sync
  if (location.pathname === '/github/callback') {
    return <GitHubCallback />
  }

  if (!user) {
    if (authPage === 'signup') {
      return <SignUpPage onGoToLogin={() => setAuthPage('login')} />
    }
    return <LoginPage onGoToSignUp={() => setAuthPage('signup')} />
  }

  const navLink = (path, label, pageType) => (
    <Link 
      to={path} 
      onClick={() => setPage(pageType)}
      className={`text-sm ${(page === pageType && (pageType !== 'pipelines' || location.pathname === path)) ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'}`}>
      {label}
    </Link>
  )

  const tabButton = (pageType, label) => (
    <button 
      onClick={() => setPage(pageType)}
      className={`text-sm ${page === pageType ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'}`}>
      {label}
    </button>
  )

  const isDemoUser = user.email === DEMO_EMAIL

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <nav className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-emerald-400">⚡ CI/CD Engine</span>
            <WorkerStatusPill />
          </div>
          {navLink('/', 'Pipelines', 'pipelines')}
          {navLink('/runs', 'Runs', 'pipelines')}
          {tabButton('github', 'Connect GitHub')}
          {tabButton('metrics', 'Metrics')}

          <div className="ml-auto flex items-center gap-4">
            <span className="text-xs text-slate-400">
              {user.email}
              <span className={`ml-2 px-1.5 py-0.5 rounded text-xs font-medium ${
                user.role === 'admin'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-slate-600/50 text-slate-300'
              }`}>
                {user.role}
              </span>
              {isDemoUser && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  demo
                </span>
              )}
            </span>
            <button
              id="logout-btn"
              onClick={logout}
              className="text-xs text-slate-400 hover:text-red-400 transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>
      <WorkerStatusBanner isDemoUser={isDemoUser} />
      <div className="max-w-6xl mx-auto px-6 py-8">
        {page === 'metrics' ? (
          <MetricsDashboard />
        ) : page === 'github' ? (
          <GitHubIntegration />
        ) : (
          <Routes>
            <Route path="/" element={<PipelineList />} />
            <Route path="/runs" element={<RunHistory />} />
            <Route path="/runs/:runId" element={<LogViewer />} />
          </Routes>
        )}
      </div>
    </div>
  )
}
