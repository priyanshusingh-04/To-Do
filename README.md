# Hustle Mode

A minimalist productivity dashboard built with React, Vite and CSS. The app name is editable from Settings and saved in LocalStorage.

## Requirements
- Node.js 18 or newer
- npm
- Git

## Run locally
1. Open this folder in VS Code.
2. Open the terminal in VS Code.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in the terminal (usually `http://localhost:5173`).

Stop the server with `Ctrl + C`.

## Build for production
```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages
1. Create a GitHub repository. A good name is `daymark`.
2. Push this project to the repository's `main` branch.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. Pushes to `main` will automatically build and deploy the site using the included workflow.
6. Your site URL will look like `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

The Vite configuration automatically uses the repository name as the Pages base path during GitHub Actions builds, so you can name the repository something other than `daymark`.

## Data storage
Tasks and theme preferences are saved in the browser's LocalStorage. They are local to each browser/device and are not synced between devices.
