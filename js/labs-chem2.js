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
  const esc = (s) => String(s).replace(/[&<>\\"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\\"': "&quot;" }[c]));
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
     6) KINETICS & EQUILIBRIUM
  ========================================================= */
  function initKinetics() {
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">REACTION RATE</span><h2>سرعت واکنش</h2>
      <div class="adv-grid">
        <label>مرتبهٔ واکنش<select id="knOrder"><option value="0">۰ (مرتبه صفر)</option><option value="1" selected>۱ (مرتبه یک)</option><option value="2">۲ (مرتبه دو)</option></select></label>
        <label>ثابت سرعت k (s⁻¹ یا M⁻¹·s⁻¹)<input id="knK" type="number" value="0.1" min="0.001" step="any"></label>
        <label>غلظت اولیه [A]₀ (M)<input id="knA0" type="number" value="1" min="0.01" step="any"></label>
        <label>زمان t (s): <output id="knTOut">۰</output><input id="knT" type="range" min="0" max="60" value="0" step="0.5"></label>
      </div>
      <div class="adv-out" id="knOut" aria-live="polite"></div>
      <canvas id="knChart" class="adv-canvas" aria-label="نمودار غلظت بر حسب زمان"></canvas>
      <p class="adv-note">مرتبه ۱: [A]=[A]₀e<sup>−kt</sup> و t½=ln۲/k. مرتبه ۰: [A]=[A]₀−kt. مرتبه ۲: ۱/[A]=۱/[A]₀+kt.</p>
    </section>
    <section class="adv-card"><span class="adv-sub">EQUILIBRIUM</span><h2>تعادل شیمیایی و لوشاتلیه</h2>
      <p class="adv-note">واکنش نمونه: A ⇌ B با Kc = [B]/[A]</p>
      <div class="adv-grid">
        <label>غلظت اولیه A (M)<input id="eqA0" type="number" value="1" min="0.01" step="any"></label>
        <label>Kc<input id="eqK" type="number" value="4" min="0.01" step="any"></label>
      </div>
      <div class="adv-row"><button class="adv-btn" id="eqMoreA" type="button">افزودن A</button><button class="adv-btn" id="eqHeat" type="button">گرم کردن (گرماگیر)</button><button class="adv-btn" id="eqReset" type="button">بازنشانی</button></div>
      <div class="adv-out" id="eqOut" aria-live="polite"></div>
      <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
      <h3>مقایسهٔ Q و K</h3>
      <div class="adv-grid">
        <label>Q<input id="eqQ" type="number" value="1" step="any"></label>
        <label>K<input id="eqK2" type="number" value="4" step="any"></label>
      </div>
      <div class="adv-out" id="eqQOut" aria-live="polite"></div>
    </section>`;

    /* --- rate graph --- */
    let knChartDirty = false;
    function concAt(t, order, k, A0) {
      if (order === 0) return Math.max(0, A0 - k * t);
      if (order === 1) return A0 * Math.exp(-k * t);
      return 1 / (1 / A0 + k * t);
    }
    function knUpdate() {
      const order = +$("knOrder").value, k = parseNum($("knK").value), A0 = parseNum($("knA0").value);
      if (!(k > 0 && A0 > 0)) return;
      const t = parseNum($("knT").value) || 0;
      $("knTOut").textContent = fa(t, 1);
      const A = concAt(t, order, k, A0);
      const half = order === 0 ? A0 / (2 * k) : order === 1 ? Math.LN2 / k : 1 / (k * A0);
      $("knOut").innerHTML = `در زمان <b>${fa(t, 1)} s</b>: [A] = <b>${fa(A, 4)} M</b> · کسر باقی‌مانده: <b>${fa((A / A0) * 100, 1)}٪</b><br>
        نیمه‌عمر: <b>${fa(half, 2)} s</b>${order === 1 ? " (مستقل از [A]₀)" : order === 0 ? " (وابسته به [A]₀)" : " (وابسته به [A]₀)"}`;
      chart($("knChart"), (ctx, w, h) => {
        const padL = 46, padR = 14, padT = 14, padB = 28;
        const maxT = Math.max(10, order === 0 ? A0 / k : 5 / k);
        const maxA = A0;
        const x = (tt) => padL + (tt / maxT) * (w - padL - padR);
        const y = (aa) => padT + ((maxA - aa) / maxA) * (h - padT - padB);
        ctx.strokeStyle = grid(); ctx.lineWidth = 1;
        for (let g = 0; g <= 5; g++) { const yy = padT + (g / 5) * (h - padT - padB); ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(w - padR, yy); ctx.stroke(); }
        ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "right";
        for (let g = 0; g <= 5; g++) ctx.fillText(fa((maxA * (5 - g)) / 5, 2), padL - 5, padT + (g / 5) * (h - padT - padB) + 3);
        ctx.textAlign = "center";
        for (let g = 0; g <= 5; g++) ctx.fillText(fa((maxT * g) / 5, 1), x((maxT * g) / 5), h - 9);
        ctx.fillText("زمان (s)", w / 2, h - 1);
        ctx.strokeStyle = "#37d9ef"; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const tt = (i / 200) * maxT; const aa = concAt(tt, order, k, A0); if (i === 0) ctx.moveTo(x(tt), y(aa)); else ctx.lineTo(x(tt), y(aa)); }
        ctx.stroke();
        ctx.fillStyle = "#ff6c83"; ctx.beginPath(); ctx.arc(x(t), y(A), 5, 0, Math.PI * 2); ctx.fill();
      });
    }
    redrawFns.push(knUpdate);
    ["knOrder", "knK", "knA0", "knT"].forEach((id) => $(id).addEventListener("input", knUpdate));
    knUpdate();

    /* --- equilibrium --- */
    let eqA0 = 1, eqK = 4, coef = 1, heat = false;
    function eqRender() {
      const x = (eqA0 * (eqK * coef)) / (1 + eqK * coef);
      const eqA = eqA0 - x, eqB = x * coef;
      $("eqOut").innerHTML = `در تعادل: [A] ≈ <b>${fa(eqA, 3)} M</b> · [B] ≈ <b>${fa(eqB, 3)} M</b><br>
        Kc مؤثر: <b>${fa(eqK * coef, 3)}</b>${heat ? " (با گرما افزایش یافت)" : ""}<br>
        ${x > 0 ? "جهت پیشرفت واکنش: به سمت فرآورده (B) →" : "در حالت تعادل"}<br>
        افزودن A یا گرم کردن، تعادل را جابه‌جا می‌کند؛ لوشاتلیه: سیستم تغییر را کم می‌کند.`;
      $("eqA0").value = String(eqA0);
      $("eqK").value = String(eqK);
    }
    $("eqMoreA").addEventListener("click", () => { eqA0 = Math.min(10, eqA0 + 1); eqRender(); });
    $("eqHeat").addEventListener("click", () => { heat = true; coef = coef === 1 ? 2 : 1; eqRender(); });
    $("eqReset").addEventListener("click", () => { eqA0 = 1; eqK = 4; coef = 1; heat = false; eqRender(); });
    $("eqA0").addEventListener("input", () => { const v = parseNum($("eqA0").value); if (v > 0) { eqA0 = v; const x = (eqA0 * (eqK * coef)) / (1 + eqK * coef); $("eqOut").innerHTML = `در تعادل: [A] ≈ <b>${fa(eqA0 - x, 3)} M</b> · [B] ≈ <b>${fa(x * coef, 3)} M</b>`; } });
    $("eqK").addEventListener("input", () => { const v = parseNum($("eqK").value); if (v > 0) { eqK = v; const x = (eqA0 * (eqK * coef)) / (1 + eqK * coef); $("eqOut").innerHTML = `در تعادل: [A] ≈ <b>${fa(eqA0 - x, 3)} M</b> · [B] ≈ <b>${fa(x * coef, 3)} M</b>`; } });
    eqRender();

    function eqQ() {
      const Q = parseNum($("eqQ").value), K = parseNum($("eqK2").value), out = $("eqQOut");
      if (!(Q >= 0 && K > 0)) { out.innerHTML = `<span class="warn">Q و K باید معتبر باشند.</span>`; return; }
      out.innerHTML = Q < K ? `Q < K ⇒ واکنش به سمت <b>فرآورده‌ها</b> پیش می‌رود (جلو).` : Q > K ? `Q > K ⇒ واکنش به سمت <b>واکنش‌دهنده‌ها</b> برمی‌گردد (عقب).` : `Q = K ⇒ سیستم <b>در تعادل</b> است.`;
    }
    $("eqQ").addEventListener("input", eqQ);
    $("eqK2").addEventListener("input", eqQ);
    eqQ();
  }

  /* =========================================================
     7) BONDING (VSEPR + IMF)
  ========================================================= */
  function initBonding() {
    const MOLS = [
      { f: "CO₂", name: "کربن دی‌اکسید", e: "خطی", shape: "خطی", angle: "۱۸۰°", lp: 0, polar: false, geo: "linear" },
      { f: "BF₃", name: "بور تری‌فلورید", e: "سه‌گوش مسطح", shape: "سه‌گوش مسطح", angle: "۱۲۰°", lp: 0, polar: false, geo: "trigonal" },
      { f: "SO₂", name: "گوگرد دی‌اکسید", e: "سه‌گوش مسطح", shape: "خمیده", angle: "≈۱۱۹°", lp: 1, polar: true, geo: "bent" },
      { f: "H₂O", name: "آب", e: "چهاروجهی", shape: "خمیده", angle: "۱۰۴٫۵°", lp: 2, polar: true, geo: "bent" },
      { f: "NH₃", name: "آمونیاک", e: "چهاروجهی", shape: "هرمی سه‌گوش", angle: "۱۰۷°", lp: 1, polar: true, geo: "pyramidal" },
      { f: "CH₄", name: "متان", e: "چهاروجهی", shape: "چهاروجهی", angle: "۱۰۹٫۵°", lp: 0, polar: false, geo: "tetra" },
      { f: "PCl₅", name: "فسفر پنتاکلرید", e: "دوهرمی سه‌گوش", shape: "دوهرمی سه‌گوش", angle: "۹۰° و ۱۲۰°", lp: 0, polar: false, geo: "bipyramidal" },
      { f: "SF₆", name: "گوگرد هگزافلورید", e: "هشت‌وجهی", shape: "هشت‌وجهی", angle: "۹۰°", lp: 0, polar: false, geo: "octahedral" }
    ];
    function svg(geo) {
      const cx = 140, cy = 120, r = 62;
      const pts = {
        linear: [[-1, 0], [1, 0]],
        trigonal: [[0, -1], [-0.87, 0.5], [0.87, 0.5]],
        bent: [[-0.7, 0.72], [0.7, 0.72]],
        pyramidal: [[0, -1], [-0.87, 0.5], [0.87, 0.5]],
        tetra: [[0, -1], [-0.94, 0.34], [0.94, 0.34], [0, 0.62]],
        bipyramidal: [[0, -1], [0, 1], [-0.87, 0], [0.87, 0], [0, 0.45]],
        octahedral: [[0, -1], [0, 1], [-1, 0], [1, 0], [-0.7, -0.7], [0.7, 0.7]]
      }[geo] || [];
      const bonds = pts.map(([dx, dy]) => {
        const x = cx + dx * r, y = cy + dy * r;
        return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#56dce9" stroke-width="3"/><circle cx="${x}" cy="${y}" r="13" fill="#10243a" stroke="#56dce9" stroke-width="2"/><text x="${x}" y="${y + 4}" fill="#eaf5ff" text-anchor="middle" font-size="10" font-family="Vazirmatn">X</text>`;
      }).join("");
      return `<svg class="adv-svg" viewBox="0 0 280 240" role="img" aria-label="مدل شماتیک شکل مولکول"><circle cx="${cx}" cy="${cy}" r="17" fill="#123b4b" stroke="#ffd166" stroke-width="2"/><text x="${cx}" y="${cy + 5}" fill="#eaf5ff" text-anchor="middle" font-size="12" font-family="Vazirmatn">A</text>${bonds}</svg>`;
    }
    const IMF = [
      ["H₂O", "پیوند هیدروژنی", "۱۰۰ °C", "پیوند قوی بین H و O/N/F باعث نقطهٔ جوش بالا می‌شود."],
      ["HF", "پیوند هیدروژنی", "۱۹٫۵ °C", "قطبیت زیاد و پیوند هیدروژنی."],
      ["NH₃", "پیوند هیدروژنی", "−۳۳ °C", "پیوند هیدروژنی در آمونیاک مایع."],
      ["HCl", "دوقطبی–دوقطبی", "−۸۵ °C", "قطبی است اما پیوند هیدروژنی قوی ندارد."],
      ["CO₂", "پراکندگی", "−۷۸ °C (تصعید)", "خطی و غیرقطبی؛ فقط نیروی لاندن."],
      ["CH₄", "پراکندگی", "−۱۶۱ °C", "غیرقطبی؛ نقطهٔ جوش کم."],
      ["I₂", "پراکندگی", "۱۱۳ °C", "نیروی لاندنِ قوی به دلیل اندازهٔ بزرگ و قطبیت‌پذیری."]
    ];
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">VSEPR</span><h2>شکل مولکول با VSEPR</h2>
      <div class="adv-grid">
        <label>مولکول<select id="bdMol">${MOLS.map((m, i) => `<option value="${i}">${m.f} — ${m.name}</option>`).join("")}</select></label>
      </div>
      <div class="adv-titration-wrap">
        <div id="bdInfo"></div>
        <div id="bdSvg"></div>
      </div>
      <p class="adv-note">شکل‌ها ساده‌سازی VSEPR هستند؛ زاویه‌ها تقریبی‌اند و در مولکول‌های واقعی با عامل‌های مختلف تغییر می‌کنند.</p>
    </section>
    <section class="adv-card"><span class="adv-sub">INTERMOLECULAR FORCES</span><h2>نیروهای بین‌مولکولی</h2>
      <div class="adv-table-wrap"><table class="adv-table"><thead><tr><th>ماده</th><th>نیروی غالب</th><th>نقطهٔ جوش</th><th>توضیح</th></tr></thead><tbody>
        ${IMF.map(([f, t, b, d]) => `<tr><td>${f}</td><td>${t}</td><td>${b}</td><td>${d}</td></tr>`).join("")}
      </tbody></table></div>
    </section>`;
    $("bdMol").addEventListener("change", () => {
      const m = MOLS[+$("bdMol").value];
      $("bdInfo").innerHTML = `<div class="adv-out"><b>${m.f}</b> — ${m.name}<br>
        هندسهٔ الکترونی: <b>${m.e}</b><br>شکل مولکولی: <b>${m.shape}</b><br>
        زاویهٔ پیوند: <b>${m.angle}</b><br>جفت‌های ناپیوندی روی اتم مرکزی: <b>${fa(m.lp)}</b><br>
        قطبی بودن: <span class="adv-pill ${m.polar ? "ok" : ""}">${m.polar ? "قطبی" : "غیرقطبی"}</span></div>`;
      $("bdSvg").innerHTML = svg(m.geo);
    });
    $("bdMol").dispatchEvent(new Event("change"));
  }

  /* =========================================================
     8) SPECTRA (IR, NMR, MS, Chromatography)
  ========================================================= */
  function initSpectra() {
    const IR = {
      ethanol: { name: "اتانول C₂H₅OH", peaks: [[3350, 0.7, "O–H الکل (پهن)"], [2970, 0.55, "C–H"], [1050, 0.6, "C–O"]] },
      acetone: { name: "استون CH₃COCH₃", peaks: [[1715, 0.9, "C=O کتون"], [2970, 0.5, "C–H"], [1360, 0.45, "خمش C–H"]] },
      acetic: { name: "استیک اسید CH₃COOH", peaks: [[3000, 0.85, "O–H کربوکسیلیک (بسیار پهن)"], [1710, 0.9, "C=O"], [1280, 0.55, "C–O"]] },
      ester: { name: "اتیل استات CH₃COOC₂H₅", peaks: [[1740, 0.9, "C=O استر"], [2980, 0.5, "C–H"], [1240, 0.6, "C–O استر"]] },
      toluene: { name: "تولوئن C₆H₅CH₃", peaks: [[3030, 0.5, "C–H آروماتیک"], [2920, 0.55, "C–H آلکیل"], [1600, 0.6, "C=C آروماتیک"]] }
    };
    const NMR = {
      ethanol: { name: "اتانول", peaks: [[1.2, 3, "CH₃"], [2.6, 1, "OH"], [3.7, 2, "CH₂"]] },
      acetone: { name: "استون", peaks: [[2.2, 6, "دو CH₃"]] },
      ethylAcetate: { name: "اتیل استات", peaks: [[1.3, 3, "CH₃"], [2.0, 3, "CH₃CO"], [4.1, 2, "OCH₂"]] },
      toluene: { name: "تولوئن", peaks: [[2.3, 3, "CH₃"], [7.2, 5, "آروماتیک"]] },
      benzene: { name: "بنزن", peaks: [[7.3, 6, "آروماتیک"]] }
    };
    const MS = {
      methane: { name: "متان (M=۱۶)", peaks: [[16, 100], [15, 85], [14, 16]] },
      propane: { name: "پروپان (M=۴۴)", peaks: [[44, 30], [43, 100], [29, 40], [27, 25], [15, 10]] },
      ethanol: { name: "اتانول (M=۴۶)", peaks: [[46, 22], [45, 100], [29, 30], [31, 10], [27, 15]] },
      benzene: { name: "بنزن (M=۷۸)", peaks: [[78, 100], [77, 15], [52, 10], [51, 15]] }
    };
    const REGIONS = [[3600, 3200, "O–H (الکل/آب)"], [3500, 3300, "N–H"], [3100, 2850, "C–H"], [2260, 2100, "C≡C یا C≡N"], [1750, 1650, "C=O (کربونیل)"], [1680, 1600, "C=C"], [1300, 1000, "C–O"], [1500, 500, "ناحیهٔ اثرانگشت"]];
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">SPECTROSCOPY</span><h2>طیف‌سنجی و کروماتوگرافی</h2>
      <div class="adv-tabs" id="spTabs">
        <button type="button" data-sp="ir" class="active">طیف IR</button>
        <button type="button" data-sp="nmr">طیف NMR</button>
        <button type="button" data-sp="ms">جرم‌سنجی</button>
        <button type="button" data-sp="chrom">کروماتوگرافی</button>
      </div>
      <div id="spBody"></div>
    </section>`;
    let mode = "ir";
    function render() {
      $("spTabs").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.sp === mode));
      const body = $("spBody");
      if (mode === "ir") {
        body.innerHTML = `<div class="adv-grid"><label>ترکیب<select id="irSel">${Object.entries(IR).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></label>
          <label>جست‌وجوی عدد موج (cm⁻¹)<input id="irLookup" type="number" placeholder="مثلاً 1715" step="any"></label></div>
          <div class="adv-out" id="irLookupOut"></div>
          <canvas id="irChart" class="adv-canvas" aria-label="طیف مادون قرمز ساده"></canvas>
          <div class="adv-out" id="irOut"></div>`;
        const drawIR = () => {
          const d = IR[$("irSel").value];
          $("irOut").innerHTML = `پیک‌های شاخص <b>${d.name}</b>:<br>${d.peaks.map(([w, , l]) => `• <b dir="ltr">${fa(w, 0)} cm⁻¹</b> — ${l}`).join("<br>")}`;
          chart($("irChart"), (ctx, w, h) => {
            const padL = 40, padR = 14, padT = 14, padB = 28;
            const x = (wn) => padL + ((4000 - wn) / 3500) * (w - padL - padR);
            const baseY = 34;
            ctx.strokeStyle = grid(); ctx.beginPath(); ctx.moveTo(padL, baseY); ctx.lineTo(w - padR, baseY); ctx.stroke();
            ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "center";
            for (let wn = 4000; wn >= 500; wn -= 500) ctx.fillText(fa(wn, 0), x(wn), h - 9);
            ctx.fillText("عدد موج (cm⁻¹)", w / 2, h - 1);
            ctx.strokeStyle = "#37d9ef"; ctx.lineWidth = 2.5;
            d.peaks.forEach(([wn, amp]) => {
              const px = x(wn);
              ctx.beginPath();
              ctx.moveTo(px - 26, baseY); ctx.lineTo(px, baseY + amp * (h - padT - padB - 30)); ctx.lineTo(px + 26, baseY); ctx.stroke();
            });
          });
        };
        $("irSel").addEventListener("change", drawIR);
        $("irLookup").addEventListener("input", () => {
          const w = parseNum($("irLookup").value), out = $("irLookupOut");
          if (!Number.isFinite(w)) { out.innerHTML = ""; return; }
          const r = REGIONS.find(([a, b]) => w >= b && w <= a);
          out.innerHTML = r ? `<b dir="ltr">${fa(w, 0)} cm⁻¹</b> تقریباً در ناحیهٔ <b>${r[2]}</b> قرار می‌گیرد.` : `برای ${fa(w, 0)} cm⁻¹ ناحیهٔ مشخصی در جدول ساده پیدا نشد.`;
        });
        drawIR();
        redrawFns.push(drawIR);
      } else if (mode === "nmr") {
        body.innerHTML = `<div class="adv-grid"><label>ترکیب<select id="nmrSel">${Object.entries(NMR).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></label></div>
          <canvas id="nmrChart" class="adv-canvas" aria-label="طیف ساده NMR"></canvas><div class="adv-out" id="nmrOut"></div>`;
        const drawNMR = () => {
          const d = NMR[$("nmrSel").value];
          $("nmrOut").innerHTML = `پیک‌های سادهٔ <b>${d.name}</b> (جابجایی شیمیایی δ بر حسب ppm و تعداد نسبی H):<br>${d.peaks.map(([p, n, l]) => `• <b dir="ltr">${fa(p, 1)} ppm</b> — ${l} (${fa(n, 0)}H)`).join("<br>")}`;
          chart($("nmrChart"), (ctx, w, h) => {
            const padL = 40, padR = 14, padT = 14, padB = 28;
            const x = (ppm) => padL + (1 - ppm / 10) * (w - padL - padR);
            const baseY = h - padB;
            ctx.strokeStyle = grid(); ctx.beginPath(); ctx.moveTo(padL, baseY); ctx.lineTo(w - padR, baseY); ctx.stroke();
            ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "center";
            for (let p = 0; p <= 10; p++) { ctx.beginPath(); ctx.moveTo(x(p), baseY); ctx.lineTo(x(p), baseY + 5); ctx.stroke(); ctx.fillText(fa(p, 0), x(p), h - 9); }
            ctx.fillText("δ (ppm)", w / 2, h - 1);
            d.peaks.forEach(([p, n]) => {
              const px = x(p), ph = 40 + n * 22;
              ctx.fillStyle = "#37d9ef"; ctx.fillRect(px - 4, baseY - ph, 8, ph);
              ctx.fillStyle = ink(); ctx.fillText(fa(n, 0) + "H", px, baseY - ph - 6);
            });
          });
        };
        $("nmrSel").addEventListener("change", drawNMR);
        drawNMR();
        redrawFns.push(drawNMR);
      } else if (mode === "ms") {
        body.innerHTML = `<div class="adv-grid"><label>ترکیب<select id="msSel">${Object.entries(MS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></label></div>
          <canvas id="msChart" class="adv-canvas" aria-label="طیف جرمی ساده"></canvas><div class="adv-out" id="msOut"></div>
          <p class="adv-note">پیک سمت راست‌تر معمولاً یون مولکولی (M⁺) است و بزرگ‌ترین پیک «پیک پایه» نام دارد.</p>`;
        const drawMS = () => {
          const d = MS[$("msSel").value];
          const maxM = Math.max(...d.peaks.map((p) => p[0]));
          $("msOut").innerHTML = `پیک‌های <b>${d.name}</b>: ${d.peaks.map(([m, i]) => `<b>m/z=${fa(m, 0)}</b> (${fa(i, 0)}٪)`).join("، ")}`;
          chart($("msChart"), (ctx, w, h) => {
            const padL = 40, padR = 14, padT = 14, padB = 28;
            const baseY = h - padB;
            const x = (m) => padL + (m / (maxM * 1.08)) * (w - padL - padR);
            const y = (i) => baseY - (i / 100) * (h - padT - padB);
            ctx.strokeStyle = grid(); ctx.beginPath(); ctx.moveTo(padL, baseY); ctx.lineTo(w - padR, baseY); ctx.stroke();
            ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "center";
            ctx.fillText("m/z", w / 2, h - 1);
            d.peaks.forEach(([m, i]) => {
              const px = x(m);
              ctx.strokeStyle = "#37d9ef"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px, baseY); ctx.lineTo(px, y(i)); ctx.stroke();
              ctx.fillStyle = ink(); ctx.fillText(fa(m, 0), px, baseY + 13);
            });
          });
        };
        $("msSel").addEventListener("change", drawMS);
        drawMS();
        redrawFns.push(drawMS);
      } else {
        body.innerHTML = `<div class="adv-grid">
            <label>فاصلهٔ حرکت ماده (cm)<input id="chDm" type="number" value="3.2" step="any" min="0"></label>
            <label>فاصلهٔ حرکت حلال (cm)<input id="chDs" type="number" value="8" step="any" min="0.1"></label>
            <label>زمان (ثانیه): <output id="chTOut">۰</output><input id="chT" type="range" min="0" max="10" value="5" step="0.1"></label>
          </div>
          <div class="adv-out" id="chOut" aria-live="polite"></div>
          <canvas id="chCanvas" class="adv-canvas" aria-label="شبیه‌سازی کروماتوگرافی"></canvas>
          <p class="adv-note">در کروماتوگرافی کاغذی، Rf = فاصلهٔ حرکت ماده ÷ فاصلهٔ حرکت حلال. هر ماده Rf مشخصی دارد.</p>`;
        const chUpdate = () => {
          const dm = parseNum($("chDm").value), ds = parseNum($("chDs").value), t = parseNum($("chT").value);
          $("chTOut").textContent = fa(t, 1);
          const rf = ds > 0 ? dm / ds : NaN;
          $("chOut").innerHTML = Number.isFinite(rf) ? `Rf = ${fa(dm, 2)} ÷ ${fa(ds, 2)} = <b>${fa(rf, 3)}</b>${rf < 0 || rf > 1 ? " (مقدار باید بین ۰ و ۱ باشد)" : ""}` : `<span class="warn">فاصلهٔ حلال باید بزرگ‌تر از صفر باشد.</span>`;
          chart($("chCanvas"), (ctx, w, h) => {
            const x0 = 60, x1 = w - 30, y0 = 26, y1 = h - 26;
            const front = x0 + ((x1 - x0) * t) / 10;
            ctx.fillStyle = light() ? "#eef8fc" : "#0a2234"; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
            ctx.strokeStyle = grid(); ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
            ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "center";
            ctx.fillText("خط شروع", x0 + 30, y1 + 16); ctx.fillText("خط حلال", front, y0 - 8);
            const bands = [[0.32, "#37d9ef"], [0.55, "#ff6c83"], [0.78, "#ffd166"]];
            bands.forEach(([rfB, col]) => {
              const bx = x0 + ((x1 - x0) * rfB * t) / 10;
              ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(Math.min(bx, x1 - 10), (y0 + y1) / 2, 11, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
            });
            ctx.strokeStyle = "#57e2b6"; ctx.beginPath(); ctx.moveTo(front, y0); ctx.lineTo(front, y1); ctx.stroke();
          });
        };
        ["chDm", "chDs", "chT"].forEach((id) => $(id).addEventListener("input", chUpdate));
        chUpdate();
        redrawFns.push(chUpdate);
      }
    }
    $("spTabs").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.sp; render(); }));
    render();
  }

  /* =========================================================
     9) NUCLEAR
  ========================================================= */
  function initNuclear() {
    const ISO = {
      C14: { name: "کربن-۱۴", half: 5730, unit: "سال" },
      I131: { name: "ید-۱۳۱", half: 8.02, unit: "روز" },
      Rn222: { name: "رادون-۲۲۲", half: 3.82, unit: "روز" },
      Tc99m: { name: "تکنسیم-۹۹m", half: 6.01, unit: "ساعت" },
      P32: { name: "فسفر-۳۲", half: 14.3, unit: "روز" },
      Co60: { name: "کبالت-۶۰", half: 5.27, unit: "سال" },
      U238: { name: "اورانیم-۲۳۸", half: 4.468e9, unit: "سال" },
      K40: { name: "پتاسیم-۴۰", half: 1.25e9, unit: "سال" }
    };
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">RADIOACTIVE DECAY</span><h2>نیمه‌عمر و واپاشی پرتوزا</h2>
      <div class="adv-grid">
        <label>ایزوتوپ<select id="nuIso">${Object.entries(ISO).map(([k, v]) => `<option value="${k}">${v.name} (t½=${v.half.toLocaleString("en-US")} ${v.unit})</option>`).join("")}</select></label>
        <label>مقدار اولیه N₀ (گرم یا هر واحد)<input id="nuN0" type="number" value="10" min="0.0001" step="any"></label>
        <label>زمان t (<span id="nuUnit">سال</span>)<input id="nuT" type="number" value="100" min="0" step="any"></label>
      </div>
      <button class="adv-btn" id="nuCalc" type="button">محاسبهٔ مقدار باقی‌مانده</button>
      <div class="adv-out" id="nuOut" aria-live="polite"></div>
      <canvas id="nuChart" class="adv-canvas" aria-label="نمودار واپاشی پرتوزا"></canvas>
      <p class="adv-note">N = N₀ × (½)^(t ÷ t½). پس از هر نیمه‌عمر، مقدار ماده نصف می‌شود.</p>
    </section>`;
    const sel = $("nuIso");
    const draw = () => {
      chart($("nuChart"), (ctx, w, h) => {
        const iso = ISO[sel.value], half = iso.half;
        const padL = 46, padR = 14, padT = 14, padB = 28;
        const x = (f) => padL + (f / 5) * (w - padL - padR);
        const y = (frac) => padT + (1 - frac) * (h - padT - padB);
        ctx.strokeStyle = grid(); ctx.lineWidth = 1;
        for (let g = 0; g <= 5; g++) { ctx.beginPath(); ctx.moveTo(padL, y(g / 5)); ctx.lineTo(w - padR, y(g / 5)); ctx.stroke(); }
        ctx.fillStyle = ink(); ctx.font = "10px Vazirmatn, sans-serif"; ctx.textAlign = "right";
        for (let g = 0; g <= 5; g++) ctx.fillText(fa(g * 20, 0) + "٪", padL - 5, y(g / 5) + 3);
        ctx.textAlign = "center";
        for (let g = 0; g <= 5; g++) ctx.fillText(fa(g, 0), x(g), h - 9);
        ctx.fillText("تعداد نیمه‌عمر", w / 2, h - 1);
        ctx.strokeStyle = "#37d9ef"; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let i = 0; i <= 200; i++) { const f = (i / 200) * 5; const frac = Math.pow(0.5, f); if (i === 0) ctx.moveTo(x(f), y(frac)); else ctx.lineTo(x(f), y(frac)); }
        ctx.stroke();
      });
    };
    sel.addEventListener("change", () => { const iso = ISO[sel.value]; $("nuUnit").textContent = iso.unit; draw(); });
    $("nuCalc").addEventListener("click", () => {
      const iso = ISO[sel.value];
      const n0 = parseNum($("nuN0").value), t = parseNum($("nuT").value), out = $("nuOut");
      if (!(n0 >= 0 && t >= 0)) { out.innerHTML = `<span class="warn">مقدار اولیه و زمان باید معتبر باشند.</span>`; return; }
      const nHalf = t / iso.half;
      const N = n0 * Math.pow(0.5, nHalf);
      out.innerHTML = `تعداد نیمه‌عمرها: <b>${fa(nHalf, 3)}</b><br>
        مقدار باقی‌مانده: N = ${fa(n0, 3)} × (½)^${fa(nHalf, 3)} = <b>${fa(N, 5)}</b> (${fa((N / n0) * 100, 2)}٪)<br>
        مقدار واپاشی‌شده: <b>${fa(n0 - N, 5)}</b> (${fa((1 - N / n0) * 100, 2)}٪)`;
      draw();
    });
    draw();
    redrawFns.push(draw);
  }

  /* =========================================================
     10) ORGANIC
  ========================================================= */
  function initOrganic() {
    const GROUPS = [
      ["الکل", "R–OH", "C₂H₅OH", "هیدروکسیل؛ پیوند هیدروژنی و نقطهٔ جوش بالا."],
      ["اتر", "R–O–R′", "CH₃OCH₃", "اکسیژن بین دو کربن؛ واکنش‌پذیری کم."],
      ["آلدهید", "R–CHO", "CH₃CHO", "کربونیل انتهایی؛ قابل اکسایش به اسید."],
      ["کتون", "R–CO–R′", "CH₃COCH₃", "کربونیل داخلی."],
      ["اسید کربوکسیلیک", "R–COOH", "CH₃COOH", "اسیدی ضعیف؛ حاصل اکسایش آلدهید."],
      ["استر", "R–COO–R′", "CH₃COOC₂H₅", "از واکنش اسید و الکل؛ بوی میوه."],
      ["آمین", "R–NH₂", "CH₃NH₂", "باز ضعیف؛ نیتروژن با جفت الکترون آزاد."],
      ["آمید", "R–CONH₂", "CH₃CONH₂", "پیوند آمیدی در پروتئین‌ها."],
      ["آلکن", "C=C", "CH₂=CH₂", "پیوند دوگانه؛ واکنش‌پذیری زیاد."],
      ["آلکین", "C≡C", "HC≡CH", "پیوند سه‌گانه."],
      ["آروماتیک", "حلقهٔ بنزن", "C₆H₆", "الکترون‌های مزدوج در حلقه."],
      ["هالید آلکیل", "R–X", "CH₃Cl", "کربن متصل به هالوژن."]
    ];
    const SERIES = {
      alkane: { name: "آلکان", gen: "CₙH₂ₙ₊₂", h: 2, names: ["متان", "اتان", "پروپان", "بوتان", "پنتان", "هگزان"] },
      alkene: { name: "آلکن", gen: "CₙH₂ₙ", h: 0, names: ["اتن", "پروپن", "بوتن", "پنتن", "هگزن", "هپتن"] },
      alkyne: { name: "آلکین", gen: "CₙH₂ₙ₋₂", h: -2, names: ["اتین", "پروپین", "بوتین", "پنتین", "هگزین", "هپتین"] }
    };
    const POLYMERS = [
      ["پلی‌اتیلن (PE)", "اتیلن C₂H₄", "–CH₂–CH₂–", "کیسه، لوله، بسته‌بندی"],
      ["پلی‌وینیل کلرید (PVC)", "وینیل کلرید CH₂=CHCl", "–CH₂–CHCl–", "لولهٔ آب، عایق سیم"],
      ["پلی‌استایرن (PS)", "استایرن C₈H₈", "–CH₂–CH(C₆H₅)–", "فوم و ظروف یک‌بارمصرف"],
      ["PET", "اتیلن گلیکول + ترفتالیک اسید", "–OCH₂CH₂O–CO–C₆H₄–CO–", "بطری نوشابه و الیاف"],
      ["نایلون-۶،۶", "هگزامتیلن‌دی‌آمین + آدیپیک اسید", "–NH(CH₂)₆NH–CO(CH₂)₄CO–", "الیاف و قطعات پلاستیکی"],
      ["لاستیک طبیعی", "ایزوپرن C₅H₈", "–CH₂–C(CH₃)=CH–CH₂–", "تایر و درزگیر"]
    ];
    root.innerHTML = `<section class="adv-card"><span class="adv-sub">FUNCTIONAL GROUPS</span><h2>گروه‌های عاملی</h2>
      <div class="adv-card-grid">${GROUPS.map(([n, s, ex, d]) => `<div class="adv-mini"><b>${n}</b><p><code>${s}</code><br>نمونه: <code>${ex}</code><br>${d}</p></div>`).join("")}</div>
    </section>
    <section class="adv-card"><span class="adv-sub">HYDROCARBONS</span><h2>هیدروکربن‌ها</h2>
      <div class="adv-grid">
        <label>سری<select id="orType">${Object.entries(SERIES).map(([k, v]) => `<option value="${k}">${v.name} — ${v.gen}</option>`).join("")}</select></label>
        <label>تعداد کربن n<input id="orN" type="number" value="3" min="1" max="20" step="1"></label>
      </div>
      <div class="adv-out" id="orOut" aria-live="polite"></div>
      <h3>اعضای نخست سری</h3>
      <div class="adv-table-wrap"><table class="adv-table" id="orTable"></table></div>
    </section>
    <section class="adv-card"><span class="adv-sub">POLYMERS</span><h2>پلیمرها</h2>
      <div class="adv-card-grid">${POLYMERS.map(([n, mono, rep, use]) => `<div class="adv-mini"><b>${n}</b><p>مونومر: ${mono}<br><code>${rep}</code><br>کاربرد: ${use}</p></div>`).join("")}</div>
    </section>`;
    function sub(n) { return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]); }
    function render() {
      const t = $("orType").value, s = SERIES[t];
      const n = Math.max(1, Math.min(20, Math.round(parseNum($("orN").value) || 1)));
      const hCount = 2 * n + s.h;
      const mass = 12.011 * n + 1.008 * hCount;
      const nm = n <= s.names.length ? s.names[n - 1] : `C${sub(n)}`;
      $("orOut").innerHTML = `<b>${s.name} با ${fa(n, 0)} کربن</b>: فرمول <code>C${sub(n)}H${sub(hCount)}</code> — ${nm}<br>
        جرم مولی: <b>${fa(mass, 2)} g/mol</b><br>هیدروژن‌ها: ${fa(hCount, 0)}`;
      const rows = [];
      for (let i = 1; i <= Math.min(8, Math.max(6, n)); i++) {
        const h = 2 * i + s.h;
        rows.push(`<tr><td>${fa(i, 0)}</td><td><code>C${sub(i)}H${sub(h)}</code></td><td>${i <= s.names.length ? s.names[i - 1] : "—"}</td><td>${fa(12.011 * i + 1.008 * h, 2)}</td></tr>`);
      }
      $("orTable").innerHTML = `<thead><tr><th>n</th><th>فرمول</th><th>نام</th><th>جرم مولی (g/mol)</th></tr></thead><tbody>${rows.join("")}</tbody>`;
    }
    $("orType").addEventListener("change", render);
    $("orN").addEventListener("input", render);
    render();
  }

  const init = { kinetics: initKinetics, bonding: initBonding, spectra: initSpectra, nuclear: initNuclear, organic: initOrganic };
  if (init[page]) { try { init[page](); } catch (err) { root.innerHTML = `<div class="adv-out">خطا در بارگذاری این بخش: ${esc(err.message)}</div>`; } }
})();
