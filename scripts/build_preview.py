"""Load dated readings into a local SQLite database and render preview/index.html from it."""
import csv, html, pathlib, re, sqlite3

root = pathlib.Path(__file__).resolve().parent.parent
db = sqlite3.connect(root / "db/local.sqlite")
db.executescript((root / "db/schema.sql").read_text())
for f in sorted((root / "db").glob("readings-*.csv")):
    read_on = re.search(r"\d{4}-\d\d-\d\d", f.name).group()
    for r in csv.DictReader(f.open()):
        url = f"https://www.linkedin.com/feed/update/urn:li:activity:{r['post_id']}/"
        db.execute("INSERT OR REPLACE INTO posts VALUES(?,?,?,?,?,?)",
                   (r["post_id"], r["title"], r["author"], r["format"], r["posted_on"], url))
        db.execute("INSERT OR REPLACE INTO post_stats VALUES(?,?,?,?,?,?,?,?)",
                   (r["post_id"], read_on, *[r[k] or None for k in
                    ("impressions", "reactions", "comments", "reposts", "clicks", "video_views")]))
db.commit()
rows = db.execute("""
  SELECT p.title, p.url, p.author, p.format, p.posted_on, s.impressions, s.reactions, s.comments,
         s.reposts, s.clicks,
         100.0*(s.reactions+s.comments+s.reposts+s.clicks)/NULLIF(s.impressions,0) AS rate, s.read_on
  FROM posts p JOIN post_stats s USING(post_id)
  WHERE s.read_on=(SELECT MAX(read_on) FROM post_stats WHERE post_id=p.post_id)
  ORDER BY rate DESC""").fetchall()
imp = sum(r[5] for r in rows)
eng = sum(sum(r[6:10]) for r in rows)
top = max(r[10] for r in rows)
read_on = max(r[11] for r in rows)
cards = "".join(f"<li>{k}<b>{v}</b></li>" for k, v in [
    ("Posts", len(rows)), ("Impressions", f"{imp:,}"), ("Engagements", eng),
    ("Engagement rate", f"{100*eng/imp:.1f}%")])
body = "".join(
    f'<tr><td><a href="{html.escape(r[1])}">{html.escape(r[0])}</a><br><small>{html.escape(r[2])}, {r[3]}, {r[4]}</small></td>'
    f'<td class="n">{r[10]:.1f}%<div class="bar" style="width:{100*r[10]/top:.0f}%"></div></td>'
    + "".join(f'<td class="n">{v}</td>' for v in r[5:10]) + "</tr>" for r in rows)
style = re.search(r"<style>.*?</style>", (root / "docs/mock.html").read_text(), re.S).group()
(root / "preview/index.html").write_text(f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>GGC LinkedIn post performance (preview)</title>{style}
<style>a{{color:var(--ink)}}small{{color:var(--muted)}}.bar{{max-width:120px}}</style></head><body>
<header><h1>Good Government California: LinkedIn posts</h1><p>Local preview. Page admin analytics read {read_on}.</p></header>
<main><ul class="sum">{cards}</ul><h2>Posts by engagement rate</h2>
<p class="muted">Engagements are reactions, comments, reposts and clicks. With this few impressions, a handful of clicks moves a rate a lot.</p>
<div class="scroll"><table><thead><tr><th>Post</th><th class="n">Engagement rate</th><th class="n">Impressions</th><th class="n">Reactions</th><th class="n">Comments</th><th class="n">Reposts</th><th class="n">Clicks</th></tr></thead><tbody>{body}</tbody></table></div>
<h2>Not connected yet</h2><p>Petition signatures, website visits, follower history, and creator or partner posts.</p></main></body></html>""")
print(len(rows), "posts", imp, "impressions", eng, "engagements",
      db.execute("SELECT COUNT(*) FROM post_stats").fetchone()[0], "stat rows")
