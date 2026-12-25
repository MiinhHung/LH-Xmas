// Gộp docs/*.md thành một trang docs/tong-hop.html (nhúng sẵn hình và font, gửi riêng file vẫn xem được)
// Chạy: node tools/docs.js   (cần mạng để tải font)
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
const FILES = ["README.md", "1-qua-va-phan-bo.md", "2-cau-chuc.md", "3-giai-dac-biet.md", "4-van-hanh.md"];
const NAV = ["Tóm tắt", "Quà", "Câu chúc", "Giải đặc biệt", "Vận hành"];
const img = (n) => `data:image/webp;base64,${fs.readFileSync(path.join(R, "img/art", n)).toString("base64")}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s).split(/(`[^`]+`)/).map((p) => p[0] === "`" ? `<code>${p.slice(1, -1)}</code>` : p
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => { const k = FILES.indexOf(u); if (k < 0) throw new Error("Liên kết lạ: " + u); return `<a href="#s${k}">${t}</a>`; })
  .replace(/(^|\s)(https:\/\/[^\s<]+)/g, '$1<a href="$2">$2</a>')).join("");

function md(src) {
  const L = src.split(/\r?\n/), out = []; let i = 0;
  const cells = (l) => l.trim().slice(1, -1).split("|").map((c) => c.trim());
  while (i < L.length) {
    const l = L[i]; let m;
    if (!l.trim()) i++;
    else if ((m = l.match(/^(#+) (.+)/))) { const h = m[1].length + 1; out.push(`<h${h}>${inline(m[2])}</h${h}>`); i++; }
    else if (l.startsWith("```")) { const b = []; for (i++; !L[i].startsWith("```"); i++) b.push(L[i]); i++; out.push(`<pre><code>${esc(b.join("\n"))}</code></pre>`); }
    else if (l.startsWith(">")) { const b = []; for (; i < L.length && L[i].startsWith(">"); i++) b.push(L[i].slice(1).trim()); out.push(`<blockquote><p>${inline(b.join(" "))}</p></blockquote>`); }
    else if (l.startsWith("|")) {
      const head = cells(l), num = cells(L[i + 1]).map((c) => c.endsWith(":")), cl = (k) => num[k] ? ' class="n"' : "", rows = [];
      for (i += 2; i < L.length && L[i].startsWith("|"); i++) rows.push(cells(L[i]));
      out.push(`<div class="scroll"><table><thead><tr>${head.map((c, k) => `<th scope="col"${cl(k)}>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${/^\*\*Tổng/.test(r[0]) ? ' class="sum"' : ""}>${r.map((c, k) => `<td${cl(k)}>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else if ((m = l.match(/^(- |\d+\. )/))) {
      const ol = m[1] !== "- ", re = ol ? /^\d+\. / : /^- /, b = []; let task = false;
      for (; i < L.length && re.test(L[i]); i++) { let t = L[i].replace(re, ""); if (t.startsWith("[ ] ")) { task = true; t = `<label><input type="checkbox" /> <span>${inline(t.slice(4))}</span></label>`; } else t = inline(t); b.push(`<li>${t}</li>`); }
      const g = ol ? "ol" : "ul"; out.push(`<${g}${task ? ' class="todo"' : ""}>${b.join("")}</${g}>`);
    } else { const b = []; for (; i < L.length && L[i].trim() && !/^(#|\||>|```|- |\d+\. )/.test(L[i]); i++) b.push(L[i]); out.push(`<p>${inline(b.join(" "))}</p>`); }
  }
  return out.join("\n");
}

const body = FILES.map((f, k) => { let h = md(fs.readFileSync(path.join(R, "docs", f), "utf8")); if (!k) h = h.replace(/<h2>.*?<\/h2>/, "<h2>Tóm tắt chương trình</h2>").replace("<h3>Tóm tắt</h3>\n", ""); return `<section id="s${k}">\n${h}\n</section>`; }).join("\n");
// chỉ lấy bộ chữ latin và tiếng Việt
async function loadFonts() {
  const get = async (u) => { const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" } }); if (!r.ok) throw new Error("Không tải được " + u); return r; };
  const css = await (await get("https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&family=Dancing+Script:wght@700&display=swap")).text();
  const faces = [...css.matchAll(/\/\* (latin|vietnamese) \*\/\s*(@font-face \{[^}]+\})/g)].map((m) => m[2]);
  if (faces.length !== 8) throw new Error("Thiếu font: " + faces.length);
  return (await Promise.all(faces.map(async (f) => { const u = f.match(/url\(([^)]+)\)/)[1]; return f.replace(u, "data:font/woff2;base64," + Buffer.from(await (await get(u)).arrayBuffer()).toString("base64")); }))).join("\n");
}

loadFonts().then((fonts) => {
fs.writeFileSync(path.join(R, "docs/tong-hop.html"), `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Tổng hợp Noel LightHuman 2026</title>
<style>
${fonts}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 72px; }
body { margin: 0; font: 16px/1.65 "Be Vietnam Pro", system-ui, "Segoe UI", sans-serif; color: #33251a; background: #0b1030; }
header { padding: 40px 20px 30px; text-align: center; color: #dfe5ff; }
header img { width: 130px; height: auto; }
h1 { margin: 6px 0 4px; font: 700 clamp(34px, 7vw, 56px)/1.15 "Dancing Script", cursive; color: #ffe7ae; text-shadow: 0 0 22px #ff9a3a66; }
header p { margin: 0; }
nav { position: sticky; top: 0; z-index: 2; display: flex; justify-content: safe center; gap: 4px; overflow-x: auto; padding: 8px 12px; background: #b3232e url(${img("wrap.webp")}) 0 0 / 132px 108px; border-block: 4px solid #d9a441; }
nav a { flex: none; padding: 7px 14px; border-radius: 6px; background: #fffaf0; color: #a5121f; font-weight: 600; font-size: 15px; text-decoration: none; }
nav a:hover, nav a:focus-visible { background: #ffe39a; }
main { max-width: 900px; margin: 0 auto; padding: 28px 16px 0; }
section { margin-bottom: 28px; padding: 34px 40px 36px; border-radius: 8px; background: linear-gradient(135deg, #fffaf0, #ffeec9); box-shadow: inset 0 0 0 7px #fffaf0, inset 0 0 0 8.5px #c9922f; }
h2 { margin: 0 0 14px; font: 700 40px/1.15 "Dancing Script", cursive; color: #a5121f; }
h3 { margin: 28px 0 8px; font-size: 20px; line-height: 1.35; color: #1f6a42; }
p { margin: 0 0 12px; }
a { color: #a5121f; overflow-wrap: anywhere; }
ul, ol { margin: 0 0 12px; padding-left: 1.4em; }
li { margin: 5px 0; }
li::marker { color: #a5121f; font-weight: 800; }
.scroll { overflow-x: auto; margin: 10px 0 16px; }
table { width: 100%; border-collapse: collapse; font-size: 15px; line-height: 1.5; }
th { padding: 9px 12px; background: #1f6a42; color: #fff; text-align: left; white-space: nowrap; }
td { padding: 9px 12px; border-bottom: 1px solid #c9922f55; vertical-align: top; }
.n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
tbody tr:hover { background: #ffe39a55; }
.sum td { border-top: 2px solid #c9922f; border-bottom: 0; }
code { padding: 1px 6px; border-radius: 4px; background: #33251a14; font: 14px ui-monospace, Consolas, monospace; }
pre { overflow-x: auto; margin: 10px 0 16px; padding: 14px 18px; border-radius: 6px; background: #141b4d; color: #ffe7ae; }
pre code { padding: 0; background: none; }
blockquote { margin: 16px 0; padding: 12px 18px; border: 2px dashed #b3232e; border-radius: 6px; background: #b3232e12; }
blockquote p { margin: 0; }
.todo { padding: 0; list-style: none; }
.todo label { display: flex; gap: 10px; padding: 4px 0; cursor: pointer; }
.todo input { flex: none; width: 19px; height: 19px; margin-top: 4px; accent-color: #1f6a42; }
.todo input:checked + span { text-decoration: line-through; opacity: .6; }
footer { max-width: 900px; margin: 0 auto; }
footer img { display: block; width: 100%; height: auto; }
@media (max-width: 600px) { nav { justify-content: flex-start; } section { padding: 28px 22px; } h2 { font-size: 34px; } th, td { padding: 8px; } th { white-space: normal; } }
@media print { body { background: #fff; } nav, header img, footer { display: none; } h1, header { color: #a5121f; text-shadow: none; } section { padding: 0; background: none; box-shadow: none; } tr { break-inside: avoid; } }
</style>
</head>
<body>
<header><img src="${img("bow.webp")}" alt="" /><h1>Noel LightHuman 2026</h1><p>Tổng hợp quà, câu chúc, thể lệ và cách vận hành của team Ma Cà Tưng</p></header>
<nav aria-label="Mục lục">${NAV.map((n, k) => `<a href="#s${k}">${n}</a>`).join("")}</nav>
<main>
${body}
</main>
<footer><img src="${img("bonus-foot.webp")}" alt="" /></footer>
</body>
</html>
`);
console.log("docs/tong-hop.html", fs.statSync(path.join(R, "docs/tong-hop.html")).size >> 10, "KB");
});
