(() => {
  let canvas = null, ctx = null, pixelRatio = 1, rotationY = .55, rotationX = .28, zoom = 1;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let activeZ = 1;
  let frame = 0;
  let lastTime = 0;
  let visible = !document.hidden;
  let inView = true;
  let observer = null;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;
  const colors = {
    dark: {
      line: "#42dff4",
      electron: "#74efff",
      nucleus: "#173f59",
      proton: "#ff987d",
      neutron: "#9ab1c4",
      text: "#8da5b9",
      glow: "#24d9ef"
    },
    light: {
      line: "#168ca4",
      electron: "#008da8",
      nucleus: "#bfe8ef",
      proton: "#c75b43",
      neutron: "#607d91",
      text: "#60788c",
      glow: "#168ca4"
    }
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function project(x, y, z, cx, cy, scale) {
    const cy0 = Math.cos(rotationY);
    const sy = Math.sin(rotationY);
    const cx0 = Math.cos(rotationX);
    const sx = Math.sin(rotationX);
    const x1 = x * cy0 - z * sy, z1 = x * sy + z * cy;
    const y1 = y * cx0 - z1 * sx, z2 = y * sx + z1 * cx0;
    const perspective = 700 / (700 + z2 * scale * .28);
    return { x: cx + x1 * scale * perspective, y: cy + y1 * scale * perspective, z: z2 };
  }
  function draw(time = 0) {
    if (!canvas || !ctx || !canvas.isConnected) return;
    const w = canvas.width / pixelRatio, h = canvas.height / pixelRatio, cx = w / 2, cy = h * .49;
    const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const p = colors[theme];
    const d = window.ELEMENT_DETAILS?.[activeZ] || {};
    const shells = Array.isArray(d.shells) && d.shells.length ? d.shells : [activeZ];
    const scale = Math.min(w, h) * .0030 * zoom, items = [];
    ctx.clearRect(0, 0, w, h);
    // Soft radial backdrop
    const haze = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(w, h) * .47);
    haze.addColorStop(0, theme === "light" ? "#dff5f8aa" : "#12384c88");
    haze.addColorStop(1, "transparent");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);
    // Orbital paths and animated electrons
    shells.forEach((amount, index) => {
      const radius = 27 + index * 24, tilt = index * .48, flatten = .76;
      const pointAt = t => project(
        Math.cos(t) * radius,
        Math.sin(t) * radius * flatten * Math.cos(tilt),
        Math.sin(t) * radius * flatten * Math.sin(tilt), cx, cy, scale
      );
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const q = pointAt(i / 120 * Math.PI * 2);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      }
      ctx.closePath();
      ctx.strokeStyle = p.line + (index === shells.length - 1 ? "bb" : "65");
      ctx.lineWidth = index === shells.length - 1 ? 1.7 : 1.15;
      ctx.stroke();
      const shown = Math.min(amount, 32);
      for (let j = 0; j < shown; j++) {
        const speed = (.00032 + (index % 3) * .000055) * (j % 2 ? -1 : 1);
        const angle = (j / shown) * Math.PI * 2 + index * .31 + time * speed;
        const q = pointAt(angle);
        items.push({ ...q, r: Math.max(2.8, 4.1 - index * .12), outer: index === shells.length - 1 });
      }
    });
    // Nucleus: compact cluster of protons and neutrons (schematic)
    const nucleons = Math.min(Math.max(4, activeZ), 42), nucleus = [];
    for (let i = 0; i < nucleons; i++) {
      const t = i * 2.3999632297, rr = 3.1 * Math.sqrt(i), z = Math.sin(i * 1.71) * 5;
      const q = project(Math.cos(t) * rr, Math.sin(t) * rr, z, cx, cy, scale);
      nucleus.push({ ...q, color: i < Math.ceil(nucleons / 2) ? p.proton : p.neutron });
    }
    const nucleusGlow = ctx.createRadialGradient(cx - 5, cy - 7, 1, cx, cy, 23 * scale / 1.1);
    nucleusGlow.addColorStop(0, theme === "light" ? "#ffffff" : "#c5fbff");
    nucleusGlow.addColorStop(1, p.nucleus);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(12, 15 * scale), 0, Math.PI * 2);
    ctx.fillStyle = nucleusGlow;
    ctx.shadowColor = p.glow;
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;
    nucleus.sort((a, b) => a.z - b.z).forEach(q => {
      ctx.beginPath();
      ctx.arc(q.x, q.y, Math.max(1.7, 2.4 * scale), 0, Math.PI * 2);
      ctx.fillStyle = q.color;
      ctx.fill();
    });
    items.sort((a, b) => a.z - b.z).forEach(q => {
      ctx.globalAlpha = clamp(.72 + q.z / 180, .48, 1);
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      ctx.fillStyle = p.electron;
      ctx.shadowColor = p.electron;
      ctx.shadowBlur = q.outer ? 13 : 8;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(q.x - q.r * .28, q.y - q.r * .3, Math.max(.7, q.r * .22), 0, Math.PI * 2);
      ctx.fillStyle = "#ffffffaa";
      ctx.fill();
    });
    // Compact legend and atomic number
    ctx.textAlign = "center";
    ctx.font = "10px Vazirmatn, sans-serif";
    ctx.fillStyle = p.text;
    ctx.fillText("هسته", cx, cy + Math.max(18, 21 * scale));
    ctx.textAlign = "right";
    ctx.fillText("Z = " + activeZ, w - 14, h - 14);
    ctx.textAlign = "left";
    ctx.fillStyle = p.proton;
    ctx.fillText("● پروتون", 14, h - 14);
    ctx.fillStyle = p.neutron;
    ctx.fillText("● نوترون", 86, h - 14);
    ctx.fillStyle = p.electron;
    ctx.fillText("● الکترون", 158, h - 14);
  }
  function animate(now) {
    if (!visible || !inView || !canvas?.isConnected || reducedMotion) {
      frame = 0;
      lastTime = 0;
      return;
    }
    if (!dragging && !reducedMotion && lastTime) rotationY += (now - lastTime) * .00012;
    lastTime = now;
    draw(now);
    frame = requestAnimationFrame(animate);
  }
  function start() {
    if (!frame && visible && inView && !reducedMotion) frame = requestAnimationFrame(animate);
  }
  window.renderAtom3D = z => {
    activeZ = z;
    canvas = document.getElementById("atomCanvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect(), ratio = Math.min(window.devicePixelRatio || 1, 2);
    pixelRatio = ratio;
    const width = Math.max(280, rect.width || 360), height = Math.min(340, Math.max(230, width * .56));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.aspectRatio = width + "/" + height;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
    start();
  };
  document.addEventListener("pointerdown", e => {
    if (e.target?.id !== "atomCanvas") return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    e.target.setPointerCapture?.(e.pointerId);
  });
  document.addEventListener("pointermove", e => {
    if (!dragging) return;
    rotationY += (e.clientX - lastX) * .009;
    rotationX = clamp(rotationX + (e.clientY - lastY) * .009, -1.25, 1.25);
    lastX = e.clientX;
    lastY = e.clientY;
    draw();
  });
  document.addEventListener("pointerup", () => {
    dragging = false;
  });
  document.addEventListener("pointercancel", () => {
    dragging = false;
  });
  document.addEventListener("wheel", e => {
    if (e.target?.id !== "atomCanvas") return;
    zoom = clamp(zoom + (e.deltaY < 0 ? .08 : -.08), .7, 1.65);
    draw();
  }, { passive: true });
  window.addEventListener("resize", () => {
    if (canvas?.isConnected) window.renderAtom3D(activeZ);
  });
  document.addEventListener("click", e => {
    if (e.target?.closest(".theme-toggle")) draw();
  });
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    lastTime = 0;
    if (visible) start(); else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
})();
