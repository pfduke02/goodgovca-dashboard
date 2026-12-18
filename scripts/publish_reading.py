"""Check db/readings-<date>.csv and load all readings into D1. Safe to repeat.

Usage: python3 scripts/publish_reading.py YYYY-MM-DD
"""
import csv, datetime, json, os, pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
DB_ID = "024f2e0c-8be7-42c3-a750-25d429866157"
FIELDS = ["post_id", "title", "author", "format", "posted_on", "impressions", "reactions",
          "comments", "reposts", "clicks", "video_views"]

day = datetime.date.fromisoformat(sys.argv[1]).isoformat()
with (root / f"db/readings-{day}.csv").open() as f:
    reader = csv.DictReader(f)
    assert reader.fieldnames == FIELDS, f"unexpected columns: {reader.fieldnames}"
    rows = list(reader)
assert rows, "the reading is empty"
assert len({r["post_id"] for r in rows}) == len(rows), "a post_id appears twice"
for r in rows:
    assert r["post_id"].isdigit(), f"bad post_id: {r['post_id']}"
    datetime.date.fromisoformat(r["posted_on"])
    for k in FIELDS[5:10]:
        assert r[k].isdigit(), f"{r['post_id']}: {k} is not a number"
    assert r["video_views"] == "" or r["video_views"].isdigit()

def run(*cmd):
    env = {**os.environ}
    f = root / ".account-id"  # git-ignored; or set CLOUDFLARE_ACCOUNT_ID in the environment
    if "CLOUDFLARE_ACCOUNT_ID" not in env and f.exists():
        env["CLOUDFLARE_ACCOUNT_ID"] = f.read_text().strip()
    return subprocess.run(cmd, cwd=root, env=env, check=True, capture_output=True, text=True).stdout

run(sys.executable, "scripts/build_preview.py")
run(sys.executable, "scripts/seed_sql.py")
sql = "\n".join(l for l in (root / "db/seed.sql").read_text().splitlines() if not l.startswith("--"))
cf = str(root / "node_modules/.bin/cf")
run(cf, "d1", "raw", DB_ID, "--sql", sql)
out = run(cf, "d1", "query", DB_ID, "--sql",
          "SELECT COUNT(*) n, SUM(impressions) imp, SUM(reactions+comments+reposts+clicks) eng "
          f"FROM post_stats WHERE read_on='{day}'")
got = json.loads(out)[0]["results"][0]
want = {"n": len(rows), "imp": sum(int(r["impressions"]) for r in rows),
        "eng": sum(int(r[k]) for r in rows for k in ("reactions", "comments", "reposts", "clicks"))}
assert got == want, f"database {got} does not match the file {want}"
print(f"D1 loaded and verified for {day}: {got['n']} posts, {got['imp']} impressions, {got['eng']} engagements")
