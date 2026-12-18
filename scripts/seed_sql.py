"""Write db/seed.sql (safe to repeat) from the local database built by build_preview.py."""
import pathlib, sqlite3
root = pathlib.Path(__file__).resolve().parent.parent
db = sqlite3.connect(root / "db/local.sqlite")
out = [(root / "db/schema.sql").read_text()]
for table in ("posts", "post_stats"):
    cols = [c[1] for c in db.execute(f"PRAGMA table_info({table})")]
    sql = "SELECT " + "||','||".join(f"quote({c})" for c in cols) + f" FROM {table}"
    out += [f"INSERT OR REPLACE INTO {table} VALUES({v});" for (v,) in db.execute(sql)]
(root / "db/seed.sql").write_text("\n".join(out) + "\n")
