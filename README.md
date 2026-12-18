# GoodGovCA dashboard

LinkedIn post performance for the page, served by a Worker from a D1 database.

- `src/` the Worker
- `db/` schema and dated readings; `scripts/build_preview.py` then `scripts/seed_sql.py` produce `db/seed.sql`, loaded with `cf d1 raw`
- `docs/` hosting and jobs plan, public counts read on 2026-12-03, the earlier mock

Ship policy: local-only

## Page

https://goodgovca-dashboard.fishman-da7.workers.dev (Cloudflare Access, owner only)

Deploy: `npm install`, then `npm run deploy` with `CLOUDFLARE_ACCOUNT_ID` set. npm, because `cf` does not support Bun.
Keep `previewUrls` off: preview addresses are not covered by the Access app.
