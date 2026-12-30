import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// During development the browser talks to Vite (port 5173).
// Vite forwards every request that starts with /api to the FastAPI backend (port 8000),
// so the frontend code can simply call "/api/..." and we avoid CORS problems.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:8000" },
  },
});
