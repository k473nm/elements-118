(() => {
  const root = document.documentElement;
  const button = document.getElementById("themeToggle");
  const meta = document.querySelector('meta[name="theme-color"]');
  const sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z"/></svg>';
  function sync() {
    const dark = root.dataset.theme !== "light";
    if (button) {
      const icon = button.querySelector(".theme-icon"), label = button.querySelector(".theme-label");
      if (icon) icon.innerHTML = dark ? sun : moon;
      if (label) label.textContent = dark ? "حالت روشن" : "حالت تیره";
      button.setAttribute("aria-label", dark ? "تغییر به حالت روشن" : "تغییر به حالت تیره");
      button.setAttribute("aria-pressed", String(!dark));
    }
    if (meta) meta.content = dark ? "#071321" : "#f2f7fb";
  }
  sync();
  button?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("mendeleev-theme", next);
    } catch (e) { }
    sync();
  });
})();
