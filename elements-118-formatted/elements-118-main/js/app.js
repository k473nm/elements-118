(() => {
  const elements = window.ELEMENTS || [];
  const grid = document.getElementById("periodicGrid");
  const search = document.getElementById("searchInput");
  const count = document.getElementById("visibleCount");
  const filters = document.getElementById("filters");
  const empty = document.getElementById("detailEmpty");
  const detail = document.getElementById("detailCard");
  const randomButton = document.getElementById("randomElement");
  const clearButton = document.getElementById("clearSelection");
  const status = document.getElementById("tableStatus");
  let activeFilter = "all", selected = null, query = "";
  const categoryNames = {
    alkali: "فلز قلیایی",
    alkaline: "فلز قلیایی خاکی",
    transition: "فلز واسطه",
    post: "فلز پس‌واسطه",
    metalloid: "شبه‌فلز",
    nonmetal: "نافلز",
    noble: "گاز نجیب",
    lanthanoid: "لانتانید",
    actinoid: "اکتینید"
  };
  const classNames = {
    alkali: "cat-alkali",
    alkaline: "cat-alkaline",
    transition: "cat-transition",
    post: "cat-post",
    metalloid: "cat-metalloid",
    nonmetal: "cat-nonmetal",
    noble: "cat-noble",
    lanthanoid: "cat-lanthanoid",
    actinoid: "cat-actinoid"
  };
  const faNum = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const normalizeText = value => String(value).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/ي/g, "ی").replace(/ك/g, "ک").toLowerCase();
  const orbitals = [
    [1, 2],
    [2, 2],
    [2, 6],
    [3, 2],
    [3, 6],
    [4, 2],
    [3, 10],
    [4, 6],
    [5, 2],
    [4, 10],
    [5, 6],
    [6, 2],
    [4, 14],
    [5, 10],
    [6, 6],
    [7, 2],
    [5, 14],
    [6, 10],
    [7, 6]
  ];
  // Shell-count corrections for common ground-state configuration exceptions.
  const shellCorrections = {
    24: [[3, 1], [4, -1]],
    29: [[3, 1], [4, -1]],
    41: [[4, 1], [5, -1]],
    42: [[4, 1], [5, -1]],
    44: [[4, 1], [5, -1]],
    45: [[4, 1], [5, -1]],
    46: [[4, 2], [5, -2]],
    47: [[4, 1], [5, -1]],
    57: [[4, -1], [5, 1]],
    58: [[4, -1], [5, 1]],
    64: [[4, -1], [5, 1]],
    78: [[5, 1], [6, -1]],
    79: [[5, 1], [6, -1]]
  };
  function shellDistribution(z) {
    const sourced = window.ELEMENT_DETAILS?.[z]?.shells;
    if (Array.isArray(sourced) && sourced.length) return sourced;
    const shells = Array(7).fill(0);
    let remaining = z;
    for (const [n, capacity] of orbitals) {
      if (!remaining) break;
      const amount = Math.min(remaining, capacity);
      shells[n - 1] += amount;
      remaining -= amount;
    }
    for (const [n, delta] of (shellCorrections[z] || [])) shells[n - 1] += delta;
    return shells.filter(v => v > 0);
  }
  function massNumber(el) {
    const value = Number(String(el.mass).replace(/[\[\]]/g, ""));
    return Number.isFinite(value) ? Math.round(value) : el.number;
  }
  function description(el) {
    const facts = {
      1: "سبک‌ترین عنصر و فراوان‌ترین عنصر در جهانِ قابل مشاهده است؛ در آب و مولکول‌های زنده حضور دارد.",
      2: "گازی نجیب و بسیار کم‌واکنش است که در بالن‌ها و سامانه‌های سرمایشی کاربرد دارد.",
      6: "عنصر بنیادی شیمی آلی است و چارچوب اصلی مولکول‌های سازندهٔ جانداران را تشکیل می‌دهد.",
      7: "بخش عمدهٔ هوای زمین را تشکیل می‌دهد و برای ساخت پروتئین‌ها و کودهای شیمیایی اهمیت دارد.",
      8: "برای تنفس بسیاری از جانداران ضروری است و در آب و بسیاری از ترکیب‌های زمین یافت می‌شود.",
      11: "فلزی نرم و بسیار واکنش‌پذیر است؛ نمک‌های آن در طبیعت و بدن موجودات زنده فراوان‌اند.",
      13: "فلزی سبک و پرکاربرد در ساخت‌وساز، بسته‌بندی و حمل‌ونقل است.",
      14: "شبه‌فلزی مهم در ساخت تراشه‌ها، سلول‌های خورشیدی و قطعات الکترونیکی است.",
      15: "در DNA، RNA و مولکول‌های انتقال انرژی سلول‌ها نقش دارد.",
      16: "در پروتئین‌ها حضور دارد و در صنایع شیمیایی و تولید مواد مختلف استفاده می‌شود.",
      17: "نافلزی از خانوادهٔ هالوژن‌هاست؛ ترکیب‌های آن در ضدعفونی آب و مواد شیمیایی کاربرد دارند.",
      18: "گازی نجیب و کم‌واکنش است که در لامپ‌ها و محیط‌های محافظ صنعتی به‌کار می‌رود.",
      20: "برای استحکام استخوان‌ها و دندان‌ها ضروری است و در سنگ آهک و گچ وجود دارد.",
      26: "فلزی مهم در ساخت فولاد و از اجزای اصلی هموگلوبین خون است.",
      29: "رسانای بسیار خوب برق و گرماست و در سیم‌ها و مدارهای الکتریکی کاربرد گسترده دارد.",
      30: "در گالوانیزه‌کردن آهن و محافظت از فولاد در برابر خوردگی استفاده می‌شود.",
      47: "رسانایی الکتریکی بسیار بالایی دارد و در تجهیزات الکترونیکی و آینه‌ها کاربرد دارد.",
      50: "فلزی که در ساخت لحیم و پوشش محافظ قوطی‌های فولادی استفاده می‌شود.",
      53: "از هالوژن‌هاست و مقدار اندک آن برای عملکرد طبیعی غدهٔ تیروئید ضروری است.",
      79: "فلزی کم‌واکنش و ارزشمند است که در جواهرسازی و تجهیزات الکترونیکی استفاده می‌شود.",
      80: "تنها فلز رایج است که در دمای اتاق مایع است؛ بخار و ترکیب‌های آن سمی‌اند.",
      82: "فلزی سنگین و سمی است؛ استفاده از آن به‌دلیل خطرهای سلامت محدود شده است.",
      92: "عنصری پرتوزا که در برخی نیروگاه‌ها به‌عنوان سوخت هسته‌ای استفاده می‌شود."
    };
    if (facts[el.number]) return facts[el.number];
    const descriptions = {
      alkali: "فلزی نرم و بسیار واکنش‌پذیر از گروه فلزهای قلیایی است؛ معمولاً در طبیعت به‌صورت ترکیب یافت می‌شود.",
      alkaline: "فلزی از گروه قلیایی خاکی است و در ترکیب‌های معدنی مختلف حضور دارد.",
      transition: "فلزی واسطه است؛ بسیاری از اعضای این گروه در آلیاژها، کاتالیزورها و فناوری‌های صنعتی کاربرد دارند.",
      post: "فلزی پس‌واسطه است که ویژگی‌های آن میان فلزهای واسطه و برخی شبه‌فلزها قرار می‌گیرد.",
      metalloid: "شبه‌فلزی با ویژگی‌هایی میان فلزها و نافلزهاست؛ برخی از اعضای این گروه در فناوری نیمه‌رسانا اهمیت دارند.",
      nonmetal: "نافلزی است که در ترکیب‌های طبیعی و فرایندهای شیمیایی و زیستی نقش دارد.",
      noble: "گازی نجیب با واکنش‌پذیری بسیار کم است؛ به‌دلیل پایداری شیمیایی در کاربردهای تخصصی استفاده می‌شود.",
      lanthanoid: "از فلزهای خاکی کمیاب است؛ برخی از اعضای این سری در آهنرباهای قوی، نمایشگرها و فناوری‌های نوری کاربرد دارند.",
      actinoid: "عنصری از سری اکتینیدهاست؛ همهٔ اعضای این سری پرتوزا هستند و بسیاری از آن‌ها در پژوهش‌های هسته‌ای بررسی می‌شوند."
    };
    return descriptions[el.category] || "عنصری شیمیایی با جایگاه مشخص در جدول تناوبی است.";
  }
  const elementNodes = new Map();
  function render() {
    if (!elementNodes.size) {
      elements.forEach(el => {
        const node = document.createElement("button");
        node.type = "button";
        node.className = "element " + (classNames[el.category] || "cat-unknown");
        node.style.gridColumn = el.group;
        node.style.gridRow = el.period;
        node.dataset.number = el.number;
        node.innerHTML = '<span class="number">' +
          faNum(el.number) +
          '</span><span class="symbol">' +
          el.symbol +
          '</span><span class="name">' +
          el.name +
          '</span>';
        node.setAttribute("aria-label", el.name + " (" + el.en + "), " + el.symbol + ", " + el.number);
        node.setAttribute("aria-pressed", "false");
        elementNodes.set(el.number, node);
        grid.appendChild(node);
      });
    }
    let visible = 0;
    elements.forEach(el => {
      const node = elementNodes.get(el.number);
      const matchesText = !query || [el.name, el.en, el.symbol, String(el.number)].some(v => normalizeText(v).includes(query));
      const matchesFilter = activeFilter === "all" || el.category === activeFilter;
      const matches = matchesText && matchesFilter;
      node.classList.toggle("dimmed", !matches);
      node.classList.toggle("selected", selected === el.number);
      node.setAttribute("aria-pressed", String(selected === el.number));
      if (matches) visible++;
    });
    count.textContent = faNum(visible);
    status.textContent = visible === 0 ? "هیچ عنصری با این جست‌وجو پیدا نشد" : faNum(visible) + " عنصر از " + faNum(elements.length) + " عنصر نمایش داده می‌شود";
  }
  grid.addEventListener("click", event => {
    const node = event.target.closest(".element[data-number]");
    if (!node || !grid.contains(node)) return;
    const element = elements[Number(node.dataset.number) - 1];
    if (element) selectElement(element);
  });
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function extraProfile(el) {
    const d = window.ELEMENT_DETAILS?.[el.number] || {};
    const row = (label, value, unit = "") => value === null || value === undefined || value === "" ? "" : '<div class="science-property"><span>' + label + '</span><b>' + escapeHTML(value) + unit + '</b></div>';
    const temp = k => Number.isFinite(k) ? (k - 273.15).toFixed(2) + " °C" : null;
    const rawRadius = d.radii?.calculated ?? d.radii?.covalent_single ?? null;
    const radius = Array.isArray(rawRadius) ? rawRadius[0] : rawRadius;
    const config = d.electronConfiguration || "اطلاعات ثبت نشده";
    const discovery = d.discoverer || "در منابع در دسترس مشخص نشده";
    const namedBy = d.namedBy || "ثبت نشده";
    const ion = d.ionizationEnergies?.[0];
    return '<section class="science-profile"><div class="profile-heading"><span>ELEMENT DATA</span><h4>داده‌های علمی تکمیلی</h4></div><div class="science-properties">' +

      row("کاشف / شناسایی‌کننده", discovery) + row("نام‌گذاری توسط", namedBy) + row("بلوک جدول", d.block || "نامشخص") +
      row("الکترونگاتیوی پاولینگ", d.electronegativity) + row("چگالی", d.density, d.density !== null ? " g/cm³" : "") +
      row("نقطهٔ ذوب", temp(d.meltingPointK)) + row("نقطهٔ جوش", temp(d.boilingPointK)) +
      row("انرژی یونش نخست", ion, ion !== undefined ? " kJ/mol" : "") + row("میل الکترونی", d.electronAffinity, d.electronAffinity !== null ? " kJ/mol" : "") +
      row("شعاع اتمی محاسبه‌شده", radius, radius !== null ? " pm" : "") +
      '</div><div class="configuration-box"><span>آرایش الکترونی کامل (حالت پایه)</span><code dir="ltr">' + escapeHTML(config) + '</code></div>' +
      (d.appearance ? '<p class="appearance-note"><b>ظاهر:</b> ' + escapeHTML(d.appearance) + '</p>' : "") +
      '<p class="data-provenance">برخی ویژگی‌های عناصر فوق‌سنگین برآورد نظری‌اند؛ خانه‌های خالی به معنی نبود دادهٔ قابل اتکاست.</p></section>';
  }
  function selectElement(el) {
    selected = el.number;
    render();
    empty.classList.add("hidden");
    detail.classList.remove("hidden");
    detail.className = "detail-card " + (classNames[el.category] || "cat-unknown");
    const neutrons = Math.max(0, massNumber(el) - el.number);
    const shells = shellDistribution(el.number);
    const shellText = shells.map(faNum).join("، ");
    const extra = window.ELEMENT_DETAILS?.[el.number] || {};
    const neutronNote = String(el.mass).includes("[") ? "بر پایهٔ عدد جرمیِ درج‌شده برای ایزوتوپ نماینده" : "برآورد از جرم اتمیِ گرد‌شده؛ ایزوتوپ‌ها می‌توانند متفاوت باشند";
    detail.innerHTML = '<div class="detail-identity"><div class="big-symbol">' +
      el.symbol +
      '</div><div class="big-number">عدد اتمی ' +
      faNum(el.number) +
      '</div><div class="big-name">' +
      el.name +
      '</div></div><div class="detail-info"><h3>' +
      el.name +
      '</h3><div class="latin">' +
      el.en +
      '</div><p>عنصر <b>' +
      categoryNames[el.category] +
      '</b> در گروه ' +
      faNum(el.group) +
      ' و دورهٔ ' +
      faNum(el.period) +
      ' جدول تناوبی قرار دارد. جرم اتمی درج‌شده برای این عنصر ' +
      el.mass +
      ' واحد جرم اتمی است و در دمای اتاق به حالت ' +
      el.state +
      ' دیده می‌شود.</p><section class="element-story"><h4>دربارهٔ این عنصر</h4><p>' +
      description(el) +
      '</p></section><section class="atom-model"><div><h4>مدل لایه‌ای اتم</h4><p>توزیع الکترون‌ها در لایه‌ها (نمای آموزشی ساده‌شده)</p></div><div class="shell-pills">' +
      shells.map((v, i) => '<span class="shell-pill"><small>لایهٔ ' + faNum(i + 1) + '</small><b>' + faNum(v) + '</b></span>').join("") +
      '</div><div class="shell-equation">آرایش لایه‌ای: <b>' +
      shellText +
      '</b></div></section>' +
      extraProfile(el) +
      '<section class="atom3d-section"><div><h4>مدل سه‌بعدی شماتیک اتم</h4><p>مدل لایه‌ای آموزشی؛ برای چرخاندن بکش و برای بزرگ‌نمایی از اسکرول استفاده کن.</p></div><canvas id="atomCanvas" width="720" height="420" aria-label="مدل سه بعدی شماتیک اتم"></canvas><div class="atom3d-caption">این نمایش، مدل ساده‌شدهٔ لایه‌ای است و شکل واقعی اوربیتال‌های کوانتومی را نشان نمی‌دهد.</div></section><div class="detail-facts"><div class="fact"><span>نماد شیمیایی</span><b>' +
      el.symbol +
      '</b></div><div class="fact"><span>عدد اتمی</span><b>' +
      faNum(el.number) +
      '</b></div><div class="fact"><span>پروتون</span><b>' +
      faNum(el.number) +
      '</b></div><div class="fact"><span>الکترون (اتم خنثی)</span><b>' +
      faNum(el.number) +
      '</b></div><div class="fact"><span>نوترون (تقریبی)</span><b>' +
      faNum(neutrons) +
      '</b></div><div class="fact"><span>جرم اتمی</span><b>' +
      el.mass +
      ' u</b></div><div class="fact"><span>دسته‌بندی</span><b>' +
      categoryNames[el.category] +
      '</b></div><div class="fact"><span>گروه</span><b>' +
      faNum(el.group) +
      '</b></div><div class="fact"><span>دوره</span><b>' +
      faNum(el.period) +
      '</b></div><div class="fact"><span>وضعیت در دمای اتاق</span><b>' +
      el.state +
      '</b></div><div class="fact"><span>نام لاتین</span><b>' +
      el.en +
      '</b></div></div><p class="isotope-note">* ' +
      neutronNote +
      '. تعداد الکترون‌ها برای اتم خنثی نوشته شده است؛ در یون‌ها این تعداد تغییر می‌کند.</p></div>';
    window.renderAtom3D?.(el.number);
    if (window.innerWidth < 700) detail.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  randomButton.addEventListener("click", () => {
    const el = elements[Math.floor(Math.random() * elements.length)];
    selectElement(el);
  });
  clearButton.addEventListener("click", () => {
    selected = null;
    detail.classList.add("hidden");
    empty.classList.remove("hidden");
    render();
  });
  search.addEventListener("input", e => {
    query = normalizeText(e.target.value.trim());
    render();
  });
  filters.addEventListener("click", e => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    filters.querySelectorAll("button").forEach(b => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
    render();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      search.focus();
    }
    if (e.key === "Escape") {
      search.value = "";
      query = "";
      search.blur();
      render();
    }
  });
  render();
})();
