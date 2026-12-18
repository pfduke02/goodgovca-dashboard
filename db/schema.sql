-- D1 (SQLite) compatible
CREATE TABLE IF NOT EXISTS posts(
  post_id TEXT PRIMARY KEY, title TEXT NOT NULL, author TEXT, format TEXT,
  posted_on TEXT, url TEXT);
CREATE TABLE IF NOT EXISTS post_stats(
  post_id TEXT NOT NULL REFERENCES posts(post_id), read_on TEXT NOT NULL,
  impressions INTEGER, reactions INTEGER, comments INTEGER, reposts INTEGER,
  clicks INTEGER, video_views INTEGER,
  PRIMARY KEY(post_id, read_on));
