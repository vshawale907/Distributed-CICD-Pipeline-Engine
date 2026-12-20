// Paste your Google Drive / YouTube demo video URL here when ready.
// While blank (''), the UI shows a non-broken "Demo video coming soon" state.
export const DEMO_VIDEO_URL = ''

export const DEMO_EMAIL = 'demo@cicd-engine.dev'
export const REPO_URL = 'https://github.com/vshawale907/Distributed-CICD-Pipeline-Engine'
export const LOCAL_SETUP_URL = `${REPO_URL}#-how-to-run-this-project`
export const LOCAL_RUN_COMMAND = 'docker compose -f docker-compose.prod.yml up --build -d'

export function isSamplePipeline(pipeline) {
  return Boolean(pipeline?.repo_url?.startsWith('https://github.com/demo/'))
}

export function isSampleRun(run) {
  return run?.triggered_by === 'demo-seed'
}
