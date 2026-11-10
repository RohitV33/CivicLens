import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import App from './App.jsx'
import './index.css'
import 'leaflet/dist/leaflet.css'

import { LanguageProvider } from './context/LanguageContext.jsx'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <LanguageProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </LanguageProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
)


// ── Unregister all Service Workers & clear caches ──────────────────────
// The old sw.js cached stale index.html and JS chunks, causing blank pages
// after deployments. We now actively clean up from the client side too.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => {
      registration.unregister().then((success) => {
        if (success) {
          console.log('🧹 Unregistered old ServiceWorker:', registration.scope)
        }
      })
    })
  })

  // Also clear any leftover caches
  if ('caches' in window) {
    caches.keys().then((names) => {
      names.forEach((name) => {
        caches.delete(name)
        console.log('🧹 Deleted cache:', name)
      })
    })
  }
}


// ── Vite preload error recovery ────────────────────────────────────────
// After a deployment, old hashed chunk URLs will 404. Vite fires this event
// when a dynamic import or modulepreload fails. We reload once to get the
// new index.html which references the correct chunk filenames.
// A sessionStorage flag prevents an infinite reload loop.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()

  const reloadedKey = 'civiclens_chunk_reloaded'
  if (!sessionStorage.getItem(reloadedKey)) {
    sessionStorage.setItem(reloadedKey, '1')
    window.location.reload()
  } else {
    // Already reloaded once — don't loop. Clear the flag for next time.
    sessionStorage.removeItem(reloadedKey)
    console.error('Chunk load failed after reload. The deployment may still be propagating.')
  }
})
