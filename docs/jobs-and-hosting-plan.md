# Hosting, jobs and nightly pulls

Draft, 3 December 2026. Created so far: the repository, the static page and its Access lock. The database and jobs are not built.

## The constraint on "nightly"

An Analyst role gets you the dashboard and exports, not an automated feed. Per LinkedIn's documentation (searched 3 Dec):

- Post statistics through the API need the page **Administrator** role ([share statistics](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/organizations/share-statistics?view=li-lms-2026-06)). They cover a rolling 12 months.
- API access needs an approved app, a verified organisation, website and business email, and is limited to registered legal organisations for commercial use ([app review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review?view=li-lms-2026-10), [overview](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview?view=li-lms-2026-10)). Whether a nonprofit dashboard qualifies is unknown.

So: weekly uploads first, nightly API pulls only if approved. No nightly scraping of the page.

## Hosting

- **GitHub:** one private repository, `goodgovca-dashboard`.
- **Cloudflare:** one Worker serving the page, with a D1 database and scheduled (cron) triggers. This replaces the earlier Supabase suggestion: one platform, fewer accounts.
- **Access:** Cloudflare Access, invited email addresses only.
- **Secrets:** API tokens in Worker secrets, never in the repository.
- **Cost:** expected to fit free tiers at this size; confirm before creating.
- **Ownership:** decide whether these live in your accounts or the organisation's.

## Tables

| Table | Unique by | Holds |
|---|---|---|
| `posts` | platform + post ID | publish date, URL, format, opening text, link, edited |
| `post_tags` | post + tag type | topic, call to action, campaign |
| `post_stats` | post + pull date | impressions, clicks, reactions, comments, reposts |
| `account_stats` | platform + date | followers, page visitors |
| `outcomes` | date + action + source code | signatures, responses, donations |
| `job_runs` | job + start time | status, rows read, rows added, error |

Unique keys make every import safe to repeat, so no duplicates. The two identical launch posts stay separate because their post IDs differ.

## Jobs

| Job | When | Does | Phase |
|---|---|---|---|
| `import-linkedin` | On upload, weekly | Reads the export, adds posts and stats | 1 |
| `import-actions` | On upload, weekly | Reads the Action Network report, matches source codes | 1 |
| `check-freshness` | Nightly | Marks any source older than 8 days as stale | 1 |
| `build-scorecard` | Monday morning | Scores posts that reached 7 days | 1 |
| `backup` | Weekly | Exports the tables | 1 |
| `pull-linkedin` | Nightly | API pull of posts, stats, followers | 2 |
| `pull-actions` | Nightly | API pull, if the account has API access | 2 |

Every job writes to `job_runs` with one of: passed, failed, could not run. A pull that returns nothing is not counted as success unless it confirms it looked. Cloudflare cron runs in UTC; pick times with that in mind.

## Order and estimates

| Part | Estimate | Unknown |
|---|---|---|
| Repository, page, Access | 1 to 2 hours | Which Cloudflare account and domain |
| Database and tables | 2 hours | |
| LinkedIn import | 2 to 3 hours | Real export columns (need one sample file) |
| Action import | 2 hours | Report format, tagged links in use |
| Nightly check, scorecard, backup | 3 hours | |
| LinkedIn API pull | not estimated | Approval, and how long it takes |

## Done when

1. Only invited people can open the page.
2. Uploading the same export twice adds no rows.
3. A skipped upload shows as stale the next morning.
4. Five sampled posts match LinkedIn's own admin figures.
