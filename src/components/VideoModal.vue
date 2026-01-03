<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useAuthStore } from 'een-api-toolkit'
import type { Camera } from 'een-api-toolkit'
import LivePlayer from '@een/live-video-web-sdk'

const props = defineProps<{
  camera: Camera
}>()

const emit = defineEmits<{
  close: []
}>()

const authStore = useAuthStore()

const loading = ref(true)
const error = ref<string | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)

// Live SDK player state
let livePlayerInstance: LivePlayer | null = null
const playerLoading = ref(false)
const playerConnected = ref(false)

async function initPlayer() {
  loading.value = true
  error.value = null
  playerConnected.value = false

  // Verify auth is available
  if (!authStore.baseUrl || !authStore.token) {
    error.value = 'Authentication required for live video'
    loading.value = false
    return
  }

  // Validate base URL format
  if (!authStore.baseUrl.startsWith('https://')) {
    error.value = 'Invalid base URL format - HTTPS required'
    loading.value = false
    return
  }

  loading.value = false
  playerLoading.value = true

  // Wait for video element to be available
  await nextTick()

  if (!videoRef.value) {
    error.value = 'Video element not available'
    playerLoading.value = false
    return
  }

  try {
    // Clean up any existing player
    destroyPlayer()

    livePlayerInstance = new LivePlayer()
    await livePlayerInstance.start({
      videoElement: videoRef.value,
      cameraId: props.camera.id,
      baseUrl: authStore.baseUrl,
      jwt: authStore.token
    })

    playerConnected.value = true
  } catch (err) {
    error.value = `Live SDK Error: ${String(err)}`
    playerConnected.value = false
  } finally {
    playerLoading.value = false
  }
}

function destroyPlayer() {
  if (livePlayerInstance) {
    try {
      livePlayerInstance.stop()
    } catch (err) {
      console.warn('Error stopping player:', err)
    }
    livePlayerInstance = null
  }
  playerLoading.value = false
  playerConnected.value = false
}

function handleBackdropClick(event: Event) {
  if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
    emit('close')
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

function handleVideoError() {
  error.value = 'Video playback error'
  playerConnected.value = false
}

// Watch for camera changes
watch(() => props.camera.id, () => {
  destroyPlayer()
  initPlayer()
})

onMounted(() => {
  initPlayer()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  destroyPlayer()
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="modal-overlay" @click="handleBackdropClick">
    <div class="modal-content">
      <div class="modal-header">
        <h3>{{ camera.name || 'Camera' }}</h3>
        <button @click="emit('close')" class="close-button" aria-label="Close">&times;</button>
      </div>

      <div class="modal-body">
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Initializing video player...</p>
        </div>

        <div v-else-if="error && !playerLoading" class="error-state">
          <p>{{ error }}</p>
          <button @click="initPlayer" class="retry-button">Retry</button>
        </div>

        <div v-else class="video-container">
          <div v-if="playerLoading" class="loading-overlay">
            <div class="spinner"></div>
            <p>Connecting to live stream...</p>
          </div>

          <video
            ref="videoRef"
            class="video-player"
            controls
            autoplay
            muted
            playsinline
            @error="handleVideoError"
          />

          <div class="connection-status">
            <span v-if="playerConnected" class="status connected">
              <span class="dot"></span>
              Live HD
            </span>
            <span v-else-if="!playerLoading" class="status disconnected">Disconnected</span>
          </div>
        </div>

        <div class="camera-info">
          <p><strong>Camera ID:</strong> {{ camera.id }}</p>
          <p><strong>Quality:</strong> Main (HD)</p>
          <p v-if="camera.devicePosition?.latitude">
            <strong>Location:</strong>
            {{ camera.devicePosition.latitude.toFixed(4) }},
            {{ camera.devicePosition.longitude?.toFixed(4) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: #1e293b;
  border-radius: 12px;
  max-width: 960px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
}

.modal-header h3 {
  margin: 0;
  color: #fff;
  font-size: 18px;
}

.close-button {
  background: none;
  border: none;
  font-size: 28px;
  color: #94a3b8;
  padding: 0;
  line-height: 1;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.modal-body {
  padding: 20px;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
}

.error-state {
  color: #f87171;
}

.retry-button {
  margin-top: 16px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  padding: 10px 24px;
  border-radius: 6px;
}

.retry-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.video-container {
  position: relative;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  z-index: 10;
}

.video-player {
  width: 100%;
  display: block;
  background: #000;
  min-height: 480px;
}

.connection-status {
  position: absolute;
  top: 12px;
  right: 12px;
}

.status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status.connected {
  background: rgba(239, 68, 68, 0.9);
  color: white;
}

.status.disconnected {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.dot {
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.camera-info {
  margin-top: 16px;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.camera-info p {
  margin: 4px 0;
  font-size: 13px;
  color: #94a3b8;
}

.camera-info strong {
  color: #cbd5e1;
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
</style>
