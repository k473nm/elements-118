(() => {
  const elements = window.ELEMENTS || [], details = window.ELEMENT_DETAILS || {};
  const $ = window.MendeleevCore.byId;
  const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const norm = s => String(s).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200f\u202a-\u202e]/g, "").trim().toLowerCase();
  const byNumber = new Map(elements.map(e => [e.number, e]));
  const escape = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function mass(e) {
    const n = parseFloat(String(e.mass).replace(/[\[\]]/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  function selectOptions() {
    return elements.map(e => '<option value="' + e.number + '">' + fa(e.number) + ' · ' + e.name + ' (' + e.symbol + ')</option>').join("");
  }
  $("compareA").innerHTML = selectOptions();
  $("compareB").innerHTML = selectOptions();
  $("compareA").value = "1";
  $("compareB").value = "8";
  const props = [
    ["جرم اتمی (u)", e => mass(e)],
    ["چگالی (g/cm³)", e => details[e.number]?.density],
    ["الکترونگاتیوی پاولینگ", e => details[e.number]?.electronegativity],
    ["انرژی یونش نخست (kJ/mol)", e => details[e.number]?.ionizationEnergies?.[0]],
    [
      "نقطهٔ ذوب (°C)",
      e => Number.isFinite(details[e.number]?.meltingPointK) ? details[e.number].meltingPointK - 273.15 : null
    ],
    [
      "نقطهٔ جوش (°C)",
      e => Number.isFinite(details[e.number]?.boilingPointK) ? details[e.number].boilingPointK - 273.15 : null
    ]
  ];
  function fmt(v) {
    return v === null || v === undefined || !Number.isFinite(Number(v)) ? "داده موجود نیست" : Number(v).toLocaleString("en-US", { maximumFractionDigits: 4 });
  }
  function renderCompare() {
    const a = byNumber.get(Number($("compareA").value)), b = byNumber.get(Number($("compareB").value));
    $("compareResult").innerHTML = '<div class="compare-head"><span>ویژگی</span><span>' +
      escape(a.name) +
      ' · ' +
      a.symbol +
      '</span><span>' +
      escape(b.name) +
      ' · ' +
      b.symbol +
      '</span></div>' +
      props.map(([label, get]) => '<div class="compare-row"><span>' + label + '</span><b>' + fmt(get(a)) + '</b><b>' + fmt(get(b)) + '</b></div>').join("");
  }
  $("compareA").addEventListener("change", renderCompare);
  $("compareB").addEventListener("change", renderCompare);
  renderCompare();
  function parseFormula(formula) {
    const digits = {
      "۰": "0",
      "۱": "1",
      "۲": "2",
      "۳": "3",
      "۴": "4",
      "۵": "5",
      "۶": "6",
      "۷": "7",
      "۸": "8",
      "۹": "9",
      "٠": "0",
      "١": "1",
      "٢": "2",
      "٣": "3",
      "٤": "4",
      "٥": "5",
      "٦": "6",
      "٧": "7",
      "٨": "8",
      "٩": "9",
      "₀": "0",
      "₁": "1",
      "₂": "2",
      "₃": "3",
      "₄": "4",
      "₅": "5",
      "₆": "6",
      "₇": "7",
      "₈": "8",
      "₉": "9"
    };
    const s = String(formula).replace(/[۰-۹٠-٩₀-₉]/g, ch => digits[ch]).replace(/\s+/g, "");
    let i = 0;
    function readNumber() {
      const begin = i;
      while (i < s.length && /[0-9]/.test(s[i])) i++;
      if (begin === i) return 1;
      const n = Number(s.slice(begin, i));
      if (!Number.isSafeInteger(n) || n < 1 || n > 1000000) throw Error("زیروند باید عدد صحیح مثبت باشد.");
      return n;
    }
    function group(stop) {
      const counts = Object.create(null);
      while (i < s.length && s[i] !== stop) {
        if (s[i] === "(" || s[i] === "[") {
          const close = s[i] === "(" ? ")" : "]";
          i++;
          const inner = group(close);
          if (s[i] !== close) throw Error("پرانتز یا کروشهٔ بسته نشده است.");
          i++;
          const multiplier = readNumber();
          for (const sym in inner) counts[sym] = (counts[sym] || 0) + inner[sym] * multiplier;
        } else if (/[A-Z]/.test(s[i])) {
          let symbol = s[i++];
          if (i < s.length && /[a-z]/.test(s[i])) symbol += s[i++];
          if (!elements.some(el => el.symbol === symbol)) throw Error("نماد عنصر «" + symbol + "» در جدول پیدا نشد.");
          counts[symbol] = (counts[symbol] || 0) + readNumber();
        } else if (s[i] === ")" || s[i] === "]") {
          throw Error("پرانتز یا کروشهٔ اضافی وجود دارد.");
        } else {
          throw Error("فرمول در بخش «" + s.slice(i) + "» قابل تشخیص نیست. نمادها را با حروف لاتین وارد کن.");
        }
      }
      if (!Object.keys(counts).length) throw Error("گروه شیمیایی نمی‌تواند خالی باشد.");
      return counts;
    }
    if (!s) throw Error("ابتدا فرمول شیمیایی را وارد کن.");
    const result = group(null);
    if (i !== s.length) throw Error("ساختار فرمول کامل نیست.");
    return result;
  }
  function calculate() {
    try {
      const formula = $("formulaInput").value.trim(), counts = parseFormula(formula);
      let total = 0;
      const parts = Object.entries(counts).map(([sym, n]) => {
        const el = elements.find(e => e.symbol === sym), m = mass(el);
        if (m === null) throw Error("جرم اتمی " + sym + " در داده‌ها موجود نیست.");
        const sub = m * n;
        total += sub;
        return '<span>' + sym + ' × ' + fa(n) + ' = ' + fmt(sub) + '</span>';
      });
      $("molarResult").innerHTML = '<strong>جرم مولی تقریبی: ' +
        fmt(total) +
        ' g/mol</strong><div class="formula-breakdown">' +
        parts.join("") +
        '</div><small>برای عناصر دارای جرم اتمی داخل کروشه، از عدد جرمی نماینده استفاده شده است.</small>';
    } catch (err) {
      $("molarResult").textContent = err.message;
    }
  }
  $("calculateMass").addEventListener("click", calculate);
  $("formulaInput").addEventListener("keydown", e => {
    if (e.key === "Enter") calculate();
  });
  function findElement(q) {
    const v = norm(q);
    if (!v) return null;
    if (/^\d{1,3}$/.test(v)) {
      const n = Number(v);
      if (n >= 1 && n <= 118) return byNumber.get(n) || null;
    }
    return elements.find(e => norm(e.name) === v || norm(e.en) === v || norm(e.symbol) === v) || null;
  }
  function lookup() {
    const input = $("elementLookup"), output = $("electronResult");
    const e = findElement(input.value);
    if (!e) {
      output.textContent = "عنصری با این نام، نماد یا عدد اتمی پیدا نشد. مثلاً Fe، آهن یا ۲۶ را امتحان کن.";
      return;
    }
    const d = details[String(e.number)] || details[e.number] || {};
    const config = d.electronConfigurationSemantic || d.electronConfiguration;
    const shellText = Array.isArray(d.shells) && d.shells.length ? d.shells.map(fa).join("، ") : "دادهٔ آرایش لایه‌ای موجود نیست";
    output.innerHTML = '<strong>' +
      escape(e.name) +
      ' (' +
      e.symbol +
      ') · عدد اتمی ' +
      fa(e.number) +
      '</strong><code dir="ltr">' +
      escape(config || "آرایش الکترونی در داده‌ها موجود نیست") +
      '</code><div>آرایش لایه‌ای: ' +
      shellText +
      '</div><small>پیکربندی حالت پایه؛ برای برخی عناصر سنگین، مقدار ممکن است پیش‌بینی‌شده باشد.</small>';
  }
  $("lookupElement").addEventListener("click", lookup);
  $("elementLookup").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      lookup();
    }
  });
  const trendDefs = {
    electronegativity: { get: e => details[e.number]?.electronegativity, label: "الکترونگاتیوی" },
    ionization: { get: e => details[e.number]?.ionizationEnergies?.[0], label: "انرژی یونش" },
    density: { get: e => details[e.number]?.density, label: "چگالی" },
    melting: {
      get: e => Number.isFinite(details[e.number]?.meltingPointK) ? details[e.number].meltingPointK - 273.15 : null,
      label: "نقطهٔ ذوب"
    },
    boiling: {
      get: e => Number.isFinite(details[e.number]?.boilingPointK) ? details[e.number].boilingPointK - 273.15 : null,
      label: "نقطهٔ جوش"
    }
  };
  function renderTrend() {
    const def = trendDefs[$("trendProperty").value];
    const values = elements.map(e => def.get(e)).filter(v => Number.isFinite(v));
    const min = values.length ? Math.min(...values) : 0;
    const max = values.length ? Math.max(...values) : 0;
    const range = max - min || 1;
    $("trendGrid").innerHTML = elements.map(e => {
      const v = def.get(e);
      const valid = Number.isFinite(v);
      const pct = valid ? (v - min) / range : 0;
      const alpha = .12 + pct * .78;
      const row = e.period;
      const col = e.group;
      return '<button type="button" class="trend-cell ' +
        (valid ? "" : "unknown") +
        '" style="grid-column:' +
        col +
        ';grid-row:' +
        row +
        ';' +
        (valid ? '--trend-alpha:' + alpha.toFixed(2) + ';' : '') +
        '" title="' +
        escape(e.name) +
        ': ' +
        (valid ? fmt(v) : "بدون داده") +
        '" aria-label="' +
        escape(e.name) +
        ' ' +
        (valid ? fmt(v) : "بدون داده") +
        '"><small>' +
        fa(e.number) +
        '</small><b>' +
        escape(e.symbol) +
        '</b></button>';
    }).join("");
    $("trendGrid").querySelectorAll(".trend-cell").forEach((button, index) => {
      const element = elements[index], value = def.get(element);
      button.addEventListener("click", () => {
        $("trendSelection").textContent = element.name +
          " (" +
          element.symbol +
          ") · " +
          def.label +
          ": " +
          (Number.isFinite(value) ? fmt(value) : "داده‌ای برای این ویژگی ثبت نشده است.");
      });
    });
  }
  $("trendProperty").addEventListener("change", renderTrend);
  renderTrend();
})();
