import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "electron-vite";

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        input: {
          index: path.resolve(import.meta.dirname, "electron/main/index.ts"),
        },
      },
    },
  },
  preload: {
    build: {
      rollupOptions: {
        input: {
          index: path.resolve(import.meta.dirname, "electron/preload/index.ts"),
        },
        output: { format: "cjs", entryFileNames: "[name].cjs" },
      },
    },
  },
  renderer: {
    root: ".",
    build: {
      minify: true,
      rollupOptions: {
        input: { index: path.resolve(import.meta.dirname, "index.html") },
      },
    },
    plugins: [react(), tailwindcss()],
  },
});
