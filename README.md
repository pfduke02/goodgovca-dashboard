# GoodGovCA dashboard

Mock LinkedIn post performance dashboard. Shaded values on the page are invented samples.

- `public/` the page
- `docs/` hosting and jobs plan, public counts read on 2026-12-03

Ship policy: local-only

## Page

https://goodgovca-dashboard.fishman-da7.workers.dev (Cloudflare Access, owner only)

Deploy: `npm install`, then `npm run deploy` with `CLOUDFLARE_ACCOUNT_ID` set. npm, because `cf` does not support Bun.
Keep `previewUrls` off: preview addresses are not covered by the Access app.
