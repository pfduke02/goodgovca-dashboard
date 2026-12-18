import { css } from "./style";

type Row = {
  post_id: string; title: string; url: string; author: string; format: string; posted_on: string;
  impressions: number | null; reactions: number | null; comments: number | null;
  reposts: number | null; clicks: number | null; video_views: number | null; read_on: string;
};

// Every reading of every post, oldest first.
const SQL = `SELECT p.post_id, p.title, p.url, p.author, p.format, p.posted_on,
  s.impressions, s.reactions, s.comments, s.reposts, s.clicks, s.video_views, s.read_on
  FROM posts p JOIN post_stats s USING(post_id) ORDER BY s.read_on`;

const esc = (v: unknown) =>
  String(v ?? "–").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const engaged = (r: Row) => (r.reactions ?? 0) + (r.comments ?? 0) + (r.reposts ?? 0) + (r.clicks ?? 0);
const rate = (e: number, i: number | null) => (i ? (100 * e) / i : 0);

const sum = (rows: Row[], k: "impressions" | "reactions" | "comments" | "reposts" | "clicks" | "video_views") =>
  rows.reduce((n, r) => n + (r[k] ?? 0), 0);
const total = (rows: Row[]) => rows.reduce((n, r) => n + engaged(r), 0);
const pct = (x: number) => `${x.toFixed(1)}%`;
const signed = (x: number | null) => (x === null ? "–" : x > 0 ? `+${x}` : String(x));

