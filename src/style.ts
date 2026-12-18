export const css = `
:root{--ink:#1e2147;--bg:#fff;--panel:#f3f4f8;--line:#d9dbe6;--muted:#53587a;--accent:#a8530f;--sample:#fdf0e3;color-scheme:light}
*{box-sizing:border-box}
body{margin:0;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--ink);background:var(--bg);font-variant-numeric:tabular-nums}
::selection{background:#f4c89c}
header{background:var(--ink);color:#fff;padding:20px max(16px,calc((100% - 1120px)/2))}
h1{font-size:1.75rem;line-height:1.2;margin:0}header p{margin:4px 0 0;color:#cdd0e6}
.notice{background:var(--sample);padding:10px max(16px,calc((100% - 1120px)/2));border-bottom:1px solid #efd3b6}
main{max-width:1152px;margin:0 auto;padding:16px}
nav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:12px}
button{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:6px 14px;cursor:pointer}
button:hover{background:var(--panel)}
button[aria-selected=true]{background:var(--ink);border-color:var(--ink);color:#fff}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
label{margin-left:auto;display:flex;gap:6px;align-items:center}input{accent-color:var(--accent)}
h2{font-size:1.25rem;margin:32px 0 8px}p{max-width:70ch}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:.82rem;color:var(--muted);font-weight:600;background:var(--panel)}
th button{border:0;background:none;padding:0;color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.n{text-align:right}
.s{background:var(--sample)}
body.real .s{color:transparent;user-select:none}
body.real .s::after{content:"–";color:var(--muted)}
body.real .s *{display:none}
.bar{height:6px;background:var(--accent);border-radius:3px;margin-top:4px;margin-left:auto}
.sum{display:flex;flex-wrap:wrap;gap:8px 40px;margin:20px 0 0;padding:0;list-style:none}
.sum b{display:block;font-size:1.5rem}.sum span{padding:0 4px}
.muted{color:var(--muted)}

a{color:var(--ink)}small{color:var(--muted)}.bar{max-width:120px}
main{max-width:1240px}th button{font-size:.82rem;text-align:inherit}td:first-child{min-width:220px}
`;
