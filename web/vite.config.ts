// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// maplibre-gl 6 starts its web worker from "<dir of the maplibre chunk>/maplibre-gl-worker.mjs",
// which imports "./maplibre-gl-shared.mjs". Vite never emits either file (nothing imports them),
// so the request fell through to index.html and the worker died silently: no tiles, no pins.
// Emit both next to the chunk, unhashed, at the path maplibre computes.
function maplibreWorker(): Plugin {
  const dist = fileURLToPath(new URL("./node_modules/maplibre-gl/dist/", import.meta.url));
  return {
    name: "maplibre-worker-assets",
    apply: "build",
    generateBundle() {
      for (const file of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
        this.emitFile({ type: "asset", fileName: `assets/${file}`, source: readFileSync(dist + file) });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), maplibreWorker()],
  build: { outDir: "dist", emptyOutDir: true },
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8080", "/healthz": "http://127.0.0.1:8080" },
  },
  test: { environment: "jsdom" },
});
