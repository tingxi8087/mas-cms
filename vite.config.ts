import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  cacheDir: process.env.MAS_CMS_TEST_PORT ? `node_modules/.vite-e2e-${process.env.MAS_CMS_TEST_PORT}` : undefined,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  base: "./",
  server: {
    port: 8780,
  },
});
