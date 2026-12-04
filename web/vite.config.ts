import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  base: "./", // relative paths, so the build works under /glopos-rtk-marketplace/app/ and when opened from disk
  build: { outDir: "../docs/app", emptyOutDir: true }, // GitHub Pages serves the docs folder
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 5190, strictPort: true, host: "localhost" },
});
