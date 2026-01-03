<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuthUrl, handleAuthCallback, useAuthStore } from 'een-api-toolkit'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref<string | null>(null)

// Handle OAuth callback on mount
onMounted(async () => {
  // Check if already authenticated
  if (authStore.isAuthenticated) {
    router.push('/cameras')
    return
  }

  // Check for OAuth callback params
  const urlParams = new URLSearchParams(window.location.search)
  const code = urlParams.get('code')
  const state = urlParams.get('state')

  if (code && state) {
    loading.value = true
    error.value = null

    const result = await handleAuthCallback(code, state)

    if (result.error) {
      error.value = result.error.message
      loading.value = false
      // Clear URL params
      window.history.replaceState({}, document.title, window.location.pathname)
      return
    }

    // Clear URL params and redirect to cameras
    window.history.replaceState({}, document.title, window.location.pathname)
    router.push('/cameras')
  }
})

function login() {
  const authUrl = getAuthUrl()
  window.location.href = authUrl
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="64" height="64">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      </div>
      <h1>EEN Camera Viewer</h1>
      <p class="subtitle">Sign in to view your cameras</p>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Authenticating...</p>
      </div>

      <div v-else>
        <div v-if="error" class="error">
          <p>{{ error }}</p>
        </div>

        <button @click="login" class="login-button">
          Sign in with Eagle Eye Networks
        </button>
      </div>

      <p class="footer-text">
        Powered by EEN API Toolkit
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.login-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 48px;
  text-align: center;
  max-width: 400px;
  width: 100%;
}

.logo {
  color: #4ade80;
  margin-bottom: 24px;
}

h1 {
  font-size: 28px;
  margin-bottom: 8px;
  color: #fff;
}

.subtitle {
  color: #94a3b8;
  margin-bottom: 32px;
}

.login-button {
  width: 100%;
  padding: 14px 24px;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  color: #000;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3);
}

.loading {
  padding: 20px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #4ade80;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 20px;
  color: #f87171;
}

.footer-text {
  margin-top: 32px;
  font-size: 12px;
  color: #64748b;
}
</style>
