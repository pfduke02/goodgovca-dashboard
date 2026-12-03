import { defineConfig } from "cf/config";

// Cloudflare Access protects the workers.dev address (app "goodgovca-dashboard").
// Keep previewUrls off: preview addresses are not covered by that app.
export default defineConfig({
  worker: {
    name: "goodgovca-dashboard",
    compatibilityDate: "2026-12-01",
    workersDev: true,
    previewUrls: false,
  },
});
