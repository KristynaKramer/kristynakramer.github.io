// Per-page settings (CSV file and UI texts) are set in the page: window.TIMELINE = { csv, strings }
const CFG = window.TIMELINE, STR = CFG.strings;
const CSV_URL = CFG.csv;
// category: E = education (left), W = work (right). Dates: YYYY-MM; end may be "present".

function parseCsv(t) {
  const rows = []; let row = [], f = "", q = false;
  t = t.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c !== '"') f += c; else if (t[i + 1] === '"') { f += '"'; i++; } else q = false; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(f); f = ""; rows.push(row); row = []; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const head = rows.shift().map(h => h.trim().toLowerCase());
  return rows.filter(r => r.some(x => x.trim()))
             .map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
}

// Text is escaped; only <b>, <i>, <em>, <strong>, <br> and <a href="https://...">text</a> (or mailto:) are kept as HTML.
const linkify = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/&lt;(\/?)(b|i|em|strong)&gt;/gi, "<$1$2>").replace(/&lt;br\s*\/?&gt;/gi, "<br>")
  .replace(/&lt;a href=(["'])((?:https?:\/\/|mailto:)[^"'\s<>]+)\1&gt;(.*?)&lt;\/a&gt;/gi,
           '<a href="$2" target="_blank" rel="noopener">$3</a>');

// A blank line in a CSV cell starts a new paragraph; single line breaks (e.g. from PDF copy-paste) are joined.
const paragraphs = t => t.split(/\n\s*\n/).map(p =>
  "<p>" + linkify(p.replace(/-\s*\n/g, "").replace(/\s*\n\s*/g, " ").trim()) + "</p>").join("");

const okDate = d => /^\d{4}-(0[1-9]|1[0-2])$/.test(d);

fetch(CSV_URL)
  .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
  .then(text => build(parseCsv(text).map(r => ({
    cat: r.category, title: r.title, short: r["short description"], color: r.color, start: r.start, end: r.end,
    long: r.longdescription
  })).filter(e => {
    const ok = okDate(e.start) && (e.end === "present" || okDate(e.end)) && (e.cat === "E" || e.cat === "W");
    if (!ok) console.warn("Timeline: skipped invalid row", e);
    return ok;
  })))
  .catch(err => {
    document.getElementById("tcv").textContent = STR.error.replace("{msg}", err.message);
  });

function build(E) {
  const wrap = document.getElementById("tcv-wrap"), root = document.getElementById("tcv");
  const LH = parseFloat(getComputedStyle(root).fontSize) * 1.2, PAD = 6;   // line height of .item, its vertical padding
  const MO = LH + PAD + 2;                                                  // px per month: one month fits one title line
  const YEAR_H = MO * 12;

  const now = new Date(), nowM = now.getFullYear() * 12 + now.getMonth() + now.getDate() / 31;
  const mi = s => { const [y, m] = s.split("-").map(Number); return y * 12 + m - 1; };
  E.forEach(e => { e.s = mi(e.start); e.f = e.end === "present" ? nowM : mi(e.end) + 1; });

  const topM = Math.max(...E.map(e => e.f)), botM = Math.min(...E.map(e => e.s));   // newest at the top
  const pos = m => (topM - m) * MO;

  root.innerHTML = '<div class="heads"><h2>' + STR.education + '</h2><h2>' + STR.work + '</h2></div><div class="track"></div>';
  const track = root.querySelector(".track");
  track.style.height = (topM - botM) * MO + "px";
  let html = '<div class="axis"></div>';
  for (let y = Math.floor(botM / 12) + 1; y * 12 < topM; y++)
    html += `<div class="tick" style="top:${pos(y * 12)}px"></div><div class="year" style="top:${pos(y * 12)}px">${y}</div>`;
  if (E.some(e => e.end === "present"))
    html += '<div class="tick" style="top:0"></div><div class="year present" style="top:0">' + STR.present + '</div>';
  track.insertAdjacentHTML("beforeend", html);

  ["E", "W"].forEach(c => {            // overlapping entries go side by side
    const ends = [];
    E.filter(e => e.cat === c).sort((a, b) => a.s - b.s).forEach(e => {
      let l = ends.findIndex(x => x <= e.s);
      if (l < 0) { l = ends.length; ends.push(0); }
      ends[l] = e.f; e.lane = l;
    });
  });

  let open = null;
  const closeDetail = () => { if (open) { open.remove(); open = null; } };
  const fd = s => s === "present" ? STR.present : s.slice(5) + "/" + s.slice(0, 4);
  const when = e => e.start === e.end ? fd(e.start) : fd(e.start) + " \u2013 " + fd(e.end);

  E.forEach(e => {
    const h = (e.f - e.s) * MO - 2, full = h >= 3 * LH + PAD;   // three lines if they fit, otherwise the title only
    const el = document.createElement("div");
    el.className = "item";
    el.style.cssText = `background:var(--${e.color}); top:${pos(e.f)}px; height:${h}px; width:var(--w); ` +
      `${e.cat === "E" ? "right" : "left"}:calc(50% + var(--gap) + (var(--w) + 4px) * ${e.lane})`;
    (full ? [["b", when(e)], ["b", e.title], ["span", e.short]] : [["b", e.title]]).forEach(([tag, txt]) => {
      const n = document.createElement(tag); n.textContent = txt; el.appendChild(n);
    });
    if (e.long) {
      el.classList.add("click"); el.tabIndex = 0; el.setAttribute("role", "button");
      el.addEventListener("click", ev => { ev.stopPropagation(); showDetail(e, el); });
      el.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); showDetail(e, el); } });
    }
    track.appendChild(el);
  });

  function showDetail(e, anchor) {
    closeDetail();
    const d = document.createElement("div");
    d.className = "detail"; d.style.borderColor = `var(--${e.color})`;
    d.innerHTML = '<button class="x" aria-label="' + STR.close + '">&times;</button><h3></h3><h3 class="short"></h3><div class="when"></div>' + paragraphs(e.long);
    d.querySelector("h3").textContent = e.title;
    d.querySelector("h3.short").textContent = e.short;
    d.querySelector(".when").textContent = when(e);
    d.querySelector(".x").onclick = closeDetail;
    d.addEventListener("click", ev => ev.stopPropagation());
    track.appendChild(d); open = d;
    d.style.top = Math.max(0, Math.min(anchor.offsetTop, track.offsetHeight - d.offsetHeight)) + "px";
  }
  document.addEventListener("click", closeDetail);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") closeDetail(); });

  wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;   // narrow screens start centered on the axis
}
