import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Static demo build for hosts that serve a plain web directory (Qoder Sites).
// The demo needs no database, API key or server runtime.
export default defineConfig({
  root: fileURLToPath(new URL("./demo", import.meta.url)),
  base: "./",
  publicDir: fileURLToPath(new URL("./public", import.meta.url)),
  plugins: [react()],
  css: { postcss: fileURLToPath(new URL("./postcss.config.mjs", import.meta.url)) },
  build: {
    outDir: fileURLToPath(new URL("./dist-demo", import.meta.url)),
    emptyOutDir: true,
  },
  server: { port: 4174 },
  preview: { port: 4174 },
});
