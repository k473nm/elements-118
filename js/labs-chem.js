(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const fa = (n, d = 2) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return "—";
    return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: d }).format(num);
  };
  const sci = (n) => {
    if (!Number.isFinite(n)) return "—";
    const s = n.toExponential(3).replace("e+", "×10^").replace("e-", "×10^-");
    return s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  };
  const parseNum = (v) => {
    const s = String(v).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g, ".").trim();
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : NaN;
  };
  const esc = (s) => String(s).replace(/[&<>\"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;" }[c]));
  const root = $("advRoot");
  if (!root) return;
  const page = document.body.dataset.advlab;

  /* ---------- atomic masses ---------- */
  const massMap = {};
  (window.ELEMENTS || []).forEach((e) => {
    const m = parseFloat(String(e.mass).replace(/[[\]]/g, ""));
    if (Number.isFinite(m)) massMap[e.symbol] = m;
  });

  function parseFormula(str) {
    let s = String(str || "").trim();
    if (!s) return null;
    let i = 0;
    function group() {
      const counts = {};
      while (i < s.length) {
        const ch = s[i];
        if (ch === "(" || ch === "[") {
          i++;
          const inner = group();
          if (!inner) return null;
          if (s[i] !== ")" && s[i] !== "]") return null;
          i++;
          let n = "";
          while (/\d/.test(s[i] || "")) n += s[i++];
          const mult = n ? +n : 1;
          for (const k in inner) counts[k] = (counts[k] || 0) + inner[k] * mult;
        } else if (ch === ")" || ch === "]") {
          return counts;
        } else if (/[A-Z]/.test(ch)) {
          let sym = ch; i++;
          while (/[a-z]/.test(s[i] || "")) sym += s[i++];
          let n = "";
          while (/\d/.test(s[i] || "")) n += s[i++];
          counts[sym] = (counts[sym] || 0) + (n ? +n : 1);
        } else if (/\s/.test(ch)) {
          i++;
        } else return null;
      }
      return counts;
    }
    const counts = group();
    if (!counts || !Object.keys(counts).length) return null;
    let mass = 0; const unknown = [];
    for (const k in counts) {
      if (massMap[k] === undefined) unknown.push(k);
      else mass += massMap[k] * counts[k];
    }
    return { counts, mass, unknown };
  }

  /* ---------- canvas helper ---------- */
  const redrawFns = [];
  window.addEventListener("resize", () => redrawFns.forEach((f) => { try { f(); } catch {} }));
  function chart(cv, draw, height = 270) {
    if (!cv) return;
    const w = Math.max(280, cv.clientWidth || 600);
    cv.width = w * devicePixelRatio;
    cv.height = height * devicePixelRatio;
    cv.style.height = height + "px";
    const ctx = cv.getContext("2d");
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, w, height);
    draw(ctx, w, height);
  }
  const light = () => document.documentElement.dataset.theme === "light";
  const ink = () => (light() ? "#12303f" : "#dff6ff");
  const grid = () => (light() ? "#cfe0e8" : "#1d3850");

  /* =========================================================
     1) REACTIONS & STOICHIOMETRY
  ========================================================= */
  function initReactions() {
    const RXNS = [
      { name: "۲H₂ + O₂ → ۲H₂O", left: [["H2", 2], ["O2", 1]], right: [["H2O", 2]], def: [4, 32] },
      { name: "CH₄ + ۲O₂ → CO₂ + ۲H₂O", left: [["CH4", 1], ["O2", 2]], right: [["CO2", 1], ["H2O", 2]], def: [16, 64] },
      { name: "N₂ + ۳H₂ → ۲NH₃", left: [["N2", 1], ["H2", 3]], right: [["NH3", 2]], def: [28, 6] },
      { name: "۴Fe + ۳O₂ → ۲Fe₂O₃", left: [["Fe", 4], ["O2", 3]], right: [["Fe2O3", 2]], def: [56, 24] },
      { name: "HCl + NaOH → NaCl + H₂O", left: [["HCl", 1], ["NaOH", 1]], right: [["NaCl", 1], ["H2O", 1]], def: [8, 8] },
      { name: "۲Na + Cl₂ → ۲NaCl", left: [["Na", 2], ["Cl2", 1]], right: [["NaCl", 2]], def: [23, 35.5] }
    ];
    root.innerHTML = `
      <section class="adv-card"><span class="adv-sub">01 / MOLE &amp; MASS</span><h2>محاسبه‌گر مول و جرم</h2>
        <div class="adv-grid">
          <label>فرمول شیمیایی (لاتین، پرانتز مجاز)<input id="rxFormula" type="text" dir="ltr" value="H2O" autocomplete="off"></label>
          <label>جرم نمونه (g)<input id="rxMass" type="number" value="18" min="0" step="any"></label>
        </div>
        <button class="adv-btn" id="rxCalcMoles" type="button">محاسبه</button>
        <div class="adv-out" id="rxMolesOut" aria-live="polite"></div>
      </section>
      <section class="adv-card"><span class="adv-sub">02 / DILUTION &amp; MOLARITY</span><h2>رقت و غلظت مولی</h2>
        <div class="adv-grid">
          <label>غلظت اولیه C₁ (M)<input id="rxC1" type="number" value="2" step="any"></label>
          <label>حجم اولیه V₁ (mL)<input id="rxV1" type="number" value="50" step="any"></label>
          <label>غلظت نهایی C₂ (M)<input id="rxC2" type="number" value="0.5" step="any"></label>
        </div>
        <button class="adv-btn" id="rxCalcDil" type="button">محاسبهٔ حجم نهایی</button>
        <div class="adv-out" id="rxDilOut" aria-live="polite"></div>
        <div class="adv-grid" style="margin-top:14px">
          <label>مقدار ماده n (mol)<input id="rxN" type="number" value="0.1" step="any"></label>
          <label>حجم محلول V (L)<input id="rxV" type="number" value="0.5" step="any"></label>
        </div>
        <button class="adv-btn" id="rxCalcMolar" type="button">محاسبهٔ غلظت مولی</button>
        <div class="adv-out" id="rxMolarOut" aria-live="polite"></div>
      </section>
      <section class="adv-card"><span class="adv-sub">03 / REACTION SIMULATOR</span><h2>شبیه‌ساز واکنش و واکنش‌دهندهٔ محدودکننده</h2>
        <label>واکنش را انتخاب کن<select id="rxRxn"></select></label>
        <div class="adv-grid" id="rxReactants"></div>
        <button class="adv-btn" id="rxCalcRxn" type="button">محاسبهٔ واکنش</button>
        <div class="adv-out" id="rxRxnOut" aria-live="polite"></div>
        <p class="adv-note">فرمول‌ها با نماد لاتین وارد می‌شوند (مثل H2O، CO2 و Fe2O3). معادله‌ها موازنه‌شده‌اند.</p>
      </section>`;

    $("rxCalcMoles").addEventListener("click", () => {
      const f = parseFormula($("rxFormula").value);
      const m = parseNum($("rxMass").value);
      const out = $("rxMolesOut");
      if (!f || f.unknown.length || !(m >= 0)) { out.innerHTML = `<span class="warn">فرمول یا جرم معتبر وارد کن. نماد ناشناخته: ${f && f.unknown.length ? esc(f.unknown.join("، ")) : "—"}</span>`; return; }
      const n = m / f.mass;
      out.innerHTML = `جرم مولی ${esc($("rxFormula").value)} = <b>${fa(f.mass, 3)} g/mol</b><br>
        تعداد مول: n = m ÷ M = ${fa(m, 3)} ÷ ${fa(f.mass, 3)} = <b>${fa(n, 4)} mol</b><br>
        تعداد ذرات تقریبی: <b>${sci(n * 6.02214076e23)}</b> ذره<br>
        ترکیب: ${Object.entries(f.counts).map(([k, v]) => `${k}×${fa(v, 0)}`).join("، ")}`;
    });
    $("rxCalcDil").addEventListener("click", () => {
      const c1 = parseNum($("rxC1").value), v1 = parseNum($("rxV1").value), c2 = parseNum($("rxC2").value);
      const out = $("rxDilOut");
      if (!(c1 > 0 && v1 > 0 && c2 > 0)) { out.innerHTML = `<span class="warn">C₁، V₁ و C₂ باید مثبت باشند.</span>`; return; }
      const v2 = (c1 * v1) / c2;
      out.innerHTML = `C₁V₁ = C₂V₂ ⇒ V₂ = (C₁V₁) ÷ C₂ = (${fa(c1, 3)} × ${fa(v1, 2)}) ÷ ${fa(c2, 3)} = <b>${fa(v2, 2)} mL</b><br>
        حجم آبی که باید اضافه شود (تقریبی): <b>${fa(Math.max(0, v2 - v1), 2)} mL</b>`;
    });
    $("rxCalcMolar").addEventListener("click", () => {
      const n = parseNum($("rxN").value), v = parseNum($("rxV").value);
      const out = $("rxMolarOut");
      if (!(n >= 0 && v > 0)) { out.innerHTML = `<span class="warn">مقدار ماده و حجم باید معتبر باشند.</span>`; return; }
      out.innerHTML = `غلظت مولی: M = n ÷ V = ${fa(n, 3)} ÷ ${fa(v, 3)} = <b>${fa(n / v, 4)} mol/L</b>`;
    });

    const sel = $("rxRxn");
    sel.innerHTML = RXNS.map((r, i) => `<option value="${i}">${r.name}</option>`).join("");
    function renderReactants() {
      const r = RXNS[+sel.value];
      $("rxReactants").innerHTML = r.left.map(([f], i) => `<label>جرم ${esc(f)} (g)<input id="rxRm${i}" type="number" min="0" step="any" value="${r.def[i] ?? 10}"></label>`).join("");
    }
    sel.addEventListener("change", () => { renderReactants(); $("rxRxnOut").innerHTML = ""; });
    renderReactants();
    $("rxCalcRxn").addEventListener("click", () => {
      const r = RXNS[+sel.value];
      const out = $("rxRxnOut");
      const inp = r.left.map(([f, c], i) => {
        const m = parseNum($("rxRm" + i).value);
        const fm = parseFormula(f);
        return { f, c, m, fm, n: fm ? m / fm.mass : NaN };
      });
      if (inp.some((x) => !(x.m >= 0) || !x.fm)) { out.innerHTML = `<span class="warn">جرم‌ها را معتبر وارد کن.</span>`; return; }
      inp.forEach((x) => { x.ratio = x.n / x.c; });
      const lim = inp.reduce((a, b) => (b.ratio < a.ratio ? b : a));
      const lines = inp.map((x) => {
        const used = lim.ratio * x.c;
        const left = x.n - used;
        return `• ${esc(x.f)}: n = ${fa(x.n, 3)} mol · نسبت n÷ضریب = ${fa(x.ratio, 3)}${x === lim ? " ← <b>محدودکننده</b>" : ""} · مصرف ${fa(used, 3)} mol · باقی‌مانده ${fa(Math.max(0, left) * x.fm.mass, 3)} g`;
      }).join("<br>");
      const products = r.right.map(([f, c]) => {
        const fm = parseFormula(f);
        const n = lim.ratio * c;
        return `${esc(f)}: ${fa(n, 3)} mol ≈ <b>${fm ? fa(n * fm.mass, 3) : "—"} g</b>`;
      }).join(" · ");
      out.innerHTML = `${lines}<br><br>واکنش‌دهندهٔ محدودکننده: <b>${esc(lim.f)}</b><br>فرآورده‌ها (بازده نظری): ${products}`;
    });
  }

  /* =========================================================
     2) TITRATION
  ========================================================= */
  function initTitration() {
    root.innerHTML = `
      <section class="adv-card"><span class="adv-sub">ACID–BASE TITRATION</span><h2>تیتراسیون اسید-باز</h2>
        <div class="adv-grid">
          <label>نوع اسید<select id="tiAcid"><option value="strong">HCl — اسید قوی</option><option value="weak">CH₃COOH — اسید ضعیف (Ka=1.75×10⁻⁵)</option></select></label>
          <label>غلظت اسید Ca (M)<input id="tiCa" type="number" value="0.1" min="0.001" step="any"></label>
          <label>حجم اسید Va (mL)<input id="tiVa" type="number" value="25" min="1" step="any"></label>
          <label>غلظت باز Cb (M)<input id="tiCb" type="number" value="0.1" min="0.001" step="any"></label>
          <label>شناساگر<select id="tiInd"><option value="phph">فنول‌فتالئین</option><option value="mo">متیل اورانژ</option></select></label>
        </div>
        <div class="adv-grid">
          <label>حجم باز افزوده Vb (mL): <output id="tiVbOut">۰</output><input id="tiVb" type="range" min="0" max="60" value="0" step="0.1"></label>
        </div>
        <div class="adv-titration-wrap">
          <div class="adv-out" id="tiOut" aria-live="polite"></div>
          <div><canvas id="tiChart" class="adv-canvas" aria-label="منحنی pH بر حسب حجم باز"></canvas>
            <div class="adv-legend"><span><i style="background:#37d9ef"></i>منحنی pH</span><span><i style="background:#ffd166"></i>نقطهٔ هم‌ارزی</span><span><i style="background:#ff6c83"></i>وضعیت فعلی</span></div>
          </div>
        </div>
        <p class="adv-note">مدل سادهٔ آموزشی برای اسید قوی و استیک اسید؛ اثر رقیق‌شدن و فعالیت یونی در نظر گرفته نشده است.</p>
      </section>`;

    const KA = 1.75e-5;
    function phAt(Vb, p) {
      const Va = p.Va, Ca = p.Ca, Cb = p.Cb;
      const nA = Ca * Va, nB = Cb * Vb, V = Va + Vb; // mmol, mL => mol/L
      if (p.acid === "strong") {
        if (nA > nB + 1e-12) return -Math.log10((nA - nB) / V);
        if (nB > nA + 1e-12) return 14 + Math.log10((nB - nA) / V);
        return 7;
      }
      const pKa = -Math.log10(KA);
      if (nB < nA) {
        if (nB <= 1e-12) return 0.5 * (pKa - Math.log10(Ca));
        return pKa + Math.log10(nB / (nA - nB));
      }
      if (Math.abs(nB - nA) <= 1e-9) {
        const Cs = nA / V;
        return 7 + 0.5 * (pKa + Math.log10(Cs));
      }
      return 14 + Math.log10((nB - nA) / V);
    }
    function params() {
      return {
        acid: $("tiAcid").value,
        Ca: parseNum($("tiCa").value),
        Va: parseNum($("tiVa").value),
        Cb: parseNum($("tiCb").value),
        ind: $("tiInd").value
      };
    }
    function indicatorInfo(ind, ph) {
      if (ind === "phph") {
        if (ph < 8.2) return { text: "بی‌رنگ", color: "transparent" };
        if (ph <= 10) return { text: "صورتی", color: "#ff7fb0" };
        return { text: "ارغوانی", color: "#e044a0" };
      }
      if (ph < 3.1) return { text: "قرمز", color: "#e04040" };
      if (ph <= 4.4) return { text: "نارنجی", color: "#f08a2a" };
      return { text: "زرد", color: "#f2d94e" };
    }
    let dirty = false;
    function update() {
      const p = params();
      if (!(p.Ca > 0 && p.Va > 0 && p.Cb > 0)) return;
      const veq = (p.Ca * p.Va) / p.Cb;
      const vb = parseNum($("tiVb").value) || 0;
      $("tiVbOut").textContent = fa(vb, 1);
      const ph = Math.min(14, Math.max(0, phAt(vb, p)));
      const ind = indicatorInfo(p.ind, ph);
      const state = vb < veq - 1e-6 ? "پیش از هم‌ارزی" : vb > veq + 1e-6 ? "پس از هم‌ارزی" : "در نقطهٔ هم‌ارزی";
      $("tiOut").innerHTML = `pH محلول: <b>${fa(ph, 2)}</b><br>
        حجم هم‌ارزی (Veq): <b>${fa(veq, 2)} mL</b> باز<br>
        مرحله: ${state}<br>
        شناساگر (${p.ind === "phph" ? "فنول‌فتالئین" : "متیل اورانژ"}): <b>${ind.text}</b><span class="adv-indicator" style="background:${ind.color}"></span>`;
      const maxV = Math.max(10, veq * 2.2);
      const slider = $("tiVb");
      if (Math.abs((parseNum(slider.max) || 0) - maxV) > 0.01) { slider.max = String(Math.ceil(maxV)); if (vb > maxV) slider.value = String(Math.round(maxV)); }
      const draw = () => chart($("tiChart"), (ctx, w, h) => {
        const padL = 40, padR = 14, padT = 14, padB = 28;
        const x = (v) => padL + (v / maxV) * (w - padL - padR);
        const y = (phv) => padT + ((14 - phv) / 14) * (h - padT - padB);
        ctx.strokeStyle = grid(); ctx.lineWidth = 1;
        for (let g = 0; g <= 14; g += 2) { ctx.beginPath(); ctx.moveTo(padL, y(g)); ctx.lineTo(w - padR, y(g)); ctx.stroke(); }
        ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "right";
        for (let g = 0; g <= 14; g += 2) ctx.fillText(fa(g, 0), padL - 5, y(g) + 3);
        ctx.textAlign = "center";
        for (let t = 0; t <= maxV; t += Math.max(1, Math.round(maxV / 5))) ctx.fillText(fa(t, 0), x(t), h - 9);
        ctx.fillText("حجم باز (mL)", w / 2, h - 1);
        // equivalence marker
        ctx.strokeStyle = "#ffd166"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x(veq), padT); ctx.lineTo(x(veq), h - padB); ctx.stroke(); ctx.setLineDash([]);
        // curve
        ctx.strokeStyle = "#37d9ef"; ctx.lineWidth = 2.4; ctx.beginPath();
        const N = 220;
        for (let i = 0; i <= N; i++) { const v = (i / N) * maxV; const phv = Math.min(14, Math.max(0, phAt(v, p))); if (i === 0) ctx.moveTo(x(v), y(phv)); else ctx.lineTo(x(v), y(phv)); }
        ctx.stroke();
        // current
        ctx.fillStyle = "#ff6c83"; ctx.beginPath(); ctx.arc(x(vb), y(ph), 5, 0, Math.PI * 2); ctx.fill();
      });
      draw();
      if (!dirty) { redrawFns.push(() => { dirty = false; }); }
    }
    redrawFns.push(update);
    ["tiAcid", "tiCa", "tiVa", "tiCb", "tiInd"].forEach((id) => $(id).addEventListener("input", update));
    $("tiVb").addEventListener("input", update);
    update();
  }

  /* =========================================================
     3) GASES
  ========================================================= */
  function initGases() {
    const R = 8.314;
    const LAWS = {
      boyle: { name: "بویل", formula: "P₁V₁ = P₂V₂ (دما ثابت)", fields: [["P1", "فشار اولیه P₁ (kPa)", 100], ["V1", "حجم اولیه V₁ (L)", 2], ["P2", "فشار نهایی P₂ (kPa)", 200]] },
      charles: { name: "شارل", formula: "V₁ / T₁ = V₂ / T₂ (فشار ثابت)", fields: [["V1", "حجم اولیه V₁ (L)", 2], ["T1", "دمای اولیه (°C)", 27], ["T2", "دمای نهایی (°C)", 127]] },
      gay: { name: "گی-لوساک", formula: "P₁ / T₁ = P₂ / T₂ (حجم ثابت)", fields: [["P1", "فشار اولیه P₁ (kPa)", 100], ["T1", "دمای اولیه (°C)", 27], ["T2", "دمای نهایی (°C)", 127]] },
      ideal: { name: "گاز ایده‌آل", formula: "PV = nRT", fields: [["P", "فشار P (kPa)", 101.3], ["V", "حجم V (L)", 22.4], ["T", "دما (°C)", 0]] }
    };
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">GAS LAWS</span><h2>قوانین گازها</h2>
      <div class="adv-tabs" id="gasTabs">${Object.entries(LAWS).map(([k, v], i) => `<button type="button" data-law="${k}" class="${i === 0 ? "active" : ""}">${v.name}</button>`).join("")}</div>
      <p class="adv-note" id="gasFormula"></p>
      <div class="adv-grid" id="gasFields"></div>
      <button class="adv-btn" id="gasCalc" type="button">محاسبه</button>
      <div class="adv-out" id="gasOut" aria-live="polite"></div>
      <p class="adv-note">دمای مطلق همیشه بر حسب کلوین است: K = °C + ۲۷۳٫۱۵. R = ۸٫۳۱۴ J·mol⁻¹·K⁻¹.</p>
    </section>`;
    let law = "boyle";
    function render() {
      const cfg = LAWS[law];
      $("gasFormula").innerHTML = `قانون ${cfg.name}: <b>${cfg.formula}</b>`;
      $("gasFields").innerHTML = cfg.fields.map(([id, label, val]) => `<label>${label}<input id="gas_${id}" type="number" step="any" value="${val}"></label>`).join("");
      $("gasOut").innerHTML = "";
      $("gasTabs").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.law === law));
    }
    $("gasTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { law = b.dataset.law; render(); }));
    $("gasCalc").addEventListener("click", () => {
      const g = (id) => parseNum($("gas_" + id).value);
      const out = $("gasOut");
      let html = "";
      if (law === "boyle") {
        const P1 = g("P1"), V1 = g("V1"), P2 = g("P2");
        if (!(P1 > 0 && V1 > 0 && P2 > 0)) return out.innerHTML = `<span class="warn">فشارها و حجم باید مثبت باشند.</span>`;
        html = `V₂ = P₁V₁ ÷ P₂ = (${fa(P1, 2)} × ${fa(V1, 2)}) ÷ ${fa(P2, 2)} = <b>${fa((P1 * V1) / P2, 3)} L</b><br>رابطهٔ معکوس: با دو برابر شدن فشار، حجم نصف می‌شود.`;
      } else if (law === "charles") {
        const V1 = g("V1"), T1 = g("T1") + 273.15, T2 = g("T2") + 273.15;
        if (!(V1 > 0 && T1 > 0 && T2 > 0)) return out.innerHTML = `<span class="warn">حجم و دما (بالاتر از صفر مطلق) وارد کن.</span>`;
        html = `T₁ = ${fa(T1, 2)} K ، T₂ = ${fa(T2, 2)} K<br>V₂ = V₁ × T₂ ÷ T₁ = <b>${fa((V1 * T2) / T1, 3)} L</b>`;
      } else if (law === "gay") {
        const P1 = g("P1"), T1 = g("T1") + 273.15, T2 = g("T2") + 273.15;
        if (!(P1 > 0 && T1 > 0 && T2 > 0)) return out.innerHTML = `<span class="warn">فشار و دما (بالاتر از صفر مطلق) وارد کن.</span>`;
        html = `T₁ = ${fa(T1, 2)} K ، T₂ = ${fa(T2, 2)} K<br>P₂ = P₁ × T₂ ÷ T₁ = <b>${fa((P1 * T2) / T1, 3)} kPa</b>`;
      } else {
        const P = g("P"), V = g("V"), T = g("T") + 273.15;
        if (!(P > 0 && V > 0 && T > 0)) return out.innerHTML = `<span class="warn">فشار، حجم و دما (بالاتر از صفر مطلق) وارد کن.</span>`;
        const n = (P * 1000 * (V / 1000)) / (R * T); // kPa·L = J, V/1000? P(kPa)*V(L) = J directly
        const nCorr = (P * V) / (R * T);
        html = `T = ${fa(T, 2)} K<br>n = PV ÷ RT = (${fa(P, 2)} × ${fa(V, 2)}) ÷ (${fa(R, 3)} × ${fa(T, 2)}) = <b>${fa(nCorr, 4)} mol</b><br>تعداد ذرات ≈ <b>${sci(nCorr * 6.02214076e23)}</b>`;
      }
      out.innerHTML = html;
    });
    render();
  }

  /* =========================================================
     4) ELECTROCHEMISTRY
  ========================================================= */
  function initElectrochem() {
    const RED = [
      ["F₂ + 2e⁻ → 2F⁻", 2.87], ["Au³⁺ + 3e⁻ → Au", 1.50], ["Cl₂ + 2e⁻ → 2Cl⁻", 1.36],
      ["O₂ + 4H⁺ + 4e⁻ → 2H₂O", 1.23], ["Ag⁺ + e⁻ → Ag", 0.80], ["Fe³⁺ + e⁻ → Fe²⁺", 0.77],
      ["Cu²⁺ + 2e⁻ → Cu", 0.34], ["2H⁺ + 2e⁻ → H₂", 0.00], ["Pb²⁺ + 2e⁻ → Pb", -0.13],
      ["Sn²⁺ + 2e⁻ → Sn", -0.14], ["Ni²⁺ + 2e⁻ → Ni", -0.25], ["Fe²⁺ + 2e⁻ → Fe", -0.44],
      ["Zn²⁺ + 2e⁻ → Zn", -0.76], ["Al³⁺ + 3e⁻ → Al", -1.66], ["Mg²⁺ + 2e⁻ → Mg", -2.37],
      ["Na⁺ + e⁻ → Na", -2.71], ["Ca²⁺ + 2e⁻ → Ca", -2.87], ["K⁺ + e⁻ → K", -2.93], ["Li⁺ + e⁻ → Li", -3.04]
    ];
    const ox = (eq) => eq.replace("→", "←");
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">GALVANIC CELL</span><h2>سلول گالوانی و پتانسیل استاندارد</h2>
      <div class="adv-grid">
        <label>نیم‌واکنش اول<select id="ecA"></select></label>
        <label>نیم‌واکنش دوم<select id="ecB"></select></label>
      </div>
      <div class="adv-out" id="ecOut" aria-live="polite"></div>
      <h3>جدول پتانسیل کاهش استاندارد (۲۵°C)</h3>
      <div class="adv-table-wrap"><table class="adv-table"><thead><tr><th>نیم‌واکنش کاهش</th><th>E° (V)</th></tr></thead><tbody>
        ${RED.map(([eq, v]) => `<tr><td dir="ltr" style="text-align:right">${eq}</td><td>${fa(v, 2)}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="adv-note">الکترود با E° کمتر اکسایش می‌یابد (آند) و الکترود با E° بیشتر کاهش می‌یابد (کاتد).</p>
    </section>`;
    const opts = RED.map(([eq, v], i) => `<option value="${i}">${eq} (E°=${fa(v, 2)} V)</option>`).join("");
    $("ecA").innerHTML = opts; $("ecB").innerHTML = opts;
    $("ecA").value = "12"; $("ecB").value = "6"; // Zn and Cu
    function update() {
      const a = RED[+$("ecA").value], b = RED[+$("ecB").value];
      const [eqA, vA] = a, [eqB, vB] = b;
      const out = $("ecOut");
      if (a === b) {
        out.innerHTML = `دو نیم‌واکنش یکسان‌اند؛ اختلاف پتانسیل صفر است و سلول معنی‌دار نیست.`;
        return;
      }
      const cath = vA > vB ? a : b;
      const anod = vA > vB ? b : a;
      const E = cath[1] - anod[1];
      out.innerHTML = `
        <div class="adv-row">
          <span class="adv-chip">آند (اکسایش): <b dir="ltr">${ox(anod[0])}</b></span>
          <span class="adv-chip">کاتد (کاهش): <b dir="ltr">${cath[0]}</b></span>
        </div>
        <br>E°cell = E°کاتد − E°آند = ${fa(cath[1], 2)} − (${fa(anod[1], 2)}) = <b>${fa(E, 2)} V</b>
        <span class="adv-pill ${E > 0 ? "ok" : "no"}">${E > 0 ? "خودبه‌خودی" : E < 0 ? "غیرخودبه‌خودی" : "تعادل"}</span><br>
        نماد سلول: <bdi dir="ltr">${anod[0].split(" → ")[0]} | ${cath[0].split(" → ")[0]}</bdi>
        <br>الکترون‌ها از آند به سمت کاتد در مدار بیرونی جریان می‌یابند.`;
    }
    $("ecA").addEventListener("change", update);
    $("ecB").addEventListener("change", update);
    update();
  }

  /* =========================================================
     5) THERMODYNAMICS
  ========================================================= */
  function initThermo() {
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">GIBBS ENERGY</span><h2>ترمودینامیک شیمیایی: ΔG</h2>
      <div class="adv-grid">
        <label>ΔH واکنش (kJ/mol)<input id="thH" type="number" step="any" value="-285.8"></label>
        <label>ΔS واکنش (J/mol·K)<input id="thS" type="number" step="any" value="-77.1"></label>
        <label>دما (°C)<input id="thT" type="number" step="any" value="25"></label>
      </div>
      <button class="adv-btn" id="thCalc" type="button">محاسبهٔ ΔG</button>
      <div class="adv-out" id="thOut" aria-live="polite"></div>
      <h3>راهنمای علامت‌ها</h3>
      <div class="adv-card-grid">
        <div class="adv-mini"><b>ΔG &lt; 0</b><p>واکنش در جهت جلو خودبه‌خودی است.</p></div>
        <div class="adv-mini"><b>ΔG = 0</b><p>سیستم در تعادل ترمودینامیکی است.</p></div>
        <div class="adv-mini"><b>ΔG &gt; 0</b><p>واکنش خودبه‌خودی نیست؛ ممکن است در جهت برگشت پیش برود.</p></div>
      </div>
      <p class="adv-note">ΔG = ΔH − T·ΔS. دما باید بر حسب کلوین باشد و ΔS به kJ تبدیل شود (÷ ۱۰۰۰).</p>
    </section>`;
    $("thCalc").addEventListener("click", () => {
      const dH = parseNum($("thH").value), dS = parseNum($("thS").value), T = parseNum($("thT").value) + 273.15;
      const out = $("thOut");
      if (!Number.isFinite(dH) || !Number.isFinite(dS) || !(T > 0)) { out.innerHTML = `<span class="warn">مقادیر معتبر وارد کن.</span>`; return; }
      const dG = dH - (T * dS) / 1000;
      const tZero = dS !== 0 ? (dH / dS) * 1000 : null;
      out.innerHTML = `T = ${fa(T, 2)} K<br>
        ΔG = ΔH − T·ΔS ÷ ۱۰۰۰ = ${fa(dH, 2)} − (${fa(T, 2)} × ${fa(dS, 2)} ÷ ۱۰۰۰)<br>
        = <b>${fa(dG, 2)} kJ/mol</b>
        <span class="adv-pill ${dG < 0 ? "ok" : dG === 0 ? "" : "no"}">${dG < 0 ? "خودبه‌خودی" : dG === 0 ? "تعادل" : "غیرخودبه‌خودی"}</span>
        ${tZero !== null && tZero > 0 ? `<br>دمای تعادل (ΔG=۰) تقریباً: <b>${fa(tZero, 1)} K</b> (${fa(tZero - 273.15, 1)} °C)` : ""}`;
    });
  }

  const init = { reactions: initReactions, titration: initTitration, gases: initGases, electrochem: initElectrochem, thermo: initThermo };
  if (init[page]) { try { init[page](); } catch (err) { root.innerHTML = `<div class="adv-out">خطا در بارگذاری این بخش: ${esc(err.message)}</div>`; } }
})();
