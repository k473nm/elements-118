(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  const selectors = [
    ".hero-copy",
    ".hero-visual",
    ".hero-stats",
    ".section-heading",
    ".toolbar",
    ".legend",
    ".table-scroll",
    ".table-actions",
    ".detail-section",
    ".about",
    ".tools-hero",
    ".tool-panel",
    ".data-note",
    "footer"
  ];
  const targets = document.querySelectorAll(selectors.join(","));
  if (!targets.length) return;

  document.documentElement.classList.add("motion-ready");
  targets.forEach((el, index) => {
    el.classList.add("motion-reveal");
    // Hero columns enter from opposite sides; following sections alternate.
    if (el.matches(".hero-copy, .tools-hero, .section-heading, .legend, .table-actions, .about, .tool-panel:nth-of-type(odd)")) {
      el.classList.add("motion-from-left");
    } else if (el.matches(".hero-visual, .hero-stats, .toolbar, .table-scroll, .detail-section, .data-note, footer")) {
      el.classList.add("motion-from-right");
    } else {
      el.classList.add(index % 2 === 0 ? "motion-from-left" : "motion-from-right");
    }
    el.style.setProperty("--motion-delay", (index % 3) * 75 + "ms");
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  targets.forEach(el => observer.observe(el));
})();
