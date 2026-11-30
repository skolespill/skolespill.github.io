/* Sukkerkick: alle verdenene på vei opp til verdensrommet, og de små tingene som svever i hver av dem.
   Bakgrunnene er de fire bildene i assets/, fargelagt på nytt for hver verden, med tegnede detaljer oppå. */
(function () {
  "use strict";

  // Hver verden: navn, bilde, fargetone (null = bildet som det er), hvor sterk fargen er,
  // hvor mørk himmelen er (0 = dag, 1 = verdensrom), detaljer, plattformer og sang.
  const S = "bg_sky", R = "bg_sunset", V = "bg_space";
  const RAW = [
    ["Kakeland", S, null, 0, 0, ["clouds"], ["cake", "cake", "muffin"], "kake"],
    ["Muffinbakken", S, null, 0, 0, ["clouds", "float:muffin"], ["muffin", "cake", "muffin"], "kake"],
    ["Sukkerskyene", S, null, 0, 0, ["clouds", "lollipops"], ["macaron", "donut", "cake"], "kake"],
    ["Ballongbyen", S, 195, 0.25, 0, ["balloons", "clouds"], ["cake", "macaron", "donut"], "kake"],
    ["Dragehimmelen", S, 165, 0.45, 0, ["kites", "clouds"], ["donut", "cake", "muffin"], "kake"],
    ["Fuglefjellet", S, 45, 0.3, 0, ["birds", "clouds"], ["chocolate", "cake", "macaron"], "kake"],
    ["Sommerfugldalen", S, 125, 0.45, 0, ["butterflies", "clouds"], ["macaron", "muffin", "donut"], "kake"],
    ["Bobleskyene", S, 180, 0.5, 0, ["bubbles"], ["donut", "macaron", "cake"], "sky"],
    ["Rosaskyene", S, 330, 0.55, 0, ["hearts", "clouds"], ["macaron", "cake", "muffin"], "sky"],
    ["Gummibjørnhimmelen", S, 285, 0.4, 0, ["float:gummy", "clouds"], ["donut", "chocolate", "macaron"], "sky"],
    ["Snøskyene", S, 210, 0.2, 0.05, ["snow", "clouds"], ["cake", "macaron", "muffin"], "sky"],
    ["Godteriregnet", S, 250, 0.35, 0, ["float:candy", "clouds"], ["chocolate", "donut", "cake"], "sky"],
    ["Smultringskyene", S, 30, 0.3, 0, ["float:donut", "clouds"], ["donut", "donut", "macaron"], "sky"],
    ["Regnbuelandet", R, null, 0, 0, ["sparkles"], ["chocolate", "donut", "muffin"], "regnbue"],
    ["Gummibjørnøyene", R, 310, 0.3, 0, ["float:gummy", "sparkles"], ["muffin", "chocolate", "cake"], "regnbue"],
    ["Solnedgangen", R, 22, 0.35, 0, ["sunrays", "birds"], ["cake", "chocolate", "donut"], "regnbue"],
    ["Karamellhimmelen", R, 38, 0.55, 0, ["float:candy", "sparkles"], ["chocolate", "macaron", "muffin"], "regnbue"],
    ["Makronhagen", R, 320, 0.4, 0, ["float:macaron", "butterflies"], ["macaron", "macaron", "donut"], "regnbue"],
    ["Lykteskyene", R, 270, 0.45, 0.25, ["lanterns"], ["donut", "chocolate", "cake"], "regnbue"],
    ["Fyrfluekvelden", R, 235, 0.55, 0.4, ["fireflies", "sparkles"], ["muffin", "donut", "macaron"], "regnbue"],
    ["Blåtimen", R, 215, 0.6, 0.55, ["stars", "fireflies"], ["chocolate", "macaron", "donut"], "regnbue"],
    ["Nordlyset", V, 170, 0.55, 0.9, ["aurora", "stars"], ["donut", "macaron", "chocolate"], "rom"],
    ["Månen", V, 225, 0.4, 0.9, ["moon", "stars"], ["macaron", "donut", "cake"], "rom"],
    ["Stjerneskuddene", V, null, 0, 1, ["comets", "stars"], ["donut", "chocolate", "macaron"], "rom"],
    ["Marsipan-Mars", V, 12, 0.5, 0.9, ["planet:mars", "stars"], ["chocolate", "muffin", "donut"], "rom"],
    ["Saturns sukkerringer", V, 40, 0.4, 0.9, ["planets", "stars"], ["donut", "macaron", "cake"], "rom"],
    ["Melkeveien", V, 240, 0.4, 1, ["milky", "stars"], ["macaron", "chocolate", "donut"], "rom"],
    ["Stjernetåken", V, 310, 0.55, 0.9, ["nebula", "stars"], ["donut", "muffin", "macaron"], "rom"],
    ["Romvesen-vennene", V, 120, 0.45, 0.95, ["ufo", "stars"], ["chocolate", "donut", "cake"], "rom"],
    ["Sjokoladeplaneten", V, 25, 0.6, 0.95, ["planet:choco", "float:candy", "stars"], ["chocolate", "chocolate", "donut"], "rom"],
    ["Isplaneten", V, 190, 0.6, 0.9, ["planet:ice", "snow"], ["macaron", "donut", "cake"], "rom"],
    ["Romgeléene", V, 290, 0.5, 0.95, ["jellies", "stars"], ["donut", "macaron", "muffin"], "rom"],
    ["Galaksevirvelen", V, 265, 0.5, 1, ["spiral", "stars"], ["chocolate", "donut", "macaron"], "rom"],
    ["Krystallstjernene", V, 200, 0.45, 0.95, ["crystals", "stars"], ["macaron", "chocolate", "donut"], "rom"],
    ["Kometkarusellen", V, 335, 0.4, 1, ["comets", "float:star", "stars"], ["donut", "macaron", "chocolate"], "rom"],
    ["Godterirommet", V, null, 0, 1, ["stars", "float:star", "comets"], ["donut", "macaron", "chocolate"], "rom"],
  ];
  // Verdenene blir litt lengre jo høyere opp du kommer (140 m nederst, 280 m øverst).
  let from = 0;
  const list = RAW.map(([name, img, hue, tint, dark, deco, plats, song], i) => {
    const z = { name, img, hue, tint, dark, deco, plats, song, from };
    from += 140 + i * 4;
    return z;
  });
  const TOP = from; // Her er toppen av universet. Etterpå starter runde 2.

  // ---------- Bakgrunnsbilde i verdenens farger ----------
  const canFilter = (() => { try { return typeof document.createElement("canvas").getContext("2d").filter === "string"; } catch { return false; } })();
  // Lager en fargelagt kopi av bildet. lap > 0 (runde 2, 3 …) får i tillegg en ny fargetone.
  function paint(src, z, lap, w, h) {
    const c = document.createElement("canvas");
    c.width = w || src.naturalWidth; c.height = h || src.naturalHeight;
    const x = c.getContext("2d");
    const shift = lap > 0 ? (lap * 70) % 360 : 0;
    if (shift && canFilter) x.filter = `hue-rotate(${shift}deg) saturate(1.1)`;
    x.drawImage(src, 0, 0, c.width, c.height);
    x.filter = "none";
    if (z.hue != null && z.tint > 0) {
      x.globalCompositeOperation = "color";
      x.globalAlpha = z.tint;
      x.fillStyle = `hsl(${(z.hue + shift) % 360},70%,50%)`;
      x.fillRect(0, 0, c.width, c.height);
    } else if (shift && !canFilter) {
      x.globalCompositeOperation = "color"; x.globalAlpha = 0.4;
      x.fillStyle = `hsl(${shift},70%,50%)`; x.fillRect(0, 0, c.width, c.height);
    }
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    return c;
  }

  // ---------- Detaljer som svever forbi ----------
  let IMG = {};
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mod = (a, b) => ((a % b) + b) % b;
  // Går gjennom n ting med faste tilfeldige plasser. par = hvor fort de glir forbi når du hopper.
  function field(c, n, seed, par, span, fn) {
    for (let i = 0; i < n; i++) {
      const a = hash(seed + i * 7.13), b = hash(seed + i * 3.71 + 50), r = hash(seed + i * 1.93 + 99);
      const y = mod(b * (c.H + span) - c.camY * par + (c.rise || 0) * (0.6 + r), c.H + span) - span / 2;
      fn(a * c.W, y, r, i);
    }
  }
  function cloudShape(x, X, Y, s) {
    x.beginPath();
    x.arc(X, Y, 26 * s, 0, 7); x.arc(X + 30 * s, Y - 12 * s, 32 * s, 0, 7); x.arc(X + 64 * s, Y, 26 * s, 0, 7); x.rect(X, Y, 64 * s, 26 * s * 0.9);
    x.fill();
  }
  function star4(x, X, Y, r) {
    x.beginPath(); x.moveTo(X, Y - r); x.quadraticCurveTo(X, Y, X + r, Y); x.quadraticCurveTo(X, Y, X, Y + r);
    x.quadraticCurveTo(X, Y, X - r, Y); x.quadraticCurveTo(X, Y, X, Y - r); x.fill();
  }
  function heart(x, X, Y, s) {
    x.beginPath(); x.moveTo(X, Y + s * 0.9);
    x.bezierCurveTo(X - s * 1.4, Y - s * 0.1, X - s * 0.6, Y - s * 1.1, X, Y - s * 0.35);
    x.bezierCurveTo(X + s * 0.6, Y - s * 1.1, X + s * 1.4, Y - s * 0.1, X, Y + s * 0.9); x.fill();
  }
  const PAL = ["#ff7eb6", "#ffd23f", "#4aa3ff", "#34c39c", "#9a7bff", "#ff9a3c"];
  const PLANET = { mars: ["#ff8a5c", "#c94f3a"], choco: ["#a0623a", "#5e3418"], ice: ["#c8f1ff", "#6fb8e0"] };

  const DECO = {
    clouds(x, c) {
      x.fillStyle = "rgba(255,255,255,.5)";
      field(c, 5, 1, 0.35, 200, (X, Y, r) => cloudShape(x, X - 50, Y, 0.7 + r * 0.5));
    },
    lollipops(x, c) {
      field(c, 6, 2, 0.25, 120, (X, Y, r, i) => {
        const s = 10 + r * 9;
        x.save(); x.translate(X, Y); x.rotate(Math.sin(c.t * 0.8 + i) * 0.3);
        x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, s * 2.6); x.stroke();
        x.fillStyle = PAL[i % PAL.length]; x.beginPath(); x.arc(0, 0, s, 0, 7); x.fill();
        x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 2.5; x.beginPath();
        for (let k = 0; k < 30; k++) { const a = k * 0.55 + c.t, rr = (k / 30) * s * 0.85; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        x.stroke(); x.restore();
      });
    },
    balloons(x, c) {
      field(c, 5, 3, 0.3, 160, (X, Y, r, i) => {
        const s = 16 + r * 12, bx = X + Math.sin(c.t * 0.5 + i) * 10;
        x.strokeStyle = "rgba(90,60,40,.7)"; x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(bx - s * 0.5, Y + s * 0.8); x.lineTo(bx - s * 0.25, Y + s * 1.5); x.moveTo(bx + s * 0.5, Y + s * 0.8); x.lineTo(bx + s * 0.25, Y + s * 1.5); x.stroke();
        x.fillStyle = "#b7793f"; x.fillRect(bx - s * 0.28, Y + s * 1.45, s * 0.56, s * 0.42);
        for (let k = 3; k >= 0; k--) {
          x.fillStyle = PAL[(i + k) % PAL.length];
          x.beginPath(); x.ellipse(bx, Y, s * (k + 1) / 4, s * 1.05, 0, 0, 7); x.fill();
        }
      });
    },
    kites(x, c) {
      field(c, 4, 4, 0.3, 200, (X, Y, r, i) => {
        const s = 18 + r * 10;
        x.save(); x.translate(X, Y); x.rotate(Math.sin(c.t * 1.2 + i) * 0.25);
        x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, s * 1.4);
        for (let k = 1; k < 12; k++) x.lineTo(Math.sin(c.t * 4 + k * 0.8 + i) * 8, s * 1.4 + k * 7);
        x.stroke();
        x.fillStyle = PAL[i % PAL.length]; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.75, 0); x.lineTo(0, s * 1.4); x.lineTo(-s * 0.75, 0); x.closePath(); x.fill();
        x.fillStyle = PAL[(i + 2) % PAL.length]; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.75, 0); x.lineTo(0, 0); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(0, s * 1.4); x.lineTo(-s * 0.75, 0); x.lineTo(0, 0); x.closePath(); x.fill();
        x.restore();
      });
    },
    birds(x, c) {
      x.strokeStyle = "rgba(70,50,90,.55)"; x.lineWidth = 2.5; x.lineCap = "round";
      field(c, 7, 5, 0.3, 100, (X, Y, r, i) => {
        const dir = i % 2 ? 1 : -1, bx = mod(X + c.t * (25 + r * 25) * dir, c.W + 60) - 30, s = 7 + r * 5;
        const f = Math.sin(c.t * 8 + i * 2) * s * 0.6;
        x.beginPath(); x.moveTo(bx - s, Y - f); x.quadraticCurveTo(bx - s * 0.4, Y - 2, bx, Y + 2); x.quadraticCurveTo(bx + s * 0.4, Y - 2, bx + s, Y - f); x.stroke();
      });
    },
    butterflies(x, c) {
      field(c, 7, 6, 0.35, 100, (X, Y, r, i) => {
        const bx = X + Math.sin(c.t * 0.9 + i * 2) * 25, by = Y + Math.sin(c.t * 1.7 + i) * 10, s = 7 + r * 5;
        const k = 0.25 + Math.abs(Math.sin(c.t * 9 + i));
        x.fillStyle = PAL[i % PAL.length];
        x.save(); x.translate(bx, by); x.scale(k, 1);
        x.beginPath(); x.ellipse(-s * 0.8, -s * 0.4, s, s * 0.8, 0, 0, 7); x.ellipse(s * 0.8, -s * 0.4, s, s * 0.8, 0, 0, 7); x.fill();
        x.beginPath(); x.ellipse(-s * 0.6, s * 0.6, s * 0.6, s * 0.5, 0, 0, 7); x.ellipse(s * 0.6, s * 0.6, s * 0.6, s * 0.5, 0, 0, 7); x.fill();
        x.restore();
        x.fillStyle = "#4a3360"; x.fillRect(bx - 1.5, by - s * 0.8, 3, s * 1.8);
      });
    },
    bubbles(x, c) {
      c.rise = -c.t * 25;
      x.lineWidth = 2;
      field(c, 14, 7, 0.4, 80, (X, Y, r, i) => {
        const s = 6 + r * 16, bx = X + Math.sin(c.t + i) * 8;
        x.strokeStyle = "rgba(255,255,255,.75)"; x.fillStyle = "rgba(255,255,255,.12)";
        x.beginPath(); x.arc(bx, Y, s, 0, 7); x.fill(); x.stroke();
        x.fillStyle = "rgba(255,255,255,.8)"; x.beginPath(); x.arc(bx - s * 0.4, Y - s * 0.4, s * 0.2, 0, 7); x.fill();
      });
      c.rise = 0;
    },
    hearts(x, c) {
      c.rise = -c.t * 15;
      field(c, 9, 8, 0.3, 80, (X, Y, r, i) => {
        x.fillStyle = ["rgba(255,126,182,.8)", "rgba(255,180,210,.85)", "rgba(232,74,95,.7)"][i % 3];
        heart(x, X + Math.sin(c.t + i) * 10, Y, 8 + r * 8);
      });
      c.rise = 0;
    },
    snow(x, c) {
      c.rise = c.t * 35;
      x.fillStyle = "rgba(255,255,255,.85)";
      field(c, 45, 9, 0.5, 20, (X, Y, r, i) => { x.beginPath(); x.arc(X + Math.sin(c.t * 1.3 + i) * 12, Y, 1.5 + r * 2.5, 0, 7); x.fill(); });
      c.rise = 0;
    },
    sparkles(x, c) {
      x.fillStyle = "#fff6b0";
      field(c, 14, 10, 0.2, 40, (X, Y, r, i) => {
        x.globalAlpha = c.a * (0.3 + 0.7 * Math.abs(Math.sin(c.t * 2 + i)));
        star4(x, X, Y, 4 + r * 6);
      });
      x.globalAlpha = c.a;
    },
    sunrays(x, c) {
      x.save(); x.translate(c.W / 2, c.H * 0.95); x.rotate(c.t * 0.05);
      x.fillStyle = "rgba(255,236,170,.13)";
      for (let k = 0; k < 12; k++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-60, -c.H * 1.3); x.lineTo(60, -c.H * 1.3); x.fill(); }
      x.restore();
    },
    lanterns(x, c) {
      c.rise = -c.t * 18;
      field(c, 9, 11, 0.3, 120, (X, Y, r, i) => {
        const s = 10 + r * 8, lx = X + Math.sin(c.t * 0.7 + i) * 8;
        const g = x.createRadialGradient(lx, Y, 0, lx, Y, s * 3);
        g.addColorStop(0, "rgba(255,190,90,.45)"); g.addColorStop(1, "rgba(255,190,90,0)");
        x.fillStyle = g; x.beginPath(); x.arc(lx, Y, s * 3, 0, 7); x.fill();
        x.fillStyle = "#ffb347"; x.beginPath(); x.roundRect ? x.roundRect(lx - s * 0.7, Y - s, s * 1.4, s * 2, s * 0.5) : x.rect(lx - s * 0.7, Y - s, s * 1.4, s * 2); x.fill();
        x.fillStyle = "#fff1c1"; x.fillRect(lx - s * 0.3, Y - s * 0.5, s * 0.6, s);
      });
      c.rise = 0;
    },
    fireflies(x, c) {
      field(c, 22, 12, 0.25, 40, (X, Y, r, i) => {
        const fx = X + Math.sin(c.t * 0.8 + i * 3) * 20, fy = Y + Math.cos(c.t * 0.6 + i) * 15;
        const k = 0.4 + 0.6 * Math.abs(Math.sin(c.t * 2.5 + i * 1.7));
        x.globalAlpha = c.a * k * 0.35; x.fillStyle = "#e8ff8a"; x.beginPath(); x.arc(fx, fy, 8, 0, 7); x.fill();
        x.globalAlpha = c.a * k; x.fillStyle = "#fbffd0"; x.beginPath(); x.arc(fx, fy, 2.6, 0, 7); x.fill();
      });
      x.globalAlpha = c.a;
    },
    stars(x, c) {
      x.fillStyle = "#fff";
      for (let i = 0; i < 40; i++) {
        const sx = (i * 97.3) % c.W, sy = mod(i * 61.7 - c.camY * 0.05, c.H);
        x.globalAlpha = c.a * (0.4 + 0.6 * Math.abs(Math.sin(c.t * 1.5 + i)));
        x.beginPath(); x.arc(sx, sy, 1.5 + (i % 3) * 0.6, 0, 7); x.fill();
      }
      x.globalAlpha = c.a;
    },
    aurora(x, c) {
      const bands = [["rgba(80,255,170,", 0.18], ["rgba(120,200,255,", 0.3], ["rgba(200,120,255,", 0.42]];
      bands.forEach(([col, yk], b) => {
        const y0 = c.H * yk + mod(-c.camY * 0.04, 60);
        const g = x.createLinearGradient(0, y0 - 40, 0, y0 + 90);
        g.addColorStop(0, col + "0)"); g.addColorStop(0.4, col + ".32)"); g.addColorStop(1, col + "0)");
        x.fillStyle = g; x.beginPath(); x.moveTo(0, y0 + 90);
        for (let X = 0; X <= c.W; X += 20) x.lineTo(X, y0 + Math.sin(X / 70 + c.t * 0.6 + b) * 25 + Math.sin(X / 33 - c.t * 0.4) * 8);
        x.lineTo(c.W, y0 + 90); x.closePath(); x.fill();
      });
    },
    moon(x, c) {
      const mx = c.W * 0.72, my = c.H * 0.22 + mod(-c.camY * 0.03, 80), s = 70;
      const g = x.createRadialGradient(mx, my, s * 0.8, mx, my, s * 1.8);
      g.addColorStop(0, "rgba(255,250,220,.35)"); g.addColorStop(1, "rgba(255,250,220,0)");
      x.fillStyle = g; x.beginPath(); x.arc(mx, my, s * 1.8, 0, 7); x.fill();
      x.fillStyle = "#fff6d6"; x.beginPath(); x.arc(mx, my, s, 0, 7); x.fill();
      x.fillStyle = "rgba(220,205,160,.6)";
      [[-20, -15, 14], [22, 10, 10], [-5, 28, 8], [25, -25, 7]].forEach(([a, b, r]) => { x.beginPath(); x.arc(mx + a, my + b, r, 0, 7); x.fill(); });
    },
    comets(x, c) {
      for (let i = 0; i < 3; i++) {
        const p = mod(c.t * 0.18 + i / 3, 1), cx = c.W * (1.1 - p * 1.3) + i * 40, cy = c.H * (0.05 + p * 0.7) + i * 60;
        const g = x.createLinearGradient(cx, cy, cx + 110, cy - 60);
        g.addColorStop(0, "rgba(255,240,170,.9)"); g.addColorStop(1, "rgba(255,140,200,0)");
        x.strokeStyle = g; x.lineWidth = 6; x.lineCap = "round";
        x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 110, cy - 60); x.stroke();
        x.fillStyle = "#fffbe0"; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
      }
    },
    planets(x, c) {
      field(c, 3, 13, 0.12, 300, (X, Y, r, i) => {
        const s = 22 + r * 26, col = ["#ffb347", "#9a7bff", "#4aa3ff"][i];
        x.fillStyle = col; x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill();
        x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.ellipse(X, Y - s * 0.3, s * 0.85, s * 0.18, 0, 0, 7); x.fill();
        x.strokeStyle = "rgba(255,230,180,.85)"; x.lineWidth = 4;
        x.beginPath(); x.ellipse(X, Y, s * 1.7, s * 0.45, -0.3, 0, 7); x.stroke();
      });
    },
    milky(x, c) {
      x.save(); x.translate(c.W / 2, c.H / 2); x.rotate(-0.6);
      const g = x.createLinearGradient(0, -90, 0, 90);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(230,220,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(-c.W, -90, c.W * 2, 180);
      x.fillStyle = "#fff";
      for (let i = 0; i < 90; i++) {
        const px = mod(hash(i) * c.W * 2 - c.camY * 0.04, c.W * 2) - c.W, py = (hash(i + 40) + hash(i + 80) - 1) * 80;
        x.globalAlpha = c.a * (0.3 + 0.7 * hash(i + 7)); x.fillRect(px, py, 1.6, 1.6);
      }
      x.restore(); x.globalAlpha = c.a;
    },
    nebula(x, c) {
      field(c, 4, 14, 0.08, 300, (X, Y, r, i) => {
        const s = 110 + r * 80, col = ["255,120,200", "150,110,255", "90,200,255", "255,170,120"][i];
        const g = x.createRadialGradient(X, Y, 0, X, Y, s);
        g.addColorStop(0, `rgba(${col},.32)`); g.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = g; x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill();
      });
    },
    ufo(x, c) {
      field(c, 3, 15, 0.25, 200, (X, Y, r, i) => {
        const ux = X + Math.sin(c.t * 0.7 + i) * 30, uy = Y + Math.sin(c.t * 2 + i) * 6, s = 18 + r * 10;
        x.fillStyle = "rgba(190,255,220,.7)"; x.beginPath(); x.ellipse(ux, uy - s * 0.35, s * 0.55, s * 0.55, 0, Math.PI, 0); x.fill();
        x.fillStyle = "#9aa7c7"; x.beginPath(); x.ellipse(ux, uy, s * 1.3, s * 0.4, 0, 0, 7); x.fill();
        for (let k = 0; k < 5; k++) {
          x.fillStyle = (k + Math.floor(c.t * 4)) % 2 ? "#ffd23f" : "#ff7eb6";
          x.beginPath(); x.arc(ux - s + k * s * 0.5, uy + 2, 3, 0, 7); x.fill();
        }
      });
    },
    jellies(x, c) {
      c.rise = -c.t * 12;
      field(c, 5, 16, 0.3, 160, (X, Y, r, i) => {
        const s = 16 + r * 12, pulse = 1 + Math.sin(c.t * 2.5 + i) * 0.1, col = ["255,150,220", "150,200,255", "200,160,255"][i % 3];
        x.strokeStyle = `rgba(${col},.6)`; x.lineWidth = 2;
        for (let k = -2; k <= 2; k++) {
          x.beginPath(); x.moveTo(X + k * s * 0.3, Y);
          for (let j = 1; j < 8; j++) x.lineTo(X + k * s * 0.3 + Math.sin(c.t * 3 + j + k) * 4, Y + j * s * 0.25);
          x.stroke();
        }
        x.fillStyle = `rgba(${col},.75)`; x.beginPath(); x.ellipse(X, Y, s * pulse, s * 0.75 / pulse, 0, Math.PI, 0); x.fill();
      });
      c.rise = 0;
    },
    spiral(x, c) {
      x.save(); x.translate(c.W / 2, c.H * 0.4); x.rotate(c.t * 0.08);
      for (let arm = 0; arm < 2; arm++) {
        for (let k = 0; k < 70; k++) {
          const a = arm * Math.PI + k * 0.12, rr = 8 + k * 3;
          x.globalAlpha = c.a * 0.5 * (1 - k / 80);
          x.fillStyle = k % 3 ? "#e9d8ff" : "#ffd6f0";
          x.beginPath(); x.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.6, 2 + (k % 4) * 0.5, 0, 7); x.fill();
        }
      }
      x.restore(); x.globalAlpha = c.a;
    },
    crystals(x, c) {
      field(c, 8, 17, 0.25, 80, (X, Y, r, i) => {
        const s = 8 + r * 10;
        x.save(); x.translate(X, Y); x.rotate(c.t * 0.3 + i);
        x.fillStyle = ["#9ff0ff", "#d0b8ff", "#ffc2e5"][i % 3];
        x.beginPath(); x.moveTo(0, -s * 1.3); x.lineTo(s * 0.6, 0); x.lineTo(0, s * 1.3); x.lineTo(-s * 0.6, 0); x.closePath(); x.fill();
        x.fillStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.moveTo(0, -s * 1.3); x.lineTo(s * 0.6, 0); x.lineTo(0, 0); x.closePath(); x.fill();
        x.restore();
      });
    },
  };
  // Bilder fra spillet som svever forbi (godteri, gummibjørner, smultringer …)
  function floatImg(x, c, name) {
    const im = IMG[name];
    if (!im || !im.ok) return;
    field(c, 6, name.length * 13, 0.3, 120, (X, Y, r, i) => {
      const s = 26 + r * 22, h = (im.naturalHeight / im.naturalWidth) * s;
      x.save(); x.translate(X, Y); x.rotate(Math.sin(c.t * 0.6 + i) * 0.4);
      x.globalAlpha = c.a * 0.85; x.drawImage(im, -s / 2, -h / 2, s, h); x.restore();
    });
    x.globalAlpha = c.a;
  }
  function bigPlanet(x, c, kind) {
    const [a, b] = PLANET[kind] || PLANET.mars, px = c.W * 0.25, py = c.H * 0.3 + mod(-c.camY * 0.03, 90), s = 85;
    const g = x.createRadialGradient(px - s * 0.4, py - s * 0.4, s * 0.1, px, py, s);
    g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill();
    x.fillStyle = "rgba(0,0,0,.12)";
    [[-25, 10, 16], [30, -20, 11], [10, 40, 9]].forEach(([dx, dy, r]) => { x.beginPath(); x.arc(px + dx, py + dy, r, 0, 7); x.fill(); });
  }

  // Tegner detaljene til en verden. c = { W, H, camY, t, a (synlighet 0–1) }.
  function drawDeco(x, deco, c) {
    if (c.a <= 0.01) return;
    x.save();
    deco.forEach((d) => {
      x.globalAlpha = c.a;
      if (d.startsWith("float:")) floatImg(x, c, d.slice(6));
      else if (d.startsWith("planet:")) bigPlanet(x, c, d.slice(7));
      else if (DECO[d]) DECO[d](x, c);
    });
    x.restore();
  }

  window.Verdener = { list, TOP, paint, drawDeco, init(img) { IMG = img; } };
})();
