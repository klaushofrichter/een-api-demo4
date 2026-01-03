<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getLiveImage } from 'een-api-toolkit'
import type { Camera } from 'een-api-toolkit'

const props = defineProps<{
  camera: Camera
}>()

const emit = defineEmits<{
  click: []
}>()

const imageUrl = ref<string | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

let refreshInterval: ReturnType<typeof setInterval> | null = null

async function loadPreviewImage() {
  const result = await getLiveImage({
    deviceId: props.camera.id,
    type: 'preview'
  })

  if (result.error) {
    error.value = result.error.message
    loading.value = false
    return
  }

  // Use the base64 data URL directly
  if (result.data) {
    imageUrl.value = result.data.imageData
    error.value = null
  }
  loading.value = false
}

function handleClick() {
  emit('click')
}

onMounted(() => {
  loadPreviewImage()
  // Refresh preview image every 5 seconds
  refreshInterval = setInterval(loadPreviewImage, 5000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<template>
  <div class="camera-card" @click="handleClick">
    <div class="preview-container">
      <div v-if="loading && !imageUrl" class="loading-state">
        <div class="spinner"></div>
      </div>

      <img
        v-else-if="imageUrl"
        :src="imageUrl"
        :alt="camera.name || 'Camera preview'"
        class="preview-image"
      />

      <div v-else-if="error" class="error-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
        <span>Preview unavailable</span>
      </div>

      <div class="live-indicator">
        <span class="dot"></span>
        LIVE
      </div>
    </div>

    <div class="card-info">
      <h3 class="camera-name">{{ camera.name || 'Unnamed Camera' }}</h3>
      <p class="camera-id">{{ camera.id }}</p>
    </div>
  </div>
</template>

<style scoped>
.camera-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.camera-card:hover {
  transform: translateY(-4px);
  border-color: rgba(74, 222, 128, 0.5);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
}

.preview-container {
  position: relative;
  aspect-ratio: 16 / 9;
  background: #0f172a;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.loading-state,
.error-state {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #64748b;
  gap: 8px;
}

.error-state {
  font-size: 12px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #4ade80;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.live-indicator {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: rgba(239, 68, 68, 0.9);
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: white;
  text-transform: uppercase;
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

.card-info {
  padding: 12px 16px;
}

.camera-name {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.camera-id {
  font-size: 11px;
  color: #64748b;
  margin: 0;
  font-family: monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