// A cell is [shown text or html, sort value]. The first column is left aligned.
type Cell = [string, (string | number)?];
function table(heads: string[], rows: Cell[][]) {
  return `<div class="scroll"><table class="sortable"><thead><tr>${heads
    .map((h, i) => `<th class="${i ? "n" : ""}"><button type="button">${h}</button></th>`).join("")}</tr></thead><tbody>${rows
    .map((cells) => `<tr>${cells.map(([text, key], i) => `<td class="${i ? "n" : ""}" data-v="${esc(key ?? text)}">${text}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;
}

function group(rows: Row[], by: "format" | "author", label: string) {
  const keys = [...new Set(rows.map((r) => r[by]))];
  return table([label, "Posts", "Impressions", "Impressions per post", "Engagements", "Engagement rate", "Click-through rate"],
    keys.map((k) => {
      const g = rows.filter((r) => r[by] === k);
      const i = sum(g, "impressions");
      return [[esc(k), k], [String(g.length), g.length], [String(i), i], [String(Math.round(i / g.length)), i / g.length],
        [String(total(g)), total(g)], [pct(rate(total(g), i)), rate(total(g), i)],
        [pct(rate(sum(g, "clicks"), i)), rate(sum(g, "clicks"), i)]];
    }));
}

function page(all: Row[]) {
  const dates = [...new Set(all.map((r) => r.read_on))];
  const last = dates.at(-1)!;
  const prevDate = dates.at(-2);
  const latest = new Map<string, Row>();
  const before = new Map<string, Row>();
  for (const r of all) {
    const old = latest.get(r.post_id);
    if (old) before.set(r.post_id, old);
    latest.set(r.post_id, r);
  }
  const rows = [...latest.values()].sort((a, b) => rate(engaged(b), b.impressions) - rate(engaged(a), a.impressions));
  const delta = (r: Row, f: (x: Row) => number) => (before.has(r.post_id) ? f(r) - f(before.get(r.post_id)!) : null);
  const imp = sum(rows, "impressions");
  const eng = total(rows);
  const top = Math.max(0.1, ...rows.map((r) => rate(engaged(r), r.impressions)));
  const cards = [["Posts", rows.length], ["Impressions", imp.toLocaleString("en-US")], ["Engagements", eng],
    ["Engagement rate", pct(rate(eng, imp))], ["Reactions", sum(rows, "reactions")], ["Comments", sum(rows, "comments")],
    ["Reposts", sum(rows, "reposts")], ["Clicks", sum(rows, "clicks")], ["Click-through rate", pct(rate(sum(rows, "clicks"), imp))],
    ["Video views", sum(rows, "video_views")]].map(([k, v]) => `<li>${k}<b>${v}</b></li>`).join("");

  const posts = table(["Post", "Age (days)", "Engagement rate", "Impressions", "Engagements", "New impressions", "Reactions", "Comments",
    "Reposts", "Clicks", "Click-through rate", "New engagements", "Video views"],
    rows.map((r) => {
      const x = rate(engaged(r), r.impressions);
      const age = Math.round((Date.parse(last) - Date.parse(r.posted_on)) / 864e5);
      const num = (v: number | null): Cell => [esc(v), v ?? -1];
      const di = delta(r, (y) => y.impressions ?? 0);
      const de = delta(r, engaged);
      return [
        [`<a href="${esc(r.url)}">${esc(r.title)}</a><br><small>${esc(r.author)}, ${esc(r.format)}, ${esc(r.posted_on)}</small>`, r.title],
        num(age),
        [`${pct(x)}<div class="bar" style="width:${(100 * x) / top}%"></div>`, x],
        num(r.impressions), num(engaged(r)), [signed(di), di ?? -1e9], num(r.reactions), num(r.comments), num(r.reposts), num(r.clicks),
        [pct(rate(r.clicks ?? 0, r.impressions)), rate(r.clicks ?? 0, r.impressions)],
        [signed(de), de ?? -1e9], num(r.video_views),
      ];
    }));

  const history = table(["Read on", "Posts", "Impressions", "Engagements", "Engagement rate", "Video views"],
    dates.map((d) => {
      const g = all.filter((r) => r.read_on === d);
      const i = sum(g, "impressions");
      return [[esc(d), d], [String(g.length)], [String(i), i], [String(total(g)), total(g)],
        [pct(rate(total(g), i)), rate(total(g), i)], [String(sum(g, "video_views"))]];
    }));

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>GGC LinkedIn post performance</title><style>${css}</style></head><body>
<header><h1>Good Government California: LinkedIn posts</h1><p>Page admin analytics, last read ${esc(last)}.</p></header>
<main><ul class="sum">${cards}</ul>
<h2>Posts</h2><p class="muted">Engagements are reactions, comments, reposts and clicks. New figures compare with ${esc(prevDate ?? "no earlier reading")}.
Select a column name to sort. With this few impressions, a handful of clicks moves a rate a lot.</p>${posts}
<h2>By format</h2>${group(rows, "format", "Format")}
<h2>By author</h2>${group(rows, "author", "Author")}
<p class="muted">Authors and formats have only a few posts each, posted at different times, so treat differences as leads to test.</p>
<h2>Reading history</h2>${history}
<h2>Not connected yet</h2><p>Petition signatures, website visits, follower history, and creator or partner posts.</p></main>
<script>
document.querySelectorAll("table.sortable").forEach((t) => t.querySelectorAll("th button").forEach((b, i) => {
  b.onclick = () => {
    const th = b.parentElement, dir = th.getAttribute("aria-sort") === "descending" ? 1 : -1;
    t.querySelectorAll("th").forEach((x) => x.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", dir < 0 ? "descending" : "ascending");
    const v = (r) => r.cells[i].dataset.v;
    const rows = [...t.tBodies[0].rows].sort((a, c) => dir * (isNaN(v(a)) || isNaN(v(c)) ? v(a).localeCompare(v(c)) : v(a) - v(c)));
    t.tBodies[0].append(...rows);
  };
}));
</script></body></html>`;
}

export default {
  async fetch(request: Request, env: { DB: any }) {
    // Served at "/" on workers.dev and at "/ggca" on petefishman.com (route petefishman.com/ggca*).
    const path = new URL(request.url).pathname.replace(/^\/ggca(?=\/|$)/, "") || "/";
    if (path !== "/") return new Response("Not found", { status: 404 });
    const { results } = await env.DB.prepare(SQL).all();
    if (!results.length) return new Response("No readings in the database yet.", { status: 503 });
    return new Response(page(results as Row[]), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  },
};
