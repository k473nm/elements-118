(() => {
  "use strict";
  const $ = window.MendeleevCore.byId;
  const stage = $("atomScene"), loading = $("stageLoading");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "مدل تعاملی اتم؛ با کشیدن بچرخانید و با اسکرول بزرگ‌نمایی کنید");
  canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;cursor:grab";
  stage.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    loading.innerHTML = "<b>نمایش گرافیکی در این مرورگر در دسترس نیست.</b><small>لطفاً مرورگر را به‌روز کنید.</small>";
    return;
  }
  const elements = window.ELEMENTS || [];
  const fa = n => new Intl.NumberFormat("fa-IR").format(n);
  const copy = {
    dalton: {
      title: "مدل دالتون",
      subtitle: "اتم به‌صورت کرهٔ یکپارچه",
      hud: "DALTON MODEL",
      text: "در مدل دالتون، ماده از اتم‌هایی تشکیل شده است که به‌صورت کره‌های بسیار کوچک و تجزیه‌ناپذیر در نظر گرفته می‌شدند. این مدل ساختار درونی اتم را توضیح نمی‌داد."
    },
    thomson: {
      title: "مدل تامسون",
      subtitle: "الکترون‌ها در زمینهٔ بار مثبت",
      hud: "THOMSON MODEL",
      text: "مدل تامسون پس از کشف الکترون پیشنهاد شد. بار مثبت در سراسر حجم اتم پخش فرض می‌شد و الکترون‌ها درون آن قرار داشتند؛ این مدل هستهٔ متمرکز را در نظر نمی‌گرفت."
    },
    rutherford: {
      title: "مدل رادرفورد",
      subtitle: "هستهٔ کوچک و فضای پیرامون",
      hud: "RUTHERFORD MODEL",
      text: "آزمایش پراکندگی ذرات آلفا نشان داد بار مثبت و بیشتر جرم اتم در ناحیه‌ای بسیار کوچک متمرکز است. مدل رادرفورد هسته را معرفی کرد، اما پایداری اتم و طیف خطی را به‌تنهایی توضیح نمی‌داد."
    },
    bohr: {
      title: "مدل بور",
      subtitle: "نمایش شماتیک لایه‌های انرژی",
      hud: "BOHR MODEL",
      text: "در مدل بور، الکترون‌ها در ترازهای انرژی معین توصیف می‌شوند. این مدل برای توضیح طیف اتم هیدروژن مهم بود؛ حلقه‌ها در اینجا نمایش آموزشی‌اند و مسیر واقعی الکترون نیستند."
    },
    quantum: {
      title: "مدل کوانتومی",
      subtitle: "ابر احتمال و ناحیه‌های اوربیتالی",
      hud: "QUANTUM MODEL",
      text: "در مدل کوانتومی، مکان الکترون با احتمال توصیف می‌شود. اوربیتال‌ها ناحیه‌هایی از فضا هستند که احتمال یافتن الکترون در آن‌ها بیشتر است؛ ابر نمایش‌داده‌شده شماتیک است و مسیر حرکتی مشخصی را نشان نمی‌دهد."
    }
  };
  let selected = 6;
  let protons = 6;
  let neutrons = 6;
  let electrons = 6;
  let model = "bohr";
  let orbital = "s";
  let auto = true;
  let speed = 1;
  let showShells = true;
  let showNucleons = true;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let rotX = -.28;
  let rotY = .35;
  let zoom = 1;
  let drag = null;
  let last = 0;
  let raf = 0;
  let teacherStep = 0;
  const colors = { p: "#ff806d", n: "#9bb4c7", e: "#4ce9ff", orbit: "rgba(72,220,239,.58)" };
  elements.forEach(e => {
    const o = document.createElement("option");
    o.value = e.number;
    o.textContent = e.name + " · " + e.symbol + " (" + fa(e.number) + ")";
    $("elementSelect").appendChild(o);
  });
  function mass(el) {
    const m = String(el?.mass || "").match(/[\d.]+/);
    return m ? Math.round(+m[0]) : (el?.number || 1) * 2;
  }
  function shells(z) {
    const caps = [2, 8, 18, 32, 32, 18, 8], a = [];
    let n = z;
    for (const c of caps) {
      if (n <= 0) break;
      const v = Math.min(c, n);
      a.push(v);
      n -= v;
    }
    return a;
  }
  function resize() {
    const r = stage.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function project(x, y, z) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    const xx = x * cy - z * sy, zz = x * sy + z * cy, yy = y * cx - zz * sx, depth = y * sx + zz * cx;
    const perspective = 7 / (7 + depth * .12);
    return {
      x: width / 2 + xx * perspective * zoom * 47,
      y: height / 2 - yy * perspective * zoom * 47,
      depth,
      scale: perspective
    };
  }
  function circle3D(radius, tilt, phase = 0) {
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const a = i / 180 * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius * Math.cos(tilt);
      const z = Math.sin(a) * radius * Math.sin(tilt);
      pts.push(project(x, y, z));
    }
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.stroke();
  }
  function ball(p, r, color, glow = false) {
    const rr = Math.max(1, r * p.scale);
    const g = ctx.createRadialGradient(p.x - rr * .35, p.y - rr * .4, rr * .08, p.x, p.y, rr);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(.2, color);
    g.addColorStop(1, "#102638");
    ctx.beginPath();
    ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.shadowColor = glow ? color : "transparent";
    ctx.shadowBlur = glow ? 12 : 0;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  function nucleusPoints() {
    const count = Math.min(protons + neutrons, 72), out = [];
    for (let i = 0; i < count; i++) {
      const k = i * 2.399963;
      const rr = 1.1 * Math.cbrt((i + .5) / Math.max(count, 1));
      const y = 1 - 2 * (i + .5) / Math.max(count, 1);
      const rad = Math.sqrt(1 - y * y);
      out.push({
        x: Math.cos(k) * rad * rr,
        y: y * rr,
        z: Math.sin(k) * rad * rr,
        color: i < Math.round(count * protons / Math.max(1, protons + neutrons)) ? colors.p : colors.n
      });
    }
    return out;
  }
  function drawNucleus() {
    if (!showNucleons) return;
    const pts = nucleusPoints().map(v => ({ ...project(v.x, v.y, v.z), color: v.color })).sort((a, b) => a.depth - b.depth);
    pts.forEach(p => ball(p, 3.8, p.color));
  }
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const bg = ctx.createRadialGradient(width * .5, height * .46, 8, width * .5, height * .5, Math.max(width, height) * .65);
    bg.addColorStop(0, "rgba(34,112,139,.13)");
    bg.addColorStop(1, "rgba(1,10,20,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    if (model === "dalton") {
      const p = project(0, 0, 0), r = 2.05 * 47 * zoom;
      const g = ctx.createRadialGradient(p.x - r * .35, p.y - r * .4, 2, p.x, p.y, r);
      g.addColorStop(0, "#b7f4ff");
      g.addColorStop(.28, "#3c9bb8");
      g.addColorStop(1, "#092d46");
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.shadowColor = "#4ce9ff";
      ctx.shadowBlur = 26;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(124,238,255,.3)";
      ctx.lineWidth = 1;
      ctx.stroke();
      return;
    }
    if (model === "thomson") {
      const p = project(0, 0, 0), r = 1.85 * 47 * zoom;
      const g = ctx.createRadialGradient(p.x - r * .3, p.y - r * .35, 2, p.x, p.y, r);
      g.addColorStop(0, "rgba(104,218,245,.75)");
      g.addColorStop(1, "rgba(17,91,129,.32)");
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(99,222,247,.7)";
      ctx.stroke();
      const n = Math.max(electrons, 8);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + last * .00025 * speed;
        const y = 1 - 2 * (i + .5) / n;
        const rr = 1.48 * Math.sqrt(1 - y * y);
        ball(project(Math.cos(a) * rr, y * 1.48, Math.sin(a) * rr), 4, colors.e, true);
      }
      return;
    }
    if (model === "bohr" || model === "rutherford") {
      const rings = model === "bohr" ? shells(electrons) : [
        Math.ceil(electrons / 3),
        Math.ceil(electrons / 3),
        Math.max(0, electrons - 2 * Math.ceil(electrons / 3))
      ];
      const count = model === "bohr" ? rings.length : 3;
      for (let i = 0; i < count; i++) {
        if (!showShells) continue;
        ctx.strokeStyle = colors.orbit;
        ctx.lineWidth = 1;
        circle3D(model === "bohr" ? 1.35 + i * .8 : 2.15 + i * .43, model === "bohr" ? i * .48 : i * .75);
      }
      drawNucleus();
      const dots = [];
      if (model === "bohr") {
        let idx = 0;
        rings.forEach((n, s) => {
          for (let j = 0; j < n; j++) {
            const a = j / Math.max(n, 1) * Math.PI * 2 + last * .00075 * speed * (j % 2 ? -1 : 1);
            const r = 1.35 + s * .8, t = s * .48;
            dots.push(project(Math.cos(a) * r, Math.sin(a) * r * Math.cos(t), Math.sin(a) * r * Math.sin(t)));
            idx++;
          }
        });
      }
      else for (let i = 0; i < Math.min(electrons, 24); i++) {
        const ring = i % 3, a = i * 2.399 + ring * .8 + last * .0006 * speed, r = 2.15 + ring * .43;
        dots.push(project(Math.cos(a) * r, Math.sin(a) * r * .72, Math.sin(a) * r * .7));
      }
      dots.sort((a, b) => a.depth - b.depth).forEach(p => ball(p, 4.2, colors.e, true));
      return;
    }
    if (model === "quantum") {
      drawNucleus();
      let seed = selected * 101 + orbital.charCodeAt(0) * 23 + 1;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 1250; i++) {
        let x, y, z;
        if (orbital === "s") {
          const u = rand() * 2 - 1;
          const phi = rand() * Math.PI * 2;
          const t = Math.acos(u);
          const r = 1.75 * Math.pow(rand(), .48);
          x = r * Math.sin(t) * Math.cos(phi);
          y = r * Math.cos(t);
          z = r * Math.sin(t) * Math.sin(phi);
        }
        else if (orbital === "p") {
          const sign = rand() < .5 ? -1 : 1, r = .45 + Math.pow(rand(), .65) * 2.1;
          x = sign * r;
          y = (rand() - .5) * .8;
          z = (rand() - .5) * .8;
        }
        else {
          const a = Math.PI / 4 + Math.floor(rand() * 4) * Math.PI / 2;
          const r = .55 + Math.pow(rand(), .65) * 1.8;
          const s = (rand() - .5) * .7;
          x = Math.cos(a) * r - Math.sin(a) * s;
          y = Math.sin(a) * r + Math.cos(a) * s;
          z = (rand() - .5) * .7;
        }
        const p = project(x, y, z);
        ctx.fillStyle = orbital === "s" ? "rgba(76,233,255,.36)" : orbital === "p" ? "rgba(101,183,255,.38)" : "rgba(154,156,255,.4)";
        ctx.fillRect(p.x, p.y, 2, 2);
      }
    }
  }
  function updateFacts() {
    const el = elements[selected - 1];
    $("factZ").textContent = fa(protons);
    $("factP").textContent = fa(protons);
    $("factN").textContent = fa(neutrons);
    $("factE").textContent = fa(electrons);
    $("protonValue").textContent = fa(protons);
    $("neutronValue").textContent = fa(neutrons);
    $("electronValue").textContent = fa(electrons);
    $("hudElement").textContent = (el?.symbol || "") + " · Z=" + protons;
  }
  function build() {
    const c = copy[model];
    $("modelTitle").textContent = c.title;
    $("modelSubtitle").textContent = c.subtitle;
    $("hudModel").textContent = c.hud;
    $("modelExplanation").innerHTML = "<b>" + c.title + "</b><p>" + c.text + "</p>";
    $("orbitalControls").hidden = model !== "quantum";
    document.querySelectorAll(".model-option").forEach(b => b.classList.toggle("active", b.dataset.model === model));
    updateFacts();
    draw();
  }
  function setElement(z) {
    selected = Math.max(1, Math.min(118, Number(z) || 1));
    const el = elements[selected - 1];
    protons = selected;
    neutrons = Math.max(0, mass(el) - selected);
    electrons = selected;
    $("elementSelect").value = String(selected);
    $("protonRange").value = protons;
    $("neutronRange").value = neutrons;
    $("electronRange").value = electrons;
    build();
  }
  function setModel(m) {
    model = m;
    rotX = -.28;
    rotY = .35;
    build();
  }
  function resetCamera() {
    rotX = -.28;
    rotY = .35;
    zoom = 1;
    draw();
  }
  function animate(t) {
    if (!document.hidden) {
      if (auto && !drag) rotY += .0018 * speed;
      if (model === "bohr" || model === "rutherford" || model === "thomson") { }
      draw();
    }
    last = t;
    raf = requestAnimationFrame(animate);
  }
  function enterTeacher() {
    teacherStep = 0;
    $("teacherOverlay").classList.add("active");
    $("teacherOverlay").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    showLesson();
  }
  function exitTeacher() {
    $("teacherOverlay").classList.remove("active");
    $("teacherOverlay").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    $("teacherPause").textContent = "توقف چرخش";
  }
  const lessons = [
    {
      title: "اتم از چه ساخته شده است؟",
      text: "اتم از هسته‌ای شامل پروتون و نوترون و ناحیه‌ای پیرامون آن تشکیل شده که الکترون‌ها در آن توصیف می‌شوند. مقیاس اجزا و فاصله‌ها در این مدل آموزشی واقعی نیست."
    },
    {
      title: "چرا مدل اتمی تغییر کرد؟",
      text: "هر مدل برای توضیح شواهد زمان خود ساخته شد. آزمایش‌ها و داده‌های تازه نشان دادند که بعضی مدل‌ها کافی نیستند و باید توصیف دقیق‌تری ارائه شود."
    },
    {
      title: "هسته؛ مرکز جرم اتم",
      text: "پروتون بار مثبت دارد و نوترون بدون بار الکتریکی است. تقریباً تمام جرم اتم در هسته متمرکز است، در حالی که اندازهٔ اتم بسیار بزرگ‌تر از هسته است."
    },
    {
      title: "لایه‌ها در مدل بور",
      text: "مدل بور برای اتم هیدروژن ترازهای انرژی گسسته را معرفی کرد. حلقه‌های این نمایش برای آموزش‌اند؛ در مدل کوانتومی الکترون مسیر دایره‌ای مشخصی ندارد."
    },
    {
      title: "از مسیر به احتمال",
      text: "مدل کوانتومی به‌جای مسیر دقیق، توزیع احتمال یافتن الکترون را توصیف می‌کند. اوربیتال‌ها شکل‌های ریاضی این توزیع‌اند و ابر نمایش‌داده‌شده صرفاً یک تصویر شماتیک است."
    }
  ];
  function showLesson() {
    const l = lessons[teacherStep];
    $("lessonKicker").textContent = "درس تعاملی · ساختار اتم · " + fa(teacherStep + 1);
    $("lessonTitle").textContent = l.title;
    $("lessonText").textContent = l.text;
    $("lessonCount").textContent = fa(teacherStep + 1) + " از " + fa(lessons.length);
    $("lessonPrev").disabled = teacherStep === 0;
    $("lessonNext").textContent = teacherStep === lessons.length - 1 ? "پایان درس" : "مرحلهٔ بعد";
    setModel(["dalton", "thomson", "rutherford", "bohr", "quantum"][teacherStep]);
  }
  $("elementSelect").addEventListener("change", e => setElement(e.target.value));
  $("protonRange").addEventListener("input", e => {
    protons = Number(e.target.value);
    selected = Math.max(1, Math.min(118, protons));
    $("elementSelect").value = String(selected);
    updateFacts();
    draw();
  });
  $("neutronRange").addEventListener("input", e => {
    neutrons = Number(e.target.value);
    updateFacts();
    draw();
  });
  $("electronRange").addEventListener("input", e => {
    electrons = Number(e.target.value);
    updateFacts();
    draw();
  });
  $("resetElement").addEventListener("click", () => setElement(selected));
  document.querySelectorAll(".model-option").forEach(b => b.addEventListener("click", () => setModel(b.dataset.model)));
  $("orbitalType").addEventListener("change", e => {
    orbital = e.target.value;
    draw();
  });
  $("showShells").addEventListener("change", e => {
    showShells = e.target.checked;
    draw();
  });
  $("showNucleons").addEventListener("change", e => {
    showNucleons = e.target.checked;
    draw();
  });
  $("autoRotate").addEventListener("change", e => auto = e.target.checked);
  $("speedRange").addEventListener("input", e => {
    speed = Number(e.target.value);
    $("speedValue").textContent = fa(speed) + "×";
  });
  $("resetCamera").addEventListener("click", resetCamera);
  $("fullscreenBtn").addEventListener("click", () => {
    const el = $("atomStage");
    if (!document.fullscreenElement) el.requestFullscreen?.(); else document.exitFullscreen?.();
  });
  $("teacherMode").addEventListener("click", enterTeacher);
  $("exitTeacher").addEventListener("click", exitTeacher);
  $("lessonPrev").addEventListener("click", () => {
    teacherStep = Math.max(0, teacherStep - 1);
    showLesson();
  });
  $("lessonNext").addEventListener("click", () => {
    if (teacherStep === lessons.length - 1) {
      exitTeacher();
      return;
    }
    teacherStep++;
    showLesson();
  });
  $("teacherPause").addEventListener("click", () => {
    auto = !auto;
    $("autoRotate").checked = auto;
    $("teacherPause").textContent = auto ? "توقف چرخش" : "ادامهٔ چرخش";
  });
  canvas.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY };
    rotY += dx * .008;
    rotX = Math.max(-1.35, Math.min(1.35, rotX + dy * .008));
    draw();
  });
  const stop = () => {
    drag = null;
    canvas.style.cursor = "grab";
  };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    zoom = Math.max(.55, Math.min(1.8, zoom * Math.exp(-e.deltaY * .001)));
    draw();
  }, { passive: false });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !raf) raf = requestAnimationFrame(animate);
  });
  document.addEventListener("keydown", e => {
    if (!$("teacherOverlay").classList.contains("active")) return;
    if (e.key === "Escape") exitTeacher();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") $("lessonNext").click();
  });
  setElement(6);
  loading.hidden = true;
  resize();
  raf = requestAnimationFrame(animate);
})();
