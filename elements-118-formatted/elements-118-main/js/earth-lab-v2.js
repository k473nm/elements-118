(() => {
  "use strict";
  const $ = window.MendeleevCore.byId;
  const fa = n => window.MendeleevCore.formatNumber(n);
  const speed = $("plateSpeed"), speedOut = $("plateSpeedOut"), speedNote = $("plateSpeedNote");
  if (speed) {
    const update = () => {
      const n = +speed.value;
      speedOut.textContent = fa(n) + " واحد آموزشی";
      document.querySelectorAll(".earth-plates .plate").forEach(el => el.style.transitionDuration = (1.1 - n * .08) + "s");
      speedNote.textContent = n < 4 ? "حرکت نمایشی آهسته است؛ در طبیعت حرکت صفحه‌ها معمولاً در مقیاس چند سانتی‌متر در سال سنجیده می‌شود." : n < 8 ? "حرکت نمایشی متوسط است؛ این عدد ضریب آموزشی است، نه سرعت واقعی یک صفحه مشخص." : "حرکت نمایشی سریع است؛ سرعت واقعی صفحه‌ها بسته به موقعیت و زمان متفاوت است.";
    };
    speed.addEventListener("input", update);
    update();
  }
  const processes = {
    weather: "سنگ در سطح زمین خرد و تجزیه می‌شود؛ ذرات حاصل می‌توانند با آب، باد یا یخ جابه‌جا شوند و رسوب بسازند.",
    burial: "با دفن‌شدن، افزایش فشار و دما می‌تواند کانی‌ها و بافت سنگ را تغییر دهد و سنگ دگرگونی بسازد؛ بدون آنکه الزاماً ذوب شود.",
    melt: "اگر سنگ به اندازه کافی گرم شود و ذوب گردد، مواد مذاب پدید می‌آیند؛ با سردشدن آن‌ها سنگ آذرین تشکیل می‌شود.",
    cool: "با سردشدن ماگما یا گدازه، کانی‌ها متبلور می‌شوند. سردشدن آهسته در ژرفا معمولاً بلورهای درشت‌تری می‌سازد.",
    cement: "رسوب‌ها با فشردگی و سیمانی‌شدن به سنگ رسوبی تبدیل می‌شوند؛ این فرایند ممکن است در بازه‌های زمانی طولانی رخ دهد."
  };
  const rp = $("rockProcess"), rpe = $("rockProcessExplain");
  if (rp) {
    const update = () => rpe.textContent = processes[rp.value];
    rp.addEventListener("change", update);
    update();
  }
  const layers = {
    crust: [
      "پوسته زمین",
      "لایه بیرونی و نسبتاً نازک زمین است. پوسته قاره‌ای معمولاً ضخیم‌تر و کم‌چگال‌تر از پوسته اقیانوسی است. پوسته همراه با بخش بالایی گوشته، سنگ‌کره را می‌سازد."
    ],
    mantle: [
      "گوشته",
      "بزرگ‌ترین بخش زمین از نظر حجم است و عمدتاً از سنگ‌های سیلیکاتی جامد تشکیل شده است. در زمان‌های بسیار طولانی، مواد گوشته می‌توانند به‌آرامی تغییر شکل دهند و جابه‌جا شوند."
    ],
    outer: [
      "هسته بیرونی",
      "لایه‌ای فلزی و مایع، عمدتاً متشکل از آهن و نیکل است. حرکت مواد رسانا در آن در ایجاد میدان مغناطیسی زمین نقش مهمی دارد."
    ],
    inner: [
      "هسته درونی",
      "بخش مرکزی زمین است و با وجود دمای بسیار بالا، به دلیل فشار عظیم در حالت جامد قرار دارد. ترکیب غالب آن آهن و نیکل است."
    ]
  };
  document.querySelectorAll("[data-layer]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-layer]").forEach(x => x.classList.toggle("active", x === b));
    const d = layers[b.dataset.layer];
    $("layerTitle").textContent = d[0];
    $("layerText").textContent = d[1];
    document.querySelector(".earth-cutaway").dataset.active = b.dataset.layer;
  }));
  const minerals = {
    quartz: [
      "کوارتز",
      "SiO₂",
      "سختی موس: ۷",
      "جلای شیشه‌ای؛ رخ مشخص ندارد و معمولاً شکست صدفی دارد.",
      "در ماسه، سنگ‌های آذرین و بسیاری از سنگ‌های دگرگونی دیده می‌شود."
    ],
    calcite: [
      "کلسیت",
      "CaCO₃",
      "سختی موس: ۳",
      "رخ رومبوهدرال کامل؛ با اسید رقیق واکنش می‌دهد.",
      "از کانی‌های اصلی سنگ آهک و مرمر است."
    ],
    feldspar: [
      "فلدسپات",
      "گروه کانی‌های سیلیکاتی",
      "سختی موس: حدود ۶",
      "دو جهت رخ نزدیک به ۹۰ درجه در بسیاری از نمونه‌ها.",
      "در سنگ‌های آذرین فراوان است و در خاک‌زایی نقش دارد."
    ],
    mica: [
      "میکا",
      "گروه کانی‌های سیلیکاتی ورقه‌ای",
      "سختی موس: حدود ۲ تا ۳",
      "یک جهت رخ بسیار کامل؛ به ورقه‌های نازک جدا می‌شود.",
      "در سنگ‌های آذرین و دگرگونی یافت می‌شود."
    ],
    gypsum: [
      "ژیپس",
      "CaSO₄·2H₂O",
      "سختی موس: ۲",
      "بسیار نرم؛ با ناخن می‌توان روی آن خراش انداخت.",
      "در رسوبات تبخیری تشکیل می‌شود و در گچ ساختمانی کاربرد دارد."
    ]
  };
  const ms = $("mineralSelect"), mf = $("mineralFacts");
  if (ms) {
    const update = () => {
      const d = minerals[ms.value];
      mf.innerHTML = "<h3>" +
        d[0] +
        "</h3><p><b>فرمول/ترکیب:</b> " +
        d[1] +
        "</p><p><b>سختی:</b> " +
        d[2] +
        "</p><p><b>ویژگی‌های تشخیصی:</b> " +
        d[3] +
        "</p><p><b>پیدایش و کاربرد:</b> " +
        d[4] +
        "</p>";
    };
    ms.addEventListener("change", update);
    update();
  }
})();
