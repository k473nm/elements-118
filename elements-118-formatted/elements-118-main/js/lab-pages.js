(() => {
  "use strict";
  const $ = window.MendeleevCore.byId;
  const fa = n => window.MendeleevCore.formatNumber(n, { maximumFractionDigits: 2 });
  const page = document.body.dataset.labPage;
  const elements = (window.ELEMENTS || []).map(({ symbol, name }) => [symbol, name]);

  if (page === "history") {
    const D = {
      dalton: {
        era: "۱۸۰۳ · نظریهٔ اتمی",
        title: "مدل اتمی دالتون",
        desc: "دالتون ماده را از اتم‌هایی توصیف کرد که در واکنش‌ها بازآرایی می‌شوند. در مدل او اتم‌ها کره‌های توپر بودند؛ این نظریه یک مدل علمی بود، نه آزمایش مستقل.",
        result: "نتیجه: نسبت‌های معین در ترکیب مواد را می‌توان با ترکیب اتم‌ها توضیح داد.",
        draw: () => '<svg viewBox="0 0 700 290"><defs><radialGradient id="dg"><stop stop-color="#b5f7ff"/><stop offset="1" stop-color="#12506c"/></radialGradient></defs><g fill="url(#dg)" stroke="#8df0ff" stroke-width="2"><circle cx="230" cy="120" r="52"/><circle cx="350" cy="120" r="52"/><circle cx="470" cy="120" r="52"/></g><text x="350" y="230" fill="white" text-anchor="middle" font-size="17">اتم به‌صورت کرهٔ توپر</text></svg>'
      },
      thomson: {
        era: "۱۸۹۷–۱۹۰۴ · پرتو کاتدی",
        title: "پرتو کاتدی و مدل تامسون",
        desc: "تامسون نشان داد پرتوهای کاتدی از ذرات منفی تشکیل شده‌اند؛ سپس مدلی پیشنهاد کرد که الکترون‌ها در زمینه‌ای با بار مثبت پراکنده‌اند.",
        result: "نتیجه: اتم ساختار درونی دارد و الکترون یکی از اجزای آن است.",
        control: "میزان انحراف نمایشی پرتو",
        draw: v => '<svg viewBox="0 0 700 290"><rect x="50" y="48" width="600" height="190" rx="18" fill="#0a2234" stroke="#39758b" stroke-width="2"/><path d="M95 145H600" stroke="#5be7f5" stroke-dasharray="7 8" opacity=".4"/><path d="M95 145 Q350 ' +
          (145 - v) +
          ' 605 ' +
          (145 - v) +
          '" fill="none" stroke="#5be7f5" stroke-width="4"/><g fill="#ffb45c"><rect x="265" y="72" width="120" height="9" rx="4"/><rect x="265" y="205" width="120" height="9" rx="4"/></g><text x="350" y="270" fill="white" text-anchor="middle">انحراف شماتیک پرتو</text></svg>'
      },
      millikan: {
        era: "۱۹۰۹–۱۹۱۱ · قطرهٔ روغن",
        title: "آزمایش قطرهٔ روغن میلیکان",
        desc: "میلیکان حرکت قطره‌های باردار را در میدان الکتریکی مطالعه کرد و مقدار بار بنیادی الکترون را برآورد کرد.",
        result: "نتیجه: بار الکتریکی در مقیاس ذرات، مضرب‌هایی از یک مقدار بنیادی است.",
        control: "شدت میدان الکتریکی نمایشی",
        draw: v => '<svg viewBox="0 0 700 290"><rect x="220" y="28" width="260" height="220" rx="8" fill="#102d40" stroke="#5bd9e8" stroke-width="2"/><path d="M220 68H480M220 208H480" stroke="#ffb45c" stroke-width="8"/><path d="M350 68V208" stroke="#54e4b8" stroke-dasharray="5 7" stroke-width="2"/><circle cx="350" cy="' +
          (170 - v * .85) +
          '" r="9" fill="#a9f4ff" stroke="white" stroke-width="2"/><text x="350" y="278" fill="white" text-anchor="middle">قطرهٔ باردار در میدان</text></svg>'
      },
      rutherford: {
        era: "۱۹۰۹–۱۹۱۱ · پراکندگی آلفا",
        title: "آزمایش ورقهٔ طلای رادرفورد",
        desc: "بیشتر ذرات آلفا تقریباً مستقیم عبور کردند و تعداد اندکی انحراف زیادی داشتند؛ این الگو با هسته‌ای کوچک و چگال سازگار بود.",
        result: "نتیجه: بیشتر حجم اتم فضای خالی است و بار مثبت و بخش عمدهٔ جرم در هسته متمرکز است.",
        control: "تراکم نمایشی ورقه",
        draw: v => '<svg viewBox="0 0 700 290"><rect x="350" y="25" width="' +
          (4 + v * 4) +
          '" height="230" fill="#e6c46b"/><circle cx="355" cy="140" r="8" fill="#ff6c83"/>' +
          Array.from({ length: 13 }, (_, i) => {
            let y = 50 + i * 14, b = i % 5 === 0 ? 25 * v : i % 4 === 0 ? 8 * v : 0;
            return '<path d="M45 ' +
              y +
              ' Q' +
              (280 + b) +
              ' ' +
              (y - b * .35) +
              ' 650 ' +
              (y - b * .1) +
              '" fill="none" stroke="#ffbf65" stroke-width="2"/>';
          }).join("") +
          '</svg>'
      },
      bohr: {
        era: "۱۹۱۳ · ترازهای انرژی",
        title: "مدل اتمی بور",
        desc: "بور برای توضیح خطوط طیفی هیدروژن، ترازهای انرژی گسسته را پیشنهاد کرد. مدارهای دایره‌ای تصویر تاریخی مدل‌اند، نه مسیر واقعی الکترون.",
        result: "نتیجه: انرژی اتمی کوانتیده است و گذار میان ترازها با جذب یا گسیل فوتون همراه می‌شود.",
        control: "تراز آغازین",
        draw: v => '<svg viewBox="0 0 700 290"><g fill="none" stroke="#54d9ee" opacity=".65">' +
          [40, 75, 110, 145].map(r => '<circle cx="350" cy="140" r="' + r + '"/>').join("") +
          '</g><circle cx="350" cy="140" r="13" fill="#ff9d69"/><circle cx="' +
          (350 + Math.cos(-.9) * [0, 40, 75, 110, 145][v - 1]) +
          '" cy="' +
          (140 + Math.sin(-.9) * [0, 40, 75, 110, 145][v - 1]) +
          '" r="8" fill="white"/><path d="M490 65l45 -35m-13 0h13v13" stroke="#ffe36d" stroke-width="3" fill="none"/><text x="350" y="270" fill="white" text-anchor="middle">گذار الکترون میان ترازها</text></svg>'
      }
    };
    let key = "dalton";
    function render() {
      let d = D[key], v = key === "thomson" ? 35 : key === "millikan" ? 50 : key === "rutherford" ? 2 : 3;
      $("histEra").textContent = d.era;
      $("histTitle").textContent = d.title;
      $("histDesc").textContent = d.desc;
      $("histResult").textContent = d.result;
      $("histVisual").innerHTML = d.draw(v);
      $("histControls").innerHTML = d.control ? '<label>' +
        d.control +
        ' <input id="histRange" type="range" min="1" max="' +
        (key === "rutherford" ? 5 : key === "bohr" ? 5 : 90) +
        '" value="' +
        v +
        '"><output>' +
        fa(v) +
        '</output></label>' : "";
      document.querySelectorAll("[data-history]").forEach(b => b.classList.toggle("selected", b.dataset.history === key));
      $("histRange")?.addEventListener("input", e => {
        let n = +e.target.value;
        e.target.nextElementSibling.textContent = fa(n);
        $("histVisual").innerHTML = d.draw(n);
      });
    }
    document.querySelectorAll("[data-history]").forEach(b => b.addEventListener("click", () => {
      key = b.dataset.history;
      render();
    }));
    render();
  }
  if (page === "molecule") {
    $("atomElement").innerHTML = elements.map(([s, n]) => '<option value="' + s + '">' + n + " · " + s + "</option>").join("");
    let atoms = [];
    let bonds = [];
    let yaw = .5;
    let pitch = -.25;
    let drag = null;
    let history = [];
    let currentPreset = "water";
    let selectedAtoms = [];
    const cv = $("builderCanvas"), ctx = cv.getContext("2d");
    const colors = {
      H: "#eaf4ff",
      C: "#8798a8",
      N: "#6699ff",
      O: "#ff6677",
      S: "#f5cf4b",
      P: "#ff9b4b",
      F: "#74df9d",
      Cl: "#62d9a8",
      Br: "#bd815f",
      I: "#a77be8",
      Na: "#b9c5d2",
      Mg: "#75c7a8",
      Ca: "#8eb5d8"
    };
    function projectPoints(w, h) {
      let scale = Math.min(90, w / (atoms.length > 5 ? atoms.length * 1.6 : 5));
      return atoms.map((a, i) => {
        let x = a.x * Math.cos(yaw) - a.z * Math.sin(yaw);
        let z = a.x * Math.sin(yaw) + a.z * Math.cos(yaw);
        let y = a.y * Math.cos(pitch) - z * Math.sin(pitch);
        return { x: w / 2 + x * scale, y: h / 2 - y * scale, z, a, i };
      });
    }
    function draw() {
      let w = cv.clientWidth || 700, h = Math.max(280, Math.min(420, w * .52));
      cv.style.height = h + "px";
      cv.width = w * devicePixelRatio;
      cv.height = h * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!atoms.length) {
        ctx.fillStyle = "#8ca9bb";
        ctx.font = "14px Vazirmatn";
        ctx.textAlign = "center";
        ctx.fillText("یک نمونه انتخاب کن یا اتم اضافه کن", w / 2, h / 2);
        return;
      }
      let scale = Math.min(90, w / (atoms.length > 5 ? atoms.length * 1.6 : 5));
      let pts = projectPoints(w, h);
      bonds.forEach(b => {
        let p = pts[b.a], q = pts[b.b];
        if (!p || !q) return;
        ctx.strokeStyle = "#93b9ca";
        ctx.lineWidth = 3 + b.order * 2;
        for (let k = 0; k < b.order; k++) {
          let off = (k - (b.order - 1) / 2) * 5;
          let dx = q.y - p.y;
          let dy = p.x - q.x;
          let len = Math.hypot(dx, dy) || 1;
          ctx.beginPath();
          ctx.moveTo(p.x + dx / len * off, p.y + dy / len * off);
          ctx.lineTo(q.x + dx / len * off, q.y + dy / len * off);
          ctx.stroke();
        }
      });
      pts.sort((a, b) => a.z - b.z).forEach(p => {
        let r = Math.max(13, Math.min(25, scale * .27)), c = colors[p.a.el] || "#b3c5d4";
        if (selectedAtoms.includes(p.i)) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
          ctx.strokeStyle = "#ffe27a";
          ctx.lineWidth = 3;
          ctx.shadowColor = "#ffe27a";
          ctx.shadowBlur = 12;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#10202b";
        ctx.font = "bold 13px Vazirmatn";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.a.el, p.x, p.y);
      })
        ;
    }
    function saveState() {
      history.push({ atoms: atoms.map(a => ({ ...a })), bonds: bonds.map(b => ({ ...b })), preset: currentPreset });
      if (history.length > 30) history.shift();
      $("undoMolecule").disabled = false;
    }
    function undo() {
      const s = history.pop();
      if (!s) return;
      atoms = s.atoms;
      bonds = s.bonds;
      selectedAtoms = [];
      currentPreset = s.preset;
      document.querySelectorAll("[data-preset]").forEach(b => b.classList.toggle("active", b.dataset.preset === currentPreset));
      $("undoMolecule").disabled = history.length === 0;
      refresh("آخرین تغییر برگردانده شد.");
    }
    function formula() {
      let counts = {};
      atoms.forEach(a => counts[a.el] = (counts[a.el] || 0) + 1);
      let order = Object.keys(counts).sort((a, b) => a === "C" ? -1 : b === "C" ? 1 : a === "H" ? -1 : b === "H" ? 1 : a.localeCompare(b));
      return order.map(k => k + (counts[k] > 1 ? counts[k] : "")).join("") || "—";
    }
    const commonValence = { H: 1, B: 3, C: 4, N: 3, O: 2, F: 1, Si: 4, Cl: 1, Br: 1, I: 1 };
    function bondCounts() {
      return atoms.map((a, i) => bonds.reduce((sum, b) => sum + (b.a === i || b.b === i ? b.order : 0), 0));
    }
    function renderValence() {
      const counts = bondCounts();
      let excess = 0;
      const chips = atoms.map((a, i) => {
        const n = counts[i], limit = commonValence[a.el];
        if (limit === undefined) return '<span class="lp-valence-chip neutral">' + (i + 1) + '. ' + a.el + ' · ' + fa(n) + ' پیوند</span>';
        if (n > limit) {
          excess++;
          return '<span class="lp-valence-chip warning">' + (i + 1) + '. ' + a.el + ' · ' + fa(n) + '/' + fa(limit) + '</span>';
        }
        return '<span class="lp-valence-chip">' + (i + 1) + '. ' + a.el + ' · ' + fa(n) + '/' + fa(limit) + '</span>';
      }).join("");
      const panel = $("valencePanel");
      panel.innerHTML = '<b>بررسی پیوندها</b><div class="lp-valence-list">' +
        (chips || '<span class="lp-valence-empty">برای شروع، یک نمونه انتخاب یا اتم اضافه کن.</span>') +
        '</div><p class="' +
        (excess ? "warning-text" : "") +
        '">' +
        (excess ? "هشدار: تعداد پیوند ثبت‌شده برای " + fa(excess) + " اتم از ظرفیت رایجِ درنظرگرفته‌شده بیشتر است." : "تعداد پیوندهای ثبت‌شده برای عناصرِ دارای مقدار مرجع از حد رایج بیشتر نیست.") +
        '</p>';
    }
    function refresh(message) {
      let opts = atoms.map((a, i) => '<option value="' + i + '">اتم ' + (i + 1) + ' · ' + a.el + '</option>').join("");
      ["bondA", "bondB", "removeAtom"].forEach(id => $(id).innerHTML = opts);
      if (atoms.length > 1) $("bondB").selectedIndex = 1;
      $("atomInventory").innerHTML = atoms.map((a, i) => '<span class="lp-chip">' + (i + 1) + '. ' + a.el + '</span>').join("") || "هنوز اتمی اضافه نشده است.";
      renderValence();
      $("builderFormula").textContent = formula();
      $("moleculeCount").textContent = fa(atoms.length);
      $("moleculeStatus").textContent = message || atoms.length + " اتم و " + bonds.length + " پیوند در مدل وجود دارد.";
      $("connectSelected").disabled = selectedAtoms.length !== 2;
      $("deleteSelected").disabled = selectedAtoms.length !== 1;
      $("selectionHint").textContent = selectedAtoms.length === 0 ? "روی یک اتم و سپس اتم دوم بزن؛ بعد اتصال را ثبت کن." : selectedAtoms.length === 1 ? "اتم " + (selectedAtoms[0] + 1) + " انتخاب شد؛ اتم دوم را هم انتخاب کن." : "اتم‌های " + (selectedAtoms[0] + 1) + " و " + (selectedAtoms[1] + 1) + " انتخاب شدند.";
      draw();
    }
    function add(el, auto = true) {
      let i = atoms.length, a = i * 2.35;
      atoms.push({
        el,
        x: i ? Math.cos(a) * 1.25 : 0,
        y: i ? Math.sin(a) * 1.1 : 0,
        z: i ? Math.sin(a * .7) * .7 : 0
      });
      if (auto && i > 0) bonds.push({ a: i - 1, b: i, order: 1 });
      refresh("اتم " + el + " اضافه شد" + (i ? " و به اتم قبلی وصل شد." : "؛ حالا اتم بعدی را اضافه کن."));
    }
    function preset(name) {
      atoms = [];
      bonds = [];
      selectedAtoms = [];
      currentPreset = name;
      const defs = {
        water: [["O", 0, 0, 0], ["H", -1, .55, 0], ["H", 1, .55, 0]],
        co2: [["C", 0, 0, 0], ["O", -1.4, 0, 0], ["O", 1.4, 0, 0]],
        methane: [["C", 0, 0, 0], ["H", 0, 1.3, 0], ["H", 1.2, -.6, 0], ["H", -1.2, -.6, 0], ["H", 0, 0, 1.3]],
        ammonia: [["N", 0, 0, 0], ["H", 0, 1.2, 0], ["H", -1, -.6, 0], ["H", 1, -.6, 0]],
        oxygen: [["O", -.65, 0, 0], ["O", .65, 0, 0]],
        nitrogen: [["N", -.65, 0, 0], ["N", .65, 0, 0]]
      };
      if (name === "empty") {
        refresh("بوم خالی آماده است؛ عنصر دلخواهت را انتخاب کن.");
        document.querySelectorAll("[data-preset]").forEach(b => b.classList.toggle("active", b.dataset.preset === name));
        return;
      }
      (defs[name] || defs.water).forEach(([el, x, y, z]) => atoms.push({ el, x, y, z }));
      for (let i = 1; i < atoms.length; i++)bonds.push({ a: 0, b: i, order: name === "co2" || name === "oxygen" ? 2 : name === "nitrogen" ? 3 : 1 });
      refresh("نمونه بارگذاری شد. می‌توانی اتم‌های بیشتری اضافه کنی یا پیوندها را تغییر بدهی.");
      document.querySelectorAll("[data-preset]").forEach(b => b.classList.toggle("active", b.dataset.preset === name))
        ;
    }
    document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
      saveState();
      preset(b.dataset.preset);
    }));
    $("addAtom").addEventListener("click", () => {
      saveState();
      currentPreset = "";
      document.querySelectorAll("[data-preset]").forEach(b => b.classList.remove("active"));
      add($("atomElement").value);
    });
    $("addBond").addEventListener("click", () => {
      let a = +$("bondA").value, b = +$("bondB").value;
      if (a === b || !atoms.length) {
        $("moleculeStatus").textContent = "برای پیوند، دو اتم متفاوت انتخاب کن.";
        return;
      }
      saveState();
      let found = bonds.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
      if (found) found.order = +$("bondOrder").value; else bonds.push({ a, b, order: +$("bondOrder").value });
      refresh("پیوند انتخاب‌شده ثبت شد.");
    });
    $("deleteAtom").addEventListener("click", () => {
      if (!atoms.length) return;
      let n = +$("removeAtom").value;
      if (!Number.isInteger(n) || n < 0 || n >= atoms.length) return;
      saveState();
      atoms.splice(n, 1);
      currentPreset = "";
      document.querySelectorAll("[data-preset]").forEach(b => b.classList.remove("active"));
      bonds = bonds.filter(b => b.a !== n && b.b !== n).map(b => ({ a: b.a > n ? b.a - 1 : b.a, b: b.b > n ? b.b - 1 : b.b, order: b.order }));
      refresh("اتم انتخاب‌شده حذف شد.");
    });
    $("clearMolecule").addEventListener("click", () => {
      saveState();
      preset("empty");
    });
    $("undoMolecule").addEventListener("click", undo);
    $("connectSelected").addEventListener("click", () => {
      if (selectedAtoms.length !== 2) return;
      let [a, b] = selectedAtoms;
      saveState();
      let found = bonds.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
      if (found) found.order = +$("selectedBondOrder").value; else bonds.push({ a, b, order: +$("selectedBondOrder").value });
      selectedAtoms = [];
      refresh("پیوند میان دو اتم انتخاب‌شده ساخته شد.");
    });
    $("deleteSelected").addEventListener("click", () => {
      if (selectedAtoms.length !== 1) return;
      let n = selectedAtoms[0];
      saveState();
      atoms.splice(n, 1);
      bonds = bonds.filter(b => b.a !== n && b.b !== n).map(b => ({ a: b.a > n ? b.a - 1 : b.a, b: b.b > n ? b.b - 1 : b.b, order: b.order }));
      selectedAtoms = [];
      currentPreset = "";
      document.querySelectorAll("[data-preset]").forEach(b => b.classList.remove("active"));
      refresh("اتم انتخاب‌شده حذف شد.");
    });
    $("exportMolecule").addEventListener("click", () => {
      if (!atoms.length) {
        $("moleculeStatus").textContent = "ابتدا یک مدل بساز تا بتوانی تصویرش را ذخیره کنی.";
        return;
      }
      const out = document.createElement("canvas");
      out.width = cv.width;
      out.height = cv.height;
      const ox = out.getContext("2d");
      ox.fillStyle = "#0b1d2a";
      ox.fillRect(0, 0, out.width, out.height);
      ox.drawImage(cv, 0, 0);
      out.toBlob(blob => {
        if (!blob) {
          $("moleculeStatus").textContent = "ساخت تصویر ممکن نشد؛ دوباره تلاش کن.";
          return;
        }
        const url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url;
        a.download = "mendeleev-molecule-" + formula() + ".png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        $("moleculeStatus").textContent = "تصویر مدل به‌صورت PNG آماده شد.";
      }, "image/png");
    });
    cv.addEventListener("pointerdown", e => {
      drag = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener("pointermove", e => {
      if (!drag) return;
      let dx = e.clientX - drag.lastX, dy = e.clientY - drag.lastY;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
      if (drag.moved) {
        yaw += dx * .01;
        pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * .01));
        draw();
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    });
    cv.addEventListener("pointerup", e => {
      if (!drag) return;
      const wasTap = !drag.moved;
      drag = null;
      if (wasTap && atoms.length) {
        let rect = cv.getBoundingClientRect();
        let w = rect.width;
        let h = Math.max(280, Math.min(420, rect.width * .52));
        let x = e.clientX - rect.left;
        let y = e.clientY - rect.top;
        let pts = projectPoints(w, h);
        let scale = Math.min(90, w / (atoms.length > 5 ? atoms.length * 1.6 : 5));
        let hit = pts.map(p => ({ ...p, d: Math.hypot(p.x - x, p.y - y) })).filter(p => p.d < Math.max(20, Math.min(25, scale * .27) + 7)).sort((a, b) => a.d - b.d)[0];
        if (hit) {
          if (selectedAtoms.length === 0 || selectedAtoms.length === 2) selectedAtoms = [hit.i]; else if (selectedAtoms[0] !== hit.i) selectedAtoms.push(hit.i); else selectedAtoms = [];
          refresh("انتخاب اتم‌ها به‌روزرسانی شد.");
        }
      }
    });
    cv.addEventListener("pointercancel", () => drag = null);
    window.addEventListener("resize", draw);
    preset("water");
  }
  if (page === "spectrum") {
    const refs = {
      H: [[410, 1], [434, 2], [486, 2], [656, 3]],
      He: [[402, 1], [447, 2], [471, 1], [492, 2], [502, 2], [588, 3], [668, 2]],
      Ne: [[585, 3], [594, 2], [603, 3], [614, 2], [622, 3], [633, 3], [640, 2], [651, 3], [660, 2], [693, 2]],
      Hg: [[405, 2], [436, 3], [546, 3], [577, 2], [579, 2]],
      Na: [[589, 3], [590, 3]],
      Li: [[411, 1], [460, 1], [610, 2], [671, 2]],
      Ar: [[415, 1], [427, 1], [696, 3]]
    };
    let custom = {}, sel = $("spectralElement"), search = $("elementSearch");
    function fill(filter = "") {
      let prev = sel.value;
      sel.innerHTML = elements.filter(([s, n]) => (s + " " + n).toLowerCase().includes(filter.toLowerCase())).map(([s, n]) => '<option value="' + s + '">' + n + " · " + s + "</option>").join("");
      if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
    }
    function draw() {
      let s = sel.value;
      let lines = [...(refs[s] || []), ...(custom[s] || [])];
      let name = elements.find(x => x[0] === s)?.[1] || s;
      $("spectrumTitle").textContent = "طیف نشری " + name;
      $("spectrumInfo").textContent = refs[s] ? "چند خط مرئی شاخص به‌صورت نمونهٔ آموزشی نمایش داده شده‌اند؛ این فهرست طیف کامل یا دادهٔ مرجع آزمایشگاهی نیست." : "برای این عنصر دادهٔ آماده در این نسخه نداریم؛ می‌توانی طول موج‌های خودت را به‌صورت خطوط سفارشی وارد کنی.";
      $("spectrumStatus").textContent = lines.length ? "تعداد خطوط نمایش‌داده‌شده: " + lines.length : "هنوز خطی ثبت نشده است.";
      $("spectrumBand").innerHTML = lines.map(([nm, int]) => {
        let hue = Math.max(0, Math.min(270, (700 - nm) / 320 * 270));
        return '<i style="left:' +
          ((nm - 380) / 320 * 100) +
          '%;background:hsl(' +
          hue +
          ' 95% 65%);color:hsl(' +
          hue +
          ' 95% 65%);opacity:' +
          (0.4 + int * .2) +
          ';width:' +
          (int === 3 ? 4 : 2) +
          'px"></i>';
      }).join("");
      let own = custom[s] || [];
      $("customLinesList").innerHTML = own.map((l, i) => '<span class="lp-chip">' + l[0] + ' nm <button data-remove="' + i + '">×</button></span>').join("") || "خط سفارشی ثبت نشده است.";
      $("customLinesList").querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
        own.splice(+b.dataset.remove, 1);
        draw();
      }));
    }
    fill();
    sel.addEventListener("change", draw);
    search.addEventListener("input", () => fill(search.value));
    $("addSpectralLine").addEventListener("click", () => {
      let nm = +$("lineWavelength").value, int = +$("lineIntensity").value;
      if (nm < 380 || nm > 700 || !Number.isFinite(nm)) {
        $("spectrumStatus").textContent = "طول موج باید بین ۳۸۰ تا ۷۰۰ نانومتر باشد.";
        return;
      }
      custom[sel.value] = custom[sel.value] || [];
      custom[sel.value].push([nm, int]);
      draw();
    });
    $("clearCustomLines").addEventListener("click", () => {
      custom[sel.value] = [];
      draw();
    });
    draw();
  }
  if (page === "solution") {
    function ph(v) {
      v = +v;
      $("phValue").textContent = fa(v);
      $("phKind").textContent = v < 6.95 ? "اسیدی" : v > 7.05 ? "بازی" : "خنثی";
      $("phExplain").textContent = v < 6.95 ? "در این مدل، pH کمتر از ۷ نشان‌دهندهٔ اسیدی بودن محلول است." : v > 7.05 ? "در این مدل، pH بیشتر از ۷ نشان‌دهندهٔ بازی بودن محلول است." : "در دمای ۲۵ درجهٔ سلسیوس، pH برابر ۷ خنثی در نظر گرفته می‌شود.";
      let hue = 280 - v * 20;
      $("phLiquid").style.background = "hsl(" + hue + " 72% 52%)";
      $("phMarker").style.right = (v / 14 * 100) + "%";
    }
    $("phRange").addEventListener("input", e => ph(e.target.value));
    document.querySelectorAll("[data-ph-value]").forEach(b => b.addEventListener("click", () => {
      $("phRange").value = b.dataset.phValue;
      ph(b.dataset.phValue);
    }));
    ph(7);
    const c = $("crystalCanvas"), ctx = c.getContext("2d");
    function crystal() {
      let w = c.clientWidth || 650, h = 350;
      c.width = w * devicePixelRatio;
      c.height = h * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      let a = +$("crystalAngle").value * Math.PI / 180, verts = [];
      for (let x of [-1, 1]) for (let y of [-1, 1]) for (let z of [-1, 1]) verts.push([x, y, z]);
      let proj = p => {
        let [x, y, z] = p;
        let xx = x * Math.cos(a) - z * Math.sin(a);
        let zz = x * Math.sin(a) + z * Math.cos(a);
        let yy = y * .82 - zz * .35;
        return [w / 2 + xx * 100, h / 2 - yy * 100, zz];
      };
      let pts = verts.map(proj);
      let edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
      ctx.strokeStyle = "#56dce9";
      ctx.lineWidth = 2;
      edges.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.stroke();
      });
      let k = $("crystalType").value, arr = verts.slice();
      if (k === "bcc") arr.push([0, 0, 0]);
      if (k === "fcc") arr = arr.concat([[0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]]);
      arr.map(proj).sort((x, y) => x[2] - y[2]).forEach(p => {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 8, 0, Math.PI * 2);
        ctx.fillStyle = "#55e7b8";
        ctx.shadowColor = "#55e7b8";
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      let d = {
        sc: ["مکعبی ساده", "ذرات فقط در هشت رأس سلول قرار دارند.", 1],
        bcc: ["مکعبی مرکزپر", "یک ذره در مرکز و هشت ذره در رأس‌ها قرار دارند.", 2],
        fcc: ["مکعبی وجوه‌پر", "ذرات در رأس‌ها و مرکز هر شش وجه قرار دارند.", 4]
      }[k];
      $("crystalTitle").textContent = d[0];
      $("crystalDesc").textContent = d[1];
      $("crystalCount").textContent = "تعداد مؤثر ذره در سلول واحد: " + fa(d[2]);
    }
    $("crystalAngle").addEventListener("input", crystal);
    $("crystalType").addEventListener("change", crystal);
    window.addEventListener("resize", crystal);
    crystal();
  }
  if (page === "practice") {
    const qs = [
      ["کدام ذره بار منفی دارد؟", ["پروتون", "نوترون", "الکترون", "هسته"], 2, "الکترون بار منفی دارد."],
      [
        "عدد اتمی برابر تعداد کدام ذره است؟",
        ["نوترون", "پروتون", "نوکلئون", "لایه‌ها"],
        1,
        "عدد اتمی تعداد پروتون‌های هسته است."
      ],
      ["هندسهٔ CO₂ چیست؟", ["خمیده", "هرمی", "چهاروجهی", "خطی"], 3, "مدل سادهٔ CO₂ خطی است."],
      [
        "pH کمتر از ۷ نشان‌دهندهٔ چیست؟",
        ["اسیدی", "بازی", "خنثی", "فلزی"],
        0,
        "در دمای ۲۵ درجه، pH کمتر از ۷ اسیدی است."
      ],
      [
        "آزمایش ورقهٔ طلا چه چیزی را نشان داد؟",
        ["وجود هسته", "کشف نوترون", "تراز بور", "کشف الکترون"],
        0,
        "پراکندگی آلفا شواهد وجود هسته را فراهم کرد."
      ]
    ];
    let qi = 0, score = 0, answered = false;
    function showQ() {
      let q = qs[qi];
      $("quizMeta").textContent = "سؤال " + fa(qi + 1) + " از " + fa(qs.length);
      $("quizQuestion").textContent = q[0];
      $("quizOptions").innerHTML = q[1].map((x, i) => '<button data-q="' + i + '">' + x + '</button>').join("");
      $("quizFeedback").textContent = "";
      $("quizNext").disabled = true;
      $("quizOptions").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        let n = +b.dataset.q;
        if (n === q[2]) score++;
        $("quizOptions").querySelectorAll("button").forEach((x, i) => {
          x.disabled = true;
          if (i === q[2]) x.classList.add("correct"); else if (i === n) x.classList.add("wrong");
        });
        $("quizFeedback").textContent = (n === q[2] ? "پاسخ درست است. " : "پاسخ درست نبود. ") + q[3];
        $("quizNext").disabled = false;
      }));
    }
    $("quizNext").addEventListener("click", () => {
      if (qi === qs.length - 1) {
        $("quizScore").textContent = "نتیجه: " + fa(score) + " از " + fa(qs.length);
        qi = 0;
        score = 0;
        $("quizNext").textContent = "شروع دوباره";
      } else qi++;
      answered = false;
      showQ();
    });
    showQ();
    const cards = [
      ["عدد اتمی", "تعداد پروتون‌های هستهٔ اتم."],
      ["ایزوتوپ", "اتم‌های یک عنصر با تعداد پروتون برابر و تعداد نوترون متفاوت."],
      ["مول", "واحد مقدار ماده؛ یک مول تقریباً ۶٫۰۲۲×۱۰²³ ذره دارد."],
      ["پیوند کووالانسی", "پیوندی که در آن اتم‌ها جفت الکترون به اشتراک می‌گذارند."],
      ["کاتالیزگر", "ماده‌ای که سرعت واکنش را تغییر می‌دهد و مصرف خالص نمی‌شود."]
    ];
    let fi = 0;
    function flash() {
      $("flashFront").textContent = cards[fi][0];
      $("flashBack").textContent = cards[fi][1];
      $("flashBack").hidden = true;
      $("flashFlip").textContent = "نمایش پاسخ";
    }
    $("flashFlip").addEventListener("click", () => {
      $("flashBack").hidden = !$("flashBack").hidden;
      $("flashFlip").textContent = $("flashBack").hidden ? "نمایش پاسخ" : "پنهان‌کردن پاسخ";
    });
    $("flashNext").addEventListener("click", () => {
      fi = (fi + 1) % cards.length;
      flash();
    });
    flash();
    document.querySelectorAll("[data-equation]").forEach(b => b.addEventListener("click", () => {
      $("equationInput").value = b.dataset.equation;
    }));
    function parse(f) {
      let o = {}, i = 0;
      while (i < f.length) {
        let m = f.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
        if (!m) return null;
        o[m[1]] = (o[m[1]] || 0) + +(m[2] || 1);
        i += m[0].length;
      }
      return Object.keys(o).length ? o : null;
    }
    function gcd(a, b) {
      return b ? gcd(b, a % b) : a;
    }
    $("balanceEquation").addEventListener("click", () => {
      let sides = $("equationInput").value.replace(/→/g, "->").split("->");
      if (sides.length !== 2) {
        $("balanceOutput").textContent = "از قالب A + B -> C استفاده کن.";
        return;
      }
      let L = sides[0].split("+").map(x => x.trim());
      let R = sides[1].split("+").map(x => x.trim());
      let fs = [...L, ...R].map(parse);
      if (fs.some(x => !x)) {
        $("balanceOutput").textContent = "فرمول‌ها را با نماد عنصر و عدد زیروند لاتین وارد کن. این نسخه فرمول‌های ساده را پشتیبانی می‌کند.";
        return;
      }
      let els = [...new Set(fs.flatMap(x => Object.keys(x)))], ans = null;
      function valid(c) {
        return els.every(e => fs.reduce((s, o, i) => s + (i < L.length ? 1 : -1) * o[e] * (c[i] || 1), 0) === 0);
      }
      let c = Array(fs.length).fill(1);
      function search(i, max) {
        if (ans) return;
        if (i === c.length) {
          if (valid(c) && c.some(x => x !== 1)) {
            let g = c.reduce((a, b) => gcd(a, b));
            ans = c.map(x => x / g);
          }
          return;
        }
        for (let n = 1; n <= max; n++) {
          c[i] = n;
          search(i + 1, max);
          if (ans) return;
        }
      }
      for (let m = 1; m <= 8 && !ans; m++)search(0, m);
      if (!ans) {
        $("balanceOutput").textContent = "با ضرایب کوچک پاسخ پیدا نشد؛ ممکن است واکنش پیچیده یا فرمول نامعتبر باشد.";
        return;
      }
      let out = L.map((x, i) => (ans[i] === 1 ? "" : ans[i] + " ") + x).join(" + ") +
        " → " +
        R.map((x, i) => (ans[i + L.length] === 1 ? "" : ans[i + L.length] + " ") + x).join(" + ");
      $("balanceOutput").textContent = out;
    });
    $("calculateMoles").addEventListener("click", () => {
      let m = +$("sampleMass").value, M = +$("molarMass").value;
      if (m < 0 || M <= 0 || !Number.isFinite(m) || !Number.isFinite(M)) {
        $("moleOutput").textContent = "جرم و جرم مولی معتبر وارد کن.";
        return;
      }
      let n = m / M;
      $("moleOutput").textContent = "n = " + fa(n) + " mol · تعداد ذرات تقریبی: " + fa(n * 6.02214076e23);
    })
      ;
  }
})();
