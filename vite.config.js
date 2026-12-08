import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];

export default defineConfig({
  plugins: [react()],
  // GitHub Pages needs the repository name in the asset path.
  // Locally, the app is served from the root.
  base: process.env.GITHUB_ACTIONS && repoName ? `/${repoName}/` : "/",
});
