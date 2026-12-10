(() => {
  const $ = window.MendeleevCore.byId;
  const tbody = $("dataRows");
  let rows = [[1, 2.1], [2, 3.4], [3, 4.2], [4, 5.8], [5, 6.1]];
  const fa = n => window.MendeleevCore.formatNumber(n, { maximumFractionDigits: 3 });
  const clean = n => Number.isFinite(n) ? Number(n.toFixed(5)) : null;
  function renderRows() {
    tbody.innerHTML = "";
    rows.forEach((r, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = '<td>' +
        fa(i + 1) +
        '</td><td><input type="number" step="any" aria-label="مقدار X ردیف ' +
        (i + 1) +
        '" value="' +
        r[0] +
        '"></td><td><input type="number" step="any" aria-label="مقدار Y ردیف ' +
        (i + 1) +
        '" value="' +
        r[1] +
        '"></td><td><button class="remove-row" aria-label="حذف ردیف ' +
        (i + 1) +
        '">×</button></td>';
      const inputs = tr.querySelectorAll("input");
      inputs[0].addEventListener("change", e => {
        rows[i][0] = e.target.value === "" ? null : Number(e.target.value);
        update();
      });
      inputs[1].addEventListener("change", e => {
        rows[i][1] = e.target.value === "" ? null : Number(e.target.value);
        update();
      });
      tr.querySelector("button").addEventListener("click", () => {
        rows.splice(i, 1);
        renderRows();
        update();
      });
      tbody.appendChild(tr);
    });
    $("rowCount").textContent = fa(rows.length) + " ردیف داده";
  }
  function valid() {
    return rows.filter(r => Number.isFinite(Number(r[0])) && Number.isFinite(Number(r[1])) && r[0] !== null && r[1] !== null).map(r => [Number(r[0]), Number(r[1])]);
  }
  function stats(data) {
    const n = data.length;
    if (!n) return null;
    const ys = data.map(d => d[1]);
    const mean = ys.reduce((a, b) => a + b, 0) / n;
    const min = Math.min(...ys);
    const max = Math.max(...ys);
    const mx = data.reduce((a, d) => a + d[0], 0) / n;
    const my = mean;
    let numerator = 0, denominator = 0;
    data.forEach(d => {
      numerator += (d[0] - mx) * (d[1] - my);
      denominator += (d[0] - mx) ** 2;
    });
    const slope = denominator ? numerator / denominator : null;
    return { n, mean, min, max, slope, intercept: slope === null ? null : my - slope * mx };
  }
  function draw(data, s) {
    const canvas = $("labChart");
    const ctx = canvas.getContext("2d");
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(280, box.width);
    const h = Math.max(220, box.height);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!data.length) return;
    const pad = { l: 48, r: 18, t: 20, b: 42 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    let xs = data.map(d => d[0]);
    let ys = data.map(d => d[1]);
    let xmin = Math.min(...xs);
    let xmax = Math.max(...xs);
    let ymin = Math.min(...ys);
    let ymax = Math.max(...ys);
    if (xmin === xmax) {
      xmin -= 1;
      xmax += 1;
    }
    if (ymin === ymax) {
      ymin -= 1;
      ymax += 1;
    }
    const xpad = (xmax - xmin) * .08, ypad = (ymax - ymin) * .12;
    xmin -= xpad;
    xmax += xpad;
    ymin -= ypad;
    ymax += ypad;
    const X = x => pad.l + (x - xmin) / (xmax - xmin) * pw;
    const Y = y => pad.t + ph - (y - ymin) / (ymax - ymin) * ph;
    const light = document.documentElement.dataset.theme === "light";
    const grid = light ? "#d5e3eb" : "#294256";
    const text = light ? "#557084" : "#9ab1c1";
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = text;
    ctx.font = "10px Vazirmatn, sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + i * ph / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      const val = ymax - i * (ymax - ymin) / 4;
      ctx.fillText(val.toPrecision(3), pad.l - 23, y + 3);
    }
    for (let i = 0; i <= 4; i++) {
      const x = pad.l + i * pw / 4;
      ctx.beginPath();
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
      ctx.stroke();
      const val = xmin + i * (xmax - xmin) / 4;
      ctx.fillText(val.toPrecision(3), x, h - 17);
    }
    ctx.strokeStyle = text;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(w - pad.r, pad.t + ph);
    ctx.stroke();
    const type = $("chartType").value;
    ctx.strokeStyle = "#39cfe8";
    ctx.fillStyle = "#39cfe8";
    ctx.lineWidth = 2;
    if (type === "line" || type === "bar") {
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = X(d[0]), y = Y(d[1]);
        if (type === "line") {
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        } else {
          ctx.fillRect(x - Math.max(3, pw / data.length * .18), y, Math.max(6, pw / data.length * .36), pad.t + ph - y);
        }
      });
      if (type === "line") ctx.stroke();
    }
    data.forEach(d => {
      ctx.beginPath();
      ctx.arc(X(d[0]), Y(d[1]), 4, 0, Math.PI * 2);
      ctx.fill();
    });
    if (s?.slope !== null && $("showTrend").checked) {
      const a = s.slope * xmin + s.intercept, b = s.slope * xmax + s.intercept;
      ctx.strokeStyle = "#ffb45c";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(X(xmin), Y(a));
      ctx.lineTo(X(xmax), Y(b));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = text;
    ctx.textAlign = "center";
    ctx.fillText($("xLabel").value || "X" + ($("xUnit").value ? " (" + $("xUnit").value + ")" : ""), pad.l + pw / 2, h - 2);
    ctx.save();
    ctx.translate(12, pad.t + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText($("yLabel").value || "Y", 0, 0);
    ctx.restore();
  }
  function update() {
    const data = valid(), s = stats(data);
    $("chartEmpty").style.display = data.length >= 2 ? "none" : "grid";
    $("statCount").textContent = s ? fa(s.n) : "—";
    $("statMean").textContent = s ? fa(s.mean) : "—";
    $("statMin").textContent = s ? fa(s.min) : "—";
    $("statMax").textContent = s ? fa(s.max) : "—";
    $("statSlope").textContent = s && s.slope !== null ? fa(s.slope) : "نامعین";
    if (s && s.n >= 2) {
      const direction = s.slope > 0 ? "افزایشی" : s.slope < 0 ? "کاهشی" : "تقریباً ثابت";
      $("interpretation").textContent = "در " +
        fa(s.n) +
        " دادهٔ معتبر، میانگین Y برابر " +
        fa(s.mean) +
        " است. شیب خط روند " +
        (s.slope === null ? "قابل محاسبه نیست" : fa(s.slope)) +
        " است؛ روند خطی کلی " +
        direction +
        " دیده می‌شود. این توصیف آماری به‌تنهایی علت و معلول را اثبات نمی‌کند.";
    } else {
      $("interpretation").textContent = "برای تحلیل روند، دست‌کم دو ردیف دادهٔ عددی معتبر وارد کن.";
    }
    draw(data, s);
  }
  $("addRow").addEventListener("click", () => {
    const last = rows.at(-1) || [0, 0];
    rows.push([Number(last[0]) + 1, Number(last[1])]);
    renderRows();
    update();
  });
  $("loadExample").addEventListener("click", () => {
    rows = [[1, 2.1], [2, 3.4], [3, 4.2], [4, 5.8], [5, 6.1]];
    $("experimentTitle").value = "نمونهٔ آموزشی داده‌های آزمایش";
    $("xLabel").value = "شمارهٔ اندازه‌گیری";
    $("xUnit").value = "";
    $("yLabel").value = "مقدار مشاهده‌شده";
    $("yUnit").value = "واحد دلخواه";
    renderRows();
    update();
  });
  $("drawChart").addEventListener("click", update);
  $("chartType").addEventListener("change", update);
  $("showTrend").addEventListener("change", update);
  ["xLabel", "xUnit", "yLabel", "yUnit"].forEach(id => $(id).addEventListener("input", () => {
    $("xHead").textContent = $("xLabel").value || "X";
    $("yHead").textContent = $("yLabel").value || "Y";
    update();
  }));
  $("clearData").addEventListener("click", () => {
    rows = [];
    renderRows();
    update();
  });
  $("downloadCsv").addEventListener("click", () => {
    const data = valid();
    if (!data.length) return;
    const bom = "\ufeff";
    const csv = bom +
      [
        $("experimentTitle").value,
        $("xLabel").value + " (" + $("xUnit").value + ")",
        $("yLabel").value + " (" + $("yUnit").value + ")",
        "",
        ...data.map((d, i) => (i + 1) + "," + d[0] + "," + d[1])
      ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mendeleev-lab-data.csv";
    a.click();
    URL.revokeObjectURL(url);
  });
  window.addEventListener("resize", update);
  document.addEventListener("click", e => {
    if (e.target.closest(".theme-toggle")) update();
  });
  renderRows();
  update();
})();
