import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { initEenToolkit } from 'een-api-toolkit'
import App from './App.vue'
import router from './router'

const app = createApp(App)
const pinia = createPinia()

// Critical: Install Pinia BEFORE initializing toolkit
app.use(pinia)
app.use(router)

// Determine redirect URI based on environment
const getRedirectUri = () => {
  // Use current origin for redirect (works for both local and GitHub Pages)
  const origin = window.location.origin
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return origin + base
}

// Initialize EEN toolkit
initEenToolkit({
  proxyUrl: import.meta.env.VITE_PROXY_URL,
  clientId: import.meta.env.VITE_EEN_CLIENT_ID,
  redirectUri: getRedirectUri(),
  debug: import.meta.env.DEV
})

app.mount('#app')
