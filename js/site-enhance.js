(() => {
  "use strict";
  if (window.__mendeleevEnhance) return;
  window.__mendeleevEnhance = true;

  const $ = (id) => document.getElementById(id);
  const fa = (n, d = 2) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return "—";
    return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: d }).format(num);
  };
  const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- Page catalog (used by search + favorites) ---------- */
  const PAGES = [
    ["index.html", "جدول تناوبی", "کاوش ۱۱۸ عنصر"],
    ["tools.html", "ابزارهای علمی", "مقایسه، جرم مولی، آرایش الکترونی، روندها"],
    ["atom-studio.html", "استودیوی اتم", "مدل‌های اتمی سه‌بعدی"],
    ["lab.html", "مرکز آزمایشگاه", "همهٔ شبیه‌سازها و آموزش‌ها"],
    ["data-lab.html", "تحلیل داده", "جدول داده، نمودار و CSV"],
    ["reactions.html", "واکنش و استوکیومتری", "مول، جرم، رقت، واکنش‌دهندهٔ محدودکننده"],
    ["titration.html", "تیتراسیون اسید-باز", "منحنی pH و شناساگر"],
    ["gases.html", "قوانین گازها", "بویل، شارل، گی-لوساک، گاز ایده‌آل"],
    ["electrochem.html", "الکتروشیمی", "سلول گالوانی و پتانسیل استاندارد"],
    ["thermo.html", "ترمودینامیک شیمیایی", "ΔH، ΔS، ΔG"],
    ["kinetics.html", "سرعت واکنش و تعادل", "مرتبهٔ واکنش، Kc، لوشاتلیه"],
    ["bonding.html", "پیوند و شکل مولکول", "VSEPR، زاویهٔ پیوند، نیروهای بین‌مولکولی"],
    ["spectra.html", "طیف‌سنجی و کروماتوگرافی", "IR، NMR، جرم‌سنجی، Rf"],
    ["nuclear.html", "رادیواکتیویته", "نیمه‌عمر و واپاشی"],
    ["organic.html", "شیمی آلی", "گروه‌های عاملی، هیدروکربن‌ها، پلیمرها"],
    ["practice.html", "آزمون و فلش‌کارت", "تمرین، موازنه و کارت مرور"],
    ["history-lab.html", "تاریخ اتم", "دالتون تا بور"],
    ["molecule-studio.html", "استودیوی مولکول", "ساخت و چرخش مولکول"],
    ["spectrum-lab.html", "طیف نشری", "خطوط نشری عناصر"],
    ["solution-lab.html", "محلول و بلور", "pH و سلول واحد"],
    ["earth-lab.html", "علوم زمین", "صفحه‌های زمین‌ساختی و سنگ‌ها"],
    ["geology-guide.html", "دانشنامهٔ زمین‌شناسی", "کانی‌ها، سنگ‌ها و چرخهٔ سنگ"]
  ];

  /* ---------- Teacher guides ---------- */
  const GUIDES = {
    "index.html": {
      title: "جدول تناوبی",
      goals: ["یافتن عنصر با نام، نماد یا عدد اتمی", "شناخت دسته‌ها و دوره‌ها", "خواندن کارت جزئیات عنصر"],
      steps: ["روی یک خانه کلیک کن و کارت جزئیات را بخوان.", "با فیلترها فقط یک دسته (مثلاً گاز نجیب) را نشان بده.", "عدد اتمی، جرم اتمی و آرایش الکترونی را مقایسه کن.", "با «عنصر تصادفی» یک عنصر ناشناخته را بررسی کن."],
      tip: "خانه‌هایی که کنار هم در یک ستون‌اند، الکترون‌های لایهٔ آخر مشابهی دارند.",
      questions: [["کدام عنصرها گاز نجیب‌اند؟", "ستون ۱۸: He، Ne، Ar، Kr، Xe، Rn و Og."], ["تفاوت فلز و نافلز را از جدول چطور پیدا کنیم؟", "با فیلتر «نافلز» و «فلز قلیایی» و مقایسهٔ الکترونگاتیوی."]]
    },
    "tools.html": {
      title: "ابزارهای علمی",
      goals: ["محاسبهٔ جرم مولی", "مقایسهٔ دو عنصر", "دیدن الگوی روندهای تناوبی"],
      steps: ["دو عنصر را در بخش مقایسه بگذار.", "فرمول مثل Ca(OH)2 را وارد کن و جرم مولی را ببین.", "ویژگی تناوبی را عوض کن و جهت تغییر را در جدول ببین."],
      tip: "در یک دوره از چپ به راست، الکترونگاتیوی و انرژی یونش معمولاً زیاد می‌شود.",
      questions: [["جرم مولی آب چقدر است؟", "H2O: ۲(۱٫۰۰۸)+۱۵٫۹۹۹ ≈ ۱۸٫۰۱۵ g/mol"], ["قوی‌ترین الکترونگاتیوی متعلق به کدام عنصر است؟", "فلوئور (F) با ۳٫۹۸ میل الکترونی."]]
    },
    "atom-studio.html": {
      title: "استودیوی اتم",
      goals: ["مقایسهٔ مدل‌های اتمی", "تغییر تعداد پروتون، نوترون و الکترون", "دیدن لایه‌های الکترونی"],
      steps: ["عنصر را انتخاب کن.", "یکی از مدل‌ها (بور، دالتون، تامسون، رادرفورد، کوانتومی) را بزن.", "نوترون‌ها را کم و زیاد کن و ببین ایزوتوپ چه فرقی دارد."],
      tip: "تغییر تعداد پروتون، عنصر را عوض می‌کند؛ تغییر نوترون فقط ایزوتوپ می‌سازد.",
      questions: [["اگر یک الکترون کم شود چه می‌شود؟", "یون مثبت (کاتیون) ایجاد می‌شود."], ["مدل اتم‌های سبک‌تر مثل کربن را چطور می‌بینیم؟", "با انتخاب عنصر از فهرست بالای صفحه."]]
    },
    "lab.html": {
      title: "مرکز آزمایشگاه",
      goals: ["پیدا کردن شبیه‌ساز مناسب", "کار با شبیه‌سازهای تعاملی", "یادآوری محدودیت مدل‌های آموزشی"],
      steps: ["از کتابخانهٔ کارت‌ها یک آزمایشگاه انتخاب کن.", "کنترل‌ها را تغییر بده و نتیجه را همان لحظه ببین.", "یادداشت محدودیت شبیه‌سازی را بخوان."],
      tip: "این محیط‌ها مدل آموزشی‌اند؛ جایگزین اندازه‌گیری واقعی نیستند.",
      questions: [["برای دیدن طیف عناصر کدام بخش را باز کنم؟", "بخش «آزمایشگاه طیف نشری» یا «طیف‌سنجی»."]]
    },
    "data-lab.html": {
      title: "تحلیل داده",
      goals: ["ورود داده و رسم نمودار", "محاسبهٔ میانگین و شیب خط روند", "خروجی گرفتن از داده"],
      steps: ["عنوان و متغیرها را پر کن.", "ردیف‌های داده را ویرایش کن و نمودار را به‌روز کن.", "نوع نمودار را عوض کن و CSV بگیر."],
      tip: "خط روند فقط خلاصهٔ ریاضی داده است و به‌تنهایی علت و معلول را ثابت نمی‌کند.",
      questions: [["اگر یک دادهٔ پرت اضافه کنم چه می‌شود؟", "میانگین و شیب می‌توانند تغییر زیادی کنند؛ با پراکندگی هم بررسی کن."]]
    },
    "reactions.html": {
      title: "واکنش و استوکیومتری",
      goals: ["تبدیل جرم به مول با فرمول", "محاسبهٔ رقت و غلظت مولی", "تشخیص واکنش‌دهندهٔ محدودکننده"],
      steps: ["فرمول را وارد کن و جرم مولی را ببین.", "برای رقت از C₁V₁=C₂V₂ استفاده کن.", "در شبیه‌ساز واکنش، جرم هر واکنش‌دهنده را بگذار و محدودکننده را ببین."],
      tip: "واکنش‌دهندهٔ محدودکننده کمترین نسبت «مول ÷ ضریب» را دارد.",
      questions: [["۱ mol از H2O چند گرم است؟", "با M≈۱۸ g/mol، تقریباً ۱۸ گرم."], ["چرا جرم محصول از جمع جرم واکنش‌دهنده‌ها بیشتر نیست؟", "پایستگی جرم؛ نسبت مولی و جرم مولی تعیین‌کننده‌اند."]]
    },
    "titration.html": {
      title: "تیتراسیون اسید-باز",
      goals: ["خواندن منحنی pH", "تشخیص نقطهٔ هم‌ارزی", "کار با شناساگرها"],
      steps: ["غلظت و حجم اسید و باز را مشخص کن.", "اسلایدر حجم باز را حرکت بده و pH را ببین.", "نوع شناساگر را عوض کن و رنگ را بررسی کن."],
      tip: "نقطهٔ هم‌ارزی جایی است که مول اسید و باز با هم برابر می‌شوند؛ شیب منحنی آنجا تند است.",
      questions: [["در تیتراسیون اسید قوی و باز قوی، pH هم‌ارزی چند است؟", "۷."], ["فنول‌فتالئین در چه محدوده‌ای صورتی می‌شود؟", "حوالی pH ۸٫۲ تا ۱۰."]]
    },
    "gases.html": {
      title: "قوانین گازها",
      goals: ["استفاده از قوانین بویل، شارل و گی-لوساک", "تبدیل دما به کلوین", "محاسبه با گاز ایده‌آل"],
      steps: ["قانون را انتخاب کن.", "مقادیر را وارد کن و مقدار مجهول را ببین.", "دما را به کلوین تبدیل کن (K = °C + ۲۷۳٫۱۵)."],
      tip: "در همهٔ قوانین گاز، دما باید بر حسب کلوین باشد.",
      questions: [["اگر حجم گاز در دمای ثابت نصف شود چه می‌شود؟", "فشار دو برابر می‌شود (بویل)."], ["۲ mol گاز در ۲۷۳ K و ۱ atm چه حجمی دارد؟", "حدود ۴۴٫۸ لیتر."]]
    },
    "electrochem.html": {
      title: "الکتروشیمی",
      goals: ["شناخت آند و کاتد", "محاسبهٔ E°cell", "خواندن جدول پتانسیل کاهش"],
      steps: ["دو نیم‌واکنش را انتخاب کن.", "کاتد = پتانسیل بالاتر؛ آند = پتانسیل پایین‌تر.", "E°cell را از اختلاف پتانسیل حساب کن."],
      tip: "E°cell مثبت یعنی واکنش خودبه‌خودی است.",
      questions: [["در سلول Zn/Cu کدام الکترود آند است؟", "روی (Zn) با پتانسیل کمتر."], ["E°cell مثبت چه معنایی دارد؟", "واکنش گالوانی خودبه‌خودی است."]]
    },
    "thermo.html": {
      title: "ترمودینامیک شیمیایی",
      goals: ["محاسبهٔ ΔG", "تشخیص خودبه‌خودی بودن", "اثر دما بر ΔG"],
      steps: ["ΔH و ΔS را وارد کن.", "دما را بر حسب سلسیوس بگذار.", "علامت ΔG را ببین."],
      tip: "ΔG منفی یعنی واکنش در جهت جلو خودبه‌خودی است.",
      questions: [["اگر ΔH و ΔS مثبت باشند چه می‌شود؟", "در دمای بالا تمایل به خودبه‌خودی بیشتر می‌شود."]]
    },
    "kinetics.html": {
      title: "سرعت واکنش و تعادل",
      goals: ["مقایسهٔ مرتبه‌های ۰، ۱ و ۲", "رسم نمودار غلظت-زمان", "کار با Kc و جهت تعادل"],
      steps: ["مرتبه را انتخاب کن و k و غلظت اولیه را بگذار.", "اسلایدر زمان را حرکت بده.", "در بخش تعادل، با افزودن A یا تغییر K جهت واکنش را ببین."],
      tip: "در واکنش مرتبهٔ یک، نیمه‌عمر به غلظت اولیه وابسته نیست.",
      questions: [["تغییر دما چه اثری بر Kc دارد؟", "در واکنش گرماگیر با افزایش دما K بزرگ‌تر می‌شود؛ در گرماده کوچک‌تر."], ["Q < K یعنی چه؟", "واکنش به سمت فرآورده‌ها پیش می‌رود."]]
    },
    "bonding.html": {
      title: "پیوند و شکل مولکول",
      goals: ["تعیین شکل با VSEPR", "دیدن زاویهٔ پیوند", "تشخیص قطبی/غیرقطبی و نیروی بین‌مولکولی"],
      steps: ["مولکول را از فهرست انتخاب کن.", "تعداد جفت‌های ناپیوندی و شکل را بخوان.", "نیروی بین‌مولکولی غالب را در جدول ببین."],
      tip: "جفت‌های ناپیوندی روی اتم مرکزی، شکل را از هندسهٔ پایه به‌سمت زاویهٔ کمتر تغییر می‌دهند.",
      questions: [["چرا H2O خمیده است؟", "دو جفت ناپیوندی، مولکول چهاروجهی پایه را به شکل خمیده می‌برد."], ["کدام نیرو در آب قوی‌تر است؟", "پیوند هیدروژنی."]]
    },
    "spectra.html": {
      title: "طیف‌سنجی و کروماتوگرافی",
      goals: ["تشخیص گروه عاملی از IR", "خواندن پیک‌های ساده NMR", "مفهوم پیک مولکولی و Rf"],
      steps: ["ترکیب را انتخاب کن و طیف را ببین.", "طول موج/جابجایی شیمیایی را با پیک‌ها مقایسه کن.", "در کروماتوگرافی، Rf را حساب کن."],
      tip: "IR برای تشخیص گروه‌های عاملی خوب است؛ NMR برای شمارش محیط‌های هیدروژنی.",
      questions: [["پیک پهن حوالی ۳۳۰۰ cm⁻¹ چه معنایی دارد؟", "O–H (الکل یا اسید)."], ["Rf چطور حساب می‌شود؟", "فاصلهٔ حرکت ماده تقسیم بر فاصلهٔ حرکت حلال."]]
    },
    "nuclear.html": {
      title: "رادیواکتیویته",
      goals: ["محاسبهٔ مقدار باقی‌مانده", "مفهوم نیمه‌عمر", "خواندن نمودار واپاشی"],
      steps: ["ایزوتوپ را انتخاب کن.", "مقدار اولیه و زمان را وارد کن.", "درصد باقی‌مانده و تعداد نیمه‌عمر را ببین."],
      tip: "پس از هر نیمه‌عمر، مقدار ماده نصف می‌شود.",
      questions: [["بعد از ۳ نیمه‌عمر چقدر می‌ماند؟", "۱/۸ یا ۱۲٫۵٪."]]
    },
    "organic.html": {
      title: "شیمی آلی",
      goals: ["شناخت گروه‌های عاملی", "فرمول کلی و جرم هیدروکربن‌ها", "آشنایی با پلیمرها"],
      steps: ["کارت گروه عاملی را بخوان.", "تعداد کربن را انتخاب کن و فرمول و جرم مولی را ببین.", "کارت پلیمرها را بررسی کن."],
      tip: "نام گروه عاملی را با ساختارش به خاطر بسپار؛ خواص شیمیایی از آن می‌آید.",
      questions: [["فرمول کلی آلکان‌ها چیست؟", "CₙH₂ₙ₊₂."], ["استر چه تفاوتی با اسید کربوکسیلیک دارد؟", "در استر هیدروژن اسیدی با یک گروه کربنی عوض شده است."]]
    },
    "practice.html": {
      title: "آزمون و فلش‌کارت",
      goals: ["تمرین مفاهیم پایه", "موازنهٔ سادهٔ واکنش", "مرور با کارت"],
      steps: ["به سؤال‌ها پاسخ بده.", "با کارت‌ها مرور کن.", "یک معادله را موازنه کن."],
      tip: "اگر پاسخ را نمی‌دانی، گزینه‌ها را حذف کن؛ این خودش یک مهارت است.",
      questions: [["چرا قبل از موازنه فرمول‌ها را درست می‌نویسیم؟", "تغییر زیروند فرمول، ماده را عوض می‌کند؛ فقط ضریب را تغییر می‌دهیم."]]
    }
  };
  const guideFor = () => GUIDES[file] || {
    title: (document.title || "Mendeleev").split("|")[0].trim(),
    goals: ["کاوش در این بخش", "تغییر کنترل‌ها و دیدن نتیجه"],
    steps: ["کنترل‌ها را تغییر بده و نتیجه را ببین.", "از دکمهٔ جستوجو برای رفتن به بخش‌های دیگر استفاده کن."],
    tip: "همهٔ محیط‌ها آموزشی‌اند؛ مقدارها را با منابع درسی بررسی کن.",
    questions: [["چطور به جدول تناوبی برگردم؟", "پیوند «جدول تناوبی» در نوار بالا."]]
  };

  /* ---------- Elements data ---------- */
  const elements = Array.isArray(window.ELEMENTS) ? window.ELEMENTS : [];
  const details = window.ELEMENT_DETAILS || {};
  const findElement = (q) => {
    const t = String(q).trim().toLowerCase().replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    return elements.find((e) => String(e.number) === t || e.symbol.toLowerCase() === t || String(e.name).toLowerCase().includes(t) || String(e.en || "").toLowerCase().includes(t));
  };
  const categoryFa = { alkali: "فلز قلیایی", alkaline: "قلیایی خاکی", transition: "فلز واسطه", post: "فلز پس‌واسطه", metalloid: "شبه‌فلز", nonmetal: "نافلز", noble: "گاز نجیب", lanthanoid: "لانتانید", actinoid: "اکتینید" };

  /* ---------- Favorites ---------- */
  const FAV_KEY = "mendeleev-favorites";
  const getFavs = () => Array.isArray(store.get(FAV_KEY, [])) ? store.get(FAV_KEY, []) : [];
  const setFavs = (arr) => store.set(FAV_KEY, [...new Set(arr)]);
  const isFav = (sym) => getFavs().includes(sym);
  const toggleFav = (sym) => { const a = getFavs(); if (a.includes(sym)) setFavs(a.filter((x) => x !== sym)); else setFavs([...a, sym]); return isFav(sym); };

  /* ---------- Build UI ---------- */
  function build() {
    if (!document.querySelector('link[href*="advanced-labs.css"]')) {
      const l = document.createElement("link");
      l.rel = "stylesheet"; l.href = "css/advanced-labs.css?v=1";
      document.head.appendChild(l);
    }

    /* accessibility skip link */
    const main = document.querySelector("main");
    if (main && !main.id) main.id = "main-content";
    if (main && !document.querySelector(".se-skip")) {
      const skip = document.createElement("a");
      skip.className = "se-skip"; skip.href = "#" + (main.id || "main-content");
      skip.textContent = "رفتن به محتوای اصلی";
      document.body.insertBefore(skip, document.body.firstChild);
    }

    /* dock */
    const dock = document.createElement("div");
    dock.className = "se-dock";
    dock.innerHTML = `
      <span class="se-offline" role="status">⚡ آفلاین — نسخهٔ ذخیره‌شده</span>
      <button class="se-fab" type="button" data-se="search" aria-label="جستوجوی سراسری">🔎 جستوجو</button>
      <button class="se-fab" type="button" data-se="fav" aria-label="علاقه‌مندی‌ها">★ علاقه‌مندی‌ها</button>
      <button class="se-fab" type="button" data-se="print" aria-label="چاپ یا ذخیرهٔ PDF">🖨 چاپ / PDF</button>
      <button class="se-fab" type="button" data-se="teacher" aria-label="حالت تدریس">▣ حالت تدریس</button>`;
    document.body.appendChild(dock);

    /* search overlay */
    const overlay = document.createElement("div");
    overlay.className = "se-overlay";
    overlay.innerHTML = `<div class="se-modal" role="dialog" aria-modal="true" aria-label="جستوجوی سراسری">
      <h2><span>جستوجوی سراسری</span><button class="se-close" type="button" aria-label="بستن">×</button></h2>
      <input class="se-search-input" id="seSearchInput" type="search" placeholder="عنصر، ابزار یا آزمایشگاه را بنویس..." autocomplete="off">
      <div id="seSearchResults"></div>
    </div>`;
    document.body.appendChild(overlay);

    /* element modal */
    const elModal = document.createElement("div");
    elModal.className = "se-overlay";
    elModal.innerHTML = `<div class="se-modal" role="dialog" aria-modal="true" aria-label="اطلاعات عنصر">
      <h2><span>کارت عنصر</span><button class="se-close" type="button" aria-label="بستن">×</button></h2>
      <div id="seElementBody"></div>
    </div>`;
    document.body.appendChild(elModal);

    /* teacher drawer + scrim */
    const scrim = document.createElement("div");
    scrim.className = "tm-scrim";
    document.body.appendChild(scrim);
    const drawer = document.createElement("aside");
    drawer.className = "tm-drawer";
    drawer.setAttribute("aria-label", "راهنمای معلم");
    drawer.innerHTML = `<div class="tm-head"><b>▣ حالت تدریس</b><button class="se-close" type="button" data-tm-close aria-label="بستن">×</button></div><div class="tm-body" id="tmBody"></div>`;
    document.body.appendChild(drawer);

    /* ---------- close helpers ---------- */
    const closeOverlays = () => { overlay.classList.remove("open"); elModal.classList.remove("open"); };
    [overlay, elModal].forEach((ov) => {
      ov.addEventListener("click", (e) => { if (e.target === ov) closeOverlays(); });
      ov.querySelector(".se-close").addEventListener("click", closeOverlays);
    });
    const closeTeacher = () => { drawer.classList.remove("open"); scrim.classList.remove("open"); dock.querySelector('[data-se="teacher"]').classList.remove("active"); };
    const openTeacher = () => { renderTeacher(); drawer.classList.add("open"); scrim.classList.add("open"); dock.querySelector('[data-se="teacher"]').classList.add("active"); };
    scrim.addEventListener("click", closeTeacher);
    drawer.querySelector("[data-tm-close]").addEventListener("click", closeTeacher);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeOverlays(); closeTeacher(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
    });

    /* ---------- global search ---------- */
    const input = overlay.querySelector("#seSearchInput");
    const results = overlay.querySelector("#seSearchResults");
    function renderResults(q) {
      const term = q.trim().toLowerCase();
      const items = [];
      if (term) {
        elements.forEach((e) => {
          const hay = `${e.number} ${e.symbol} ${e.name} ${e.en || ""}`.toLowerCase();
          if (hay.includes(term)) items.push({ type: "el", el: e });
        });
      }
      PAGES.forEach((p) => {
        const hay = `${p[0]} ${p[1]} ${p[2]}`.toLowerCase();
        if (!term || hay.includes(term)) items.push({ type: "page", p });
      });
      if (!items.length) { results.innerHTML = `<div class="se-empty">چیزی پیدا نشد.</div>`; return; }
      results.innerHTML = items.slice(0, 40).map((it, i) => {
        if (it.type === "el") {
          const e = it.el;
          return `<button class="se-result" type="button" data-el="${e.symbol}"><span><b>${e.symbol}</b> · ${e.name}</span><span>${fa(e.number)} · ${categoryFa[e.category] || e.category}</span></button>`;
        }
        return `<button class="se-result" type="button" data-page="${it.p[0]}"><span><b>${it.p[1]}</b><small>${it.p[2]}</small></span><span>صفحه</span></button>`;
      }).join("");
      results.querySelectorAll("[data-el]").forEach((b) => b.addEventListener("click", () => { overlay.classList.remove("open"); showElement(b.dataset.el); }));
      results.querySelectorAll("[data-page]").forEach((b) => b.addEventListener("click", () => { location.href = b.dataset.page; }));
    }
    function openSearch() { closeOverlays(); closeTeacher(); overlay.classList.add("open"); input.value = ""; renderResults(""); setTimeout(() => input.focus(), 30); }
    input.addEventListener("input", () => renderResults(input.value));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { const first = results.querySelector(".se-result"); if (first) first.click(); } });

    /* ---------- element card ---------- */
    function showElement(symOrNum) {
      const e = elements.find((x) => x.symbol === symOrNum) || elements.find((x) => String(x.number) === String(symOrNum));
      if (!e) return;
      const d = details[String(e.number)] || {};
      const body = elModal.querySelector("#seElementBody");
      const fav = isFav(e.symbol);
      body.innerHTML = `
        <div class="se-el-head">
          <div class="se-el-badge">${e.symbol}</div>
          <div><b style="font-size:16px">${e.name}</b><br><small>${e.en || ""} · ${categoryFa[e.category] || e.category}</small></div>
        </div>
        <div class="se-el-facts">
          <div><span>عدد اتمی</span>${fa(e.number)}</div>
          <div><span>جرم اتمی (u)</span>${e.mass || "—"}</div>
          <div><span>گروه / دوره</span>${fa(e.group)} / ${fa(e.period)}</div>
          <div><span>آرایش الکترونی</span><bdi dir="ltr">${d.electronConfiguration || "—"}</bdi></div>
          <div><span>الکترونگاتیوی</span>${d.electronegativity ?? "—"}</div>
          <div><span>حالت در دمای اتاق</span>${e.state || "—"}</div>
        </div>
        <p class="adv-note">${e.symbol === "Og" ? "آخرین عنصر شناخته‌شدهٔ جدول تناوبی (شمارهٔ ۱۱۸)." : "داده‌ها از مجموعهٔ Periodic-Table-JSON (CC BY-SA 3.0) هستند؛ مقادیر عناصر فوق‌سنگین ممکن است پیش‌بینی‌شده باشند."}</p>
        <div class="se-actions">
          <button type="button" data-act="fav">${fav ? "★ حذف از علاقه‌مندی‌ها" : "☆ افزودن به علاقه‌مندی‌ها"}</button>
          <button type="button" data-act="share">اشتراک‌گذاری کارت</button>
          <button type="button" data-act="table">رفتن به جدول تناوبی</button>
        </div>`;
      body.querySelector('[data-act="fav"]').addEventListener("click", (ev) => {
        const now = toggleFav(e.symbol);
        ev.target.textContent = now ? "★ حذف از علاقه‌مندی‌ها" : "☆ افزودن به علاقه‌مندی‌ها";
      });
      body.querySelector('[data-act="share"]').addEventListener("click", () => shareElement(e));
      body.querySelector('[data-act="table"]').addEventListener("click", () => {
        try { localStorage.setItem("mendeleev-open", e.symbol); } catch {}
        location.href = "index.html";
      });
      elModal.classList.add("open");
    }

    async function shareElement(e) {
      const text = `${e.name} (${e.symbol}) — عنصر شمارهٔ ${fa(e.number)} در جدول تناوبی مندلیف`;
      const url = "https://k473nm.github.io/elements-118/index.html";
      try {
        if (navigator.share) { await navigator.share({ title: "Mendeleev", text, url }); return; }
        await navigator.clipboard.writeText(`${text}\n${url}`);
        alert("متن کارت کپی شد و آمادهٔ اشتراک است.");
      } catch {
        try { window.prompt("این متن را کپی کن:", `${text}\n${url}`); } catch {}
      }
    }

    /* ---------- favorites panel ---------- */
    function openFavs() {
      closeOverlays(); closeTeacher();
      const favs = getFavs();
      const body = elModal.querySelector("#seElementBody");
      elModal.querySelector("h2 span").textContent = "عناصر موردعلاقه";
      const list = favs.map((sym) => {
        const e = elements.find((x) => x.symbol === sym);
        if (!e) return "";
        return `<div class="se-fav-item"><span><b style="color:var(--cyan)">${e.symbol}</b> · ${e.name}</span><span><button type="button" data-open="${e.symbol}">نمایش</button><button type="button" data-del="${e.symbol}">حذف</button></span></div>`;
      }).join("");
      body.innerHTML = favs.length ? list : `<div class="se-empty">هنوز عنصری به علاقه‌مندی‌ها اضافه نکرده‌ای. در جستوجو یک عنصر را باز کن و ★ بزن.</div>`;
      body.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => { elModal.classList.remove("open"); showElement(b.dataset.open); }));
      body.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { setFavs(getFavs().filter((x) => x !== b.dataset.del)); openFavs(); }));
      elModal.classList.add("open");
    }

    /* ---------- teacher drawer ---------- */
    function renderTeacher() {
      const g = guideFor();
      const body = drawer.querySelector("#tmBody");
      body.innerHTML = `
        <h3>${g.title}</h3>
        <p>این راهنما برای تدریس و مرور همین صفحه است.</p>
        <div class="tm-tip"><b>نکتهٔ کلیدی:</b> ${g.tip}</div>
        <h3>هدف‌های یادگیری</h3>
        <ul>${g.goals.map((x) => `<li>${x}</li>`).join("")}</ul>
        <h3>گام‌های پیشنهادی</h3>
        <ul>${g.steps.map((x) => `<li>${x}</li>`).join("")}</ul>
        <h3>پرسش و پاسخ</h3>
        ${g.questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}
        <div class="se-actions"><button type="button" data-tm-goto="lab.html">رفتن به مرکز آزمایشگاه</button><button type="button" data-tm-goto="index.html">جدول تناوبی</button></div>`;
      body.querySelectorAll("[data-tm-goto]").forEach((b) => b.addEventListener("click", () => { location.href = b.dataset.tmGoto; }));
    }
    let teacherOn = store.get("mendeleev-teacher", false);
    const teacherBtn = dock.querySelector('[data-se="teacher"]');
    function syncTeacherBtn() { teacherBtn.textContent = teacherOn ? "▣ پایان حالت تدریس" : "▣ حالت تدریس"; teacherBtn.classList.toggle("active", teacherOn); }
    syncTeacherBtn();

    /* ---------- dock actions ---------- */
    dock.querySelector('[data-se="search"]').addEventListener("click", openSearch);
    dock.querySelector('[data-se="fav"]').addEventListener("click", openFavs);
    dock.querySelector('[data-se="print"]').addEventListener("click", () => window.print());
    teacherBtn.addEventListener("click", () => {
      teacherOn = !teacherOn;
      store.set("mendeleev-teacher", teacherOn);
      syncTeacherBtn();
      if (teacherOn) openTeacher(); else closeTeacher();
    });

    /* ---------- offline indicator ---------- */
    const syncOnline = () => document.body.classList.toggle("se-is-offline", navigator.onLine === false);
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    syncOnline();

    /* deep-link from saved favorite/selected element */
    try {
      if (file === "index.html") {
        const wanted = localStorage.getItem("mendeleev-open");
        if (wanted) {
          localStorage.removeItem("mendeleev-open");
          setTimeout(() => {
            const cell = document.querySelector(`.element[data-symbol="${wanted}"]`);
            if (cell) cell.click();
          }, 400);
        }
      }
    } catch {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
