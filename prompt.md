We are building a Vue 3 web app that accesses the EEN Video Platform by using the een-api-toolkit (npm install een-api-toolkit@latest). The app allows login to the service and lists up to 9 cameras for that user in a 3x3 grid with a live preview image on each camera card. Include the following features:

1. Display cameras in a 3x3 grid layout (9 cameras per page)
2. Each camera card shows a live preview image that auto-refreshes
3. Pagination when there are more than 9 cameras available
4. When clicking on a camera card, show a modal window with a live main video feed from that camera
5. Loading states and error handling
6. Show a logout button

Refer to https://github.com/klaushofrichter/een-api-toolkit/blob/production/docs/AI-CONTEXT.md for more information about the een-api-toolkit.

The node_modules for een-api-toolkit includes examples, including the main video player implementation here: ./node_modules/een-api-toolkit/examples/vue-feeds/src/views/Feeds.vue

Here are configuration details:

Use these configuration details:
* VITE_EEN_CLIENT_ID="PREVIEW-KLAUS-MOBILE"
* VITE_PROXY_URL=http://localhost:8787
