import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { copyFileSync, existsSync, mkdirSync } from "fs";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "copy-content-files",
      writeBundle() {
        // Ensure dist directory exists
        if (!existsSync("dist")) {
          mkdirSync("dist", { recursive: true });
        }

        // Copy content CSS file
        copyFileSync(
          resolve(__dirname, "src/content/floatingButton.css"),
          resolve(__dirname, "dist/floatingButton.css"),
        );
      },
    },
  ],
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "index.html"),
        content: resolve(__dirname, "src/content/contentScript.js"),
        background: resolve(__dirname, "src/background/background.js"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
        assetFileNames: "[name].[ext]",
      },
    },
  },
  publicDir: "public",
});
