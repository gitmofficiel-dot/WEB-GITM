import { createRoot } from 'react-dom/client'

// Handle Vite dynamic import errors (e.g. after a new deployment)
window.addEventListener('vite:preloadError', () => {
  // Reload once per tab session; a second failure falls through to the error boundary instead of looping.
  if (sessionStorage.getItem('gitm_preload_reload')) return
  sessionStorage.setItem('gitm_preload_reload', '1')
  window.location.reload()
})
// A page that stays up for 10s counts as a healthy load: allow one more auto-reload for a later deploy.
setTimeout(() => sessionStorage.removeItem('gitm_preload_reload'), 10000)
import { registerSW } from 'virtual:pwa-register'
import { BrowserRouter } from 'react-router-dom'
import posthog from 'posthog-js'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import AppErrorBoundary from './components/AppErrorBoundary'

// Initialize PostHog for Analytics and Heatmaps only if key is present
if (import.meta.env.VITE_POSTHOG_KEY && import.meta.env.VITE_POSTHOG_KEY !== 'phc_dummy_key_replace_me') {
  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
    autocapture: false, // Turn off locally to prevent noise, enable when deploying
    capture_pageview: false // We will handle this in App.jsx if needed, or just let PostHog handle it
  });
}

createRoot(document.getElementById('root')).render(
  <AppErrorBoundary>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </AppErrorBoundary>,
)

// Keep installed/long-lived tabs on the latest deploy: check for a new service worker
// on open, every 10 minutes, and whenever the tab becomes visible again. autoUpdate reloads when it activates.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    setInterval(() => reg.update().catch(() => {}), 10 * 60 * 1000)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {})
    })
  }
})
