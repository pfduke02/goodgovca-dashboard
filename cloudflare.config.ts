import { bindings, defineConfig, triggers } from "cf/config";

// Cloudflare Access (app "goodgovca-dashboard") protects the workers.dev address and petefishman.com/ggca.
// Keep previewUrls off: preview addresses are not covered by that app.
export default defineConfig({
  worker: {
    name: "goodgovca-dashboard",
    entrypoint: "./src/index.ts",
    compatibilityDate: "2026-12-01",
    workersDev: true,
    previewUrls: false,
    triggers: [triggers.fetch({ pattern: "petefishman.com/ggca*", zone: "petefishman.com" })],
    env: {
      DB: bindings.d1({ id: "024f2e0c-8be7-42c3-a750-25d429866157", name: "goodgovca-dashboard" }),
    },
  },
});
