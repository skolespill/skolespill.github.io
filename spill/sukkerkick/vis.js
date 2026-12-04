/* Bilder til matteoppgavene (grupper med godterier, tierramme, brøksirkel, tallinje, rektangel og trekant).
   Delt mellom Sukkerkick og Kaketårnet. img(navn) gir et ferdig lastet bilde (candy, gummy) eller null. */
(function () {
  "use strict";
  // Tegnes i dobbel oppløsning (760x340) med koordinater 380x170. Returnerer en kort bildetekst.
  const INK = "#3b2a4a";
  function draw(c, v, img) {
    const w = 380, h = v.t === "groups" && v.g > 3 ? 240 : 170;
    if (c.height !== h * 2) c.height = h * 2;
    const x = c.getContext("2d");
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.clearRect(0, 0, w, h);
    x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    const font = (px) => `800 ${px}px Nunito, 'Segoe UI', system-ui, sans-serif`;
    const rr = (X, Y, W2, H2, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, W2, H2, r) : x.rect(X, Y, W2, H2); };
    const sweet = (kind, cx, cy, size, faded) => {
      x.save(); if (faded) x.globalAlpha = 0.28;
      const im = img(kind);
      if (im) {
        const ar = im.naturalWidth / im.naturalHeight, dw = ar >= 1 ? size : size * ar, dh = ar >= 1 ? size / ar : size;
        x.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh);
      } else { x.fillStyle = kind === "gummy" ? "#34c39c" : "#ff9a3c"; x.beginPath(); x.arc(cx, cy, size * 0.4, 0, 7); x.fill(); }
      x.restore();
      if (faded) { x.strokeStyle = "#d95b4f"; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(cx - size * 0.4, cy + size * 0.4); x.lineTo(cx + size * 0.4, cy - size * 0.4); x.stroke(); }
    };
    // Legger n ting i rader på 5 (som en tierramme), sentrert i et felt.
    const grid = (n, kind, cx, cy, maxW, maxH, opts = {}) => {
      const cols = opts.cols || Math.min(n, 5), rows = Math.ceil(n / cols);
      const cell = Math.min(opts.max || 34, maxW / cols, maxH / rows);
      for (let i = 0; i < n; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        const px = cx + (col - (cols - 1) / 2) * cell, py = cy + (row - (rows - 1) / 2) * cell;
        sweet(kind, px, py, cell * 0.95, opts.fadeFrom != null && i >= opts.fadeFrom);
      }
    };
    const tray = (X, Y, W2, H2) => { rr(X, Y, W2, H2, 14); x.fillStyle = "#fff3e2"; x.fill(); x.strokeStyle = "#efd7b8"; x.lineWidth = 2.5; x.stroke(); };

    if (v.t === "count") {
      const rows = Math.ceil(v.n / 5);
      for (let r = 0; r < rows; r++) {
        const k = Math.min(5, v.n - r * 5);
        grid(k, "candy", w / 2, h / 2 + (r - (rows - 1) / 2) * 40, 210, 40, { cols: 5, max: 40 });
      }
      return "";
    }
    if (v.t === "two") {
      tray(8, 10, 160, 150); tray(212, 10, 160, 150);
      grid(v.a, "candy", 88, 85, 150, 140, { max: 30 });
      grid(v.b, "gummy", 292, 85, 150, 140, { max: 30 });
      x.fillStyle = INK; x.font = font(40); x.fillText("+", 190, 85);
      return `${v.a} godterier og ${v.b} gummibjørner`;
    }
    if (v.t === "take") {
      tray(20, 10, 340, 150);
      grid(v.a, "candy", w / 2, 85, 320, 130, { max: 46, fadeFrom: v.a - v.b });
      return `${v.a} godterier. ${v.b} er spist opp.`;
    }
    if (v.t === "ten") {
      const s = 48, x0 = w / 2 - s * 2.5, y0 = (h - 2 * s) / 2 - 8;
      for (let i = 0; i < 10; i++) {
        const cx = x0 + (i % 5) * s + s / 2, cy = y0 + Math.floor(i / 5) * s + s / 2;
        rr(cx - s / 2 + 2, cy - s / 2 + 2, s - 4, s - 4, 8); x.fillStyle = "#fff"; x.fill(); x.strokeStyle = "#d8c7e6"; x.lineWidth = 2; x.stroke();
        if (i < v.a) sweet("candy", cx, cy, s * 0.78);
      }
      return "Hvor mange tomme ruter er det?";
    }
    if (v.t === "groups") {
      const g = v.g, e = v.e;
      const perRow = g <= 3 ? g : Math.ceil(g / 2), trayRows = g <= 3 ? 1 : 2, gap = 10;
      const tw = (w - gap * (perRow + 1)) / perRow, th = (h - gap * (trayRows + 1)) / trayRows;
      const cols = e <= 3 ? e : e === 4 ? 2 : e <= 6 ? 3 : e <= 8 ? 4 : 5;
      for (let i = 0; i < g; i++) {
        const row = Math.floor(i / perRow), inRow = row === trayRows - 1 ? g - perRow * (trayRows - 1) : perRow;
        const offset = (perRow - inRow) * (tw + gap) / 2;
        const X = gap + offset + (i % perRow) * (tw + gap), Y = gap + row * (th + gap);
        tray(X, Y, tw, th);
        grid(e, "candy", X + tw / 2, Y + th / 2, tw - 12, th - 12, { cols, max: 40 });
      }
      return `${g} ${g === 1 ? "gruppe" : "grupper"} med ${e} i hver`;
    }
    if (v.t === "frac") {
      const cx = w / 2, cy = h / 2, r = 70;
      for (let i = 0; i < v.b; i++) {
        const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / v.b, a1 = a0 + (2 * Math.PI) / v.b;
        x.fillStyle = i < v.a ? "#ffb347" : "#fff"; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a0, a1); x.closePath(); x.fill();
        x.strokeStyle = "#c79a6a"; x.lineWidth = 3; x.stroke();
      }
      return `${v.a} av ${v.b} like store deler er farget`;
    }
    if (v.t === "line") {
      const lo = Math.min(-10, v.from, v.to), hi = Math.max(10, v.from, v.to);
      const X = (n) => 22 + ((n - lo) / (hi - lo)) * (w - 44);
      x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(12, 95); x.lineTo(w - 12, 95); x.stroke();
      x.font = font(13); x.fillStyle = INK;
      for (let n = lo; n <= hi; n++) {
        x.lineWidth = n % 5 === 0 ? 3 : 1.5; x.beginPath(); x.moveTo(X(n), n % 5 === 0 ? 86 : 90); x.lineTo(X(n), n % 5 === 0 ? 104 : 100); x.stroke();
        if (n % 5 === 0) x.fillText(Matte.fmt(n), X(n), 120);
      }
      x.fillStyle = "#4aa3ff"; x.beginPath(); x.arc(X(v.from), 95, 9, 0, 7); x.fill();
      x.font = font(15); x.fillStyle = "#2a78cc"; x.fillText("start", X(v.from), 70);
      return "";
    }
    if (v.t === "rect") {
      const s = Math.min(24, 120 / v.h, 300 / v.w), rw = v.w * s, rh = v.h * s, x0 = (w - rw) / 2, y0 = (h - rh) / 2 - 6;
      x.fillStyle = "#e5f3ff"; x.fillRect(x0, y0, rw, rh);
      x.strokeStyle = "rgba(42,120,204,.3)"; x.lineWidth = 1;
      for (let i = 1; i < v.w; i++) { x.beginPath(); x.moveTo(x0 + i * s, y0); x.lineTo(x0 + i * s, y0 + rh); x.stroke(); }
      for (let i = 1; i < v.h; i++) { x.beginPath(); x.moveTo(x0, y0 + i * s); x.lineTo(x0 + rw, y0 + i * s); x.stroke(); }
      x.strokeStyle = "#2a78cc"; x.lineWidth = 3; x.strokeRect(x0, y0, rw, rh);
      x.fillStyle = INK; x.font = font(15);
      x.fillText(v.w + " cm", w / 2, y0 + rh + 14); x.fillText(v.h + " cm", x0 - 28, y0 + rh / 2);
      return "";
    }
    if (v.t === "tri") {
      const s = Math.min(12, 120 / v.h, 300 / v.g), gw = v.g * s, hh = v.h * s, x0 = (w - gw) / 2, yb = h - 22;
      x.fillStyle = "#e5f3ff"; x.strokeStyle = "#2a78cc"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(x0, yb); x.lineTo(x0 + gw, yb); x.lineTo(x0 + gw * 0.3, yb - hh); x.closePath(); x.fill(); x.stroke();
      x.setLineDash([5, 4]); x.beginPath(); x.moveTo(x0 + gw * 0.3, yb); x.lineTo(x0 + gw * 0.3, yb - hh); x.stroke(); x.setLineDash([]);
      x.fillStyle = INK; x.font = font(15);
      x.fillText(v.g + " cm", w / 2, yb + 13); x.fillText(v.h + " cm", x0 + gw * 0.3 - 28, yb - hh / 2);
      return "";
    }
    return "";
  }
  window.MatteVis = { draw };
})();
