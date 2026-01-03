# EEN Camera Viewer

A Vue 3 web application that demonstrates the [een-api-toolkit](https://github.com/klaushofrichter/een-api-toolkit) for accessing the Eagle Eye Networks Video Platform.

## Features

- **OAuth Authentication** - Secure login via Eagle Eye Networks OAuth 2.0
- **Camera Grid** - View up to 9 cameras in a responsive 3x3 grid layout
- **Live Preview** - Auto-refreshing preview images every 5 seconds
- **Pagination** - Navigate through cameras when you have more than 9
- **HD Video Modal** - Click any camera to view live HD video using the Live Video SDK
- **Responsive Design** - Works on desktop and mobile devices

## Screenshots

The application displays cameras in a grid layout with live preview thumbnails. Clicking a camera opens a modal with full HD live video streaming.

## Prerequisites

- Node.js 18+
- An Eagle Eye Networks developer account
- A registered OAuth client ID from the [EEN Developer Portal](https://developer.eagleeyenetworks.com)
- A running [een-api-toolkit proxy server](https://github.com/klaushofrichter/een-api-toolkit)

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/<username>/<repo-name>.git
cd <repo-name>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env` file in the project root:

```env
VITE_EEN_CLIENT_ID=your-client-id
VITE_PROXY_URL=http://localhost:8787
```

### 4. Register OAuth Redirect URI

In the EEN Developer Portal, add the following redirect URI to your OAuth client:

```
http://127.0.0.1:3333
```

### 5. Start the development server

```bash
npm run dev
```

The app will be available at `http://127.0.0.1:3333`

## GitHub Pages Deployment

This project includes a GitHub Actions workflow for automatic deployment to GitHub Pages.

### Setup Steps

#### 1. Enable GitHub Pages

1. Go to your repository on GitHub
2. Navigate to **Settings** → **Pages**
3. Under "Build and deployment", set **Source** to **GitHub Actions**

#### 2. Configure Repository Secrets

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Click the **Secrets** tab
3. Add the following repository secrets:

| Secret | Description | Example |
|--------|-------------|---------|
| `VITE_EEN_CLIENT_ID` | Your EEN OAuth client ID | `MY-CLIENT-ID` |
| `VITE_PROXY_URL` | URL of your proxy server | `https://my-proxy.workers.dev` |

#### 3. Register OAuth Redirect URI

Add your GitHub Pages URL as an authorized redirect URI in the EEN Developer Portal:

```
https://<username>.github.io/<repo-name>
```

> **Note:** The application automatically detects its URL and uses it as the redirect URI. You must register this URL in the EEN Developer Portal for OAuth to work.

#### 4. Deploy

Push to the `main` or `develop` branch to trigger automatic deployment:

```bash
git push origin develop
```

The workflow will:
1. Install dependencies
2. Build the application with your configured variables
3. Deploy to GitHub Pages

You can monitor the deployment in the **Actions** tab of your repository.

### Manual Deployment

You can also trigger a deployment manually:

1. Go to **Actions** → **Deploy to GitHub Pages**
2. Click **Run workflow**
3. Select the branch and click **Run workflow**

## Project Structure

```
src/
├── main.ts                 # App entry point with toolkit initialization
├── App.vue                 # Root component with global styles
├── router/
│   └── index.ts           # Vue Router configuration with auth guards
├── views/
│   ├── Login.vue          # OAuth login page
│   └── Cameras.vue        # Camera grid with pagination
└── components/
    ├── CameraCard.vue     # Camera preview card with auto-refresh
    └── VideoModal.vue     # HD video player modal using Live SDK
```

## Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Pinia** - State management (used by een-api-toolkit)
- **Vue Router** - Client-side routing
- **een-api-toolkit** - Eagle Eye Networks API wrapper
- **@een/live-video-web-sdk** - Live video streaming SDK

## License

MIT
