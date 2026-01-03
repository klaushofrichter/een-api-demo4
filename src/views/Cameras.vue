<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCameras, revokeToken } from 'een-api-toolkit'
import type { Camera } from 'een-api-toolkit'
import CameraCard from '../components/CameraCard.vue'
import VideoModal from '../components/VideoModal.vue'

const router = useRouter()

const CAMERAS_PER_PAGE = 9

const cameras = ref<Camera[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const currentPage = ref(1)

// Modal state
const selectedCamera = ref<Camera | null>(null)
const showModal = ref(false)

// Computed pagination
const totalPages = computed(() => Math.ceil(cameras.value.length / CAMERAS_PER_PAGE))

const paginatedCameras = computed(() => {
  const start = (currentPage.value - 1) * CAMERAS_PER_PAGE
  const end = start + CAMERAS_PER_PAGE
  return cameras.value.slice(start, end)
})

const canGoPrev = computed(() => currentPage.value > 1)
const canGoNext = computed(() => currentPage.value < totalPages.value)

async function loadCameras() {
  loading.value = true
  error.value = null

  // Load all cameras (paginated API calls)
  let allCameras: Camera[] = []
  let pageToken: string | undefined

  do {
    const result = await getCameras({ pageSize: 100, pageToken })

    if (result.error) {
      if (result.error.code === 'AUTH_REQUIRED') {
        router.push('/')
        return
      }
      error.value = result.error.message
      loading.value = false
      return
    }

    allCameras = [...allCameras, ...(result.data?.results || [])]
    pageToken = result.data?.nextPageToken
  } while (pageToken)

  cameras.value = allCameras
  loading.value = false
}

function goToPrevPage() {
  if (canGoPrev.value) {
    currentPage.value--
  }
}

function goToNextPage() {
  if (canGoNext.value) {
    currentPage.value++
  }
}

function goToPage(page: number) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

function openCameraModal(camera: Camera) {
  selectedCamera.value = camera
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  selectedCamera.value = null
}

async function logout() {
  await revokeToken()
  router.push('/')
}

onMounted(() => {
  loadCameras()
})
</script>

<template>
  <div class="cameras-page">
    <header class="page-header">
      <h1>Your Cameras</h1>
      <button @click="logout" class="logout-button">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
          <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
        </svg>
        Logout
      </button>
    </header>

    <main class="page-content">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading cameras...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button @click="loadCameras" class="retry-button">Retry</button>
      </div>

      <div v-else-if="cameras.length === 0" class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="64" height="64">
          <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
        </svg>
        <h2>No cameras found</h2>
        <p>There are no cameras available in your account.</p>
      </div>

      <template v-else>
        <div class="cameras-grid">
          <CameraCard
            v-for="camera in paginatedCameras"
            :key="camera.id"
            :camera="camera"
            @click="openCameraModal(camera)"
          />
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="pagination">
          <button
            @click="goToPrevPage"
            :disabled="!canGoPrev"
            class="page-button"
            aria-label="Previous page"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
            </svg>
          </button>

          <div class="page-numbers">
            <button
              v-for="page in totalPages"
              :key="page"
              @click="goToPage(page)"
              :class="['page-number', { active: page === currentPage }]"
            >
              {{ page }}
            </button>
          </div>

          <button
            @click="goToNextPage"
            :disabled="!canGoNext"
            class="page-button"
            aria-label="Next page"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
          </button>
        </div>

        <div class="camera-count">
          Showing {{ paginatedCameras.length }} of {{ cameras.length }} cameras
        </div>
      </template>
    </main>

    <!-- Video Modal -->
    <VideoModal
      v-if="showModal && selectedCamera"
      :camera="selectedCamera"
      @close="closeModal"
    />
  </div>
</template>

<style scoped>
.cameras-page {
  min-height: 100vh;
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.page-header h1 {
  font-size: 28px;
  color: #fff;
}

.logout-button {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  padding: 10px 20px;
  border-radius: 8px;
}

.logout-button:hover {
  background: rgba(239, 68, 68, 0.3);
}

.page-content {
  max-width: 1200px;
  margin: 0 auto;
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #94a3b8;
}

.error-state {
  color: #f87171;
}

.empty-state svg {
  color: #475569;
  margin-bottom: 20px;
}

.empty-state h2 {
  color: #fff;
  margin-bottom: 8px;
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

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top-color: #4ade80;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.cameras-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

@media (max-width: 1024px) {
  .cameras-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .cameras-grid {
    grid-template-columns: 1fr;
  }
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 30px;
}

.page-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #fff;
  padding: 0;
}

.page-button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}

.page-button:disabled {
  opacity: 0.3;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-number {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  color: #94a3b8;
  font-weight: 500;
  padding: 0;
}

.page-number:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.page-number.active {
  background: #4ade80;
  color: #000;
}

.camera-count {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #64748b;
}
</style>
