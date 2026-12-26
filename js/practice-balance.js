/* Reliable balancing override for the practice page (fixes missing-element terms). */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  function parse(f) {
    const o = {}; let i = 0;
    while (i < f.length) {
      const m = f.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
      if (!m) return null;
      o[m[1]] = (o[m[1]] || 0) + (+(m[2] || 1));
      i += m[0].length;
    }
    return Object.keys(o).length ? o : null;
  }
  const btn = $("balanceEquation");
  if (!btn) return;
  btn.onclick = () => {
    const out = $("balanceOutput");
    const sides = $("equationInput").value.replace(/→/g, "->").split("->");
    if (sides.length !== 2) { out.textContent = "از قالب A + B -> C استفاده کن."; return; }
    const L = sides[0].split("+").map((x) => x.trim());
    const R = sides[1].split("+").map((x) => x.trim());
    const fs = [...L, ...R].map(parse);
    if (fs.some((x) => !x)) { out.textContent = "فرمول‌ها را با نماد عنصر و عدد زیروند لاتین وارد کن."; return; }
    const els = [...new Set(fs.flatMap((o) => Object.keys(o)))];
    const c = fs.map(() => 1);
    const valid = (cs) => els.every((e) => fs.reduce((s, o, i) => s + (i < L.length ? 1 : -1) * (o[e] || 0) * (cs[i] || 1), 0) === 0);
    let ans = null;
    function search(i, max) {
      if (ans) return;
      if (i === c.length) {
        if (valid(c) && c.some((x) => x !== 1)) { const g = c.reduce(gcd); ans = c.map((x) => x / g); }
        return;
      }
      for (let n = 1; n <= max; n++) { c[i] = n; search(i + 1, max); if (ans) return; }
    }
    for (let m = 1; m <= 8 && !ans; m++) search(0, m);
    if (!ans) { out.textContent = "با ضرایب کوچک پاسخ پیدا نشد؛ ممکن است واکنش پیچیده یا فرمول نامعتبر باشد."; return; }
    const fmt = (list, off) => list.map((x, i) => (ans[i + off] === 1 ? "" : ans[i + off] + " ") + x).join(" + ");
    out.textContent = fmt(L, 0) + " → " + fmt(R, L.length);
  };
})();
