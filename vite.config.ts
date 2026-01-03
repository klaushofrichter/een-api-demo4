import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Get repo name from GITHUB_REPOSITORY (format: owner/repo) for GitHub Pages base path
const getBasePath = () => {
  if (!process.env.GITHUB_ACTIONS) return '/'
  const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
  return repo ? `/${repo}/` : '/'
}

export default defineConfig({
  plugins: [vue()],
  base: getBasePath(),
  server: {
    host: '127.0.0.1',
    port: 3333
  }
})
