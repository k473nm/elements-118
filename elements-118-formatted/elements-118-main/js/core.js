(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const formatNumber = (value, options = {}) =>
    new Intl.NumberFormat("fa-IR", options).format(value);

  window.MendeleevCore = Object.freeze({
    byId,
    formatNumber
  });
})();
