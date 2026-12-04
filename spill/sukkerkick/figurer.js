/* Tegnede figurer til butikken: dyr og strekmann. Tegnes med canvas, så de trenger ingen bildefiler.
   Hver figur tegnes med bunnen i (0, 0), sentrert, ser mot høyre og er ca. 76 piksler høy.
   jump (0–1) gjør at figuren strekker seg litt (bena ut, ørene opp) når den er på vei opp. */
(function () {
  "use strict";
  const INK = "#3b2a4a";

  function blob(x, cx, cy, rx, ry, fill, rot) {
    x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
    x.fillStyle = fill; x.fill(); x.stroke();
  }
  // roundRect finnes ikke i Safari før iPadOS 16: tegn avrundet firkant selv
  function rrect(x, X, Y, w, h, r) {
    if (x.roundRect) return x.roundRect(X, Y, w, h, r);
    x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }
  function eye(x, cx, cy, r) {
    x.save(); x.lineWidth = 0;
    x.fillStyle = INK; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(cx + r * 0.35, cy - r * 0.35, r * 0.38, 0, 7); x.fill();
    x.restore();
  }
  function cheek(x, cx, cy) {
    x.save(); x.fillStyle = "rgba(255,120,150,.45)"; x.beginPath(); x.ellipse(cx, cy, 5, 3.2, 0, 0, 7); x.fill(); x.restore();
  }
  function smile(x, cx, cy, w) {
    x.beginPath(); x.arc(cx, cy - w * 0.4, w * 0.6, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke();
  }
  // Krøllete pels: mange små sirkler rundt en ellipse
  function curly(x, cx, cy, rx, ry, fill, n) {
    x.fillStyle = fill;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      x.beginPath(); x.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, Math.min(rx, ry) * 0.48, 0, 7); x.fill(); x.stroke();
    }
    x.beginPath(); x.ellipse(cx, cy, rx * 1.02, ry * 1.02, 0, 0, 7); x.fill();
  }

  const DRAW = {
    // Strekmann med caps
    stick(x, j) {
      x.lineWidth = 4.5; x.lineCap = "round";
      const arm = j ? -22 : 6;
      x.beginPath();
      x.moveTo(0, -46); x.lineTo(0, -20);           // kropp
      x.moveTo(0, -40); x.lineTo(-17, -40 + arm);   // armer
      x.moveTo(0, -40); x.lineTo(17, -40 + arm);
      x.moveTo(0, -20); x.lineTo(j ? -8 : -12, 0);  // bein
      x.moveTo(0, -20); x.lineTo(j ? 8 : 12, 0);
      x.stroke();
      x.lineWidth = 3.5;
      blob(x, 0, -60, 14, 14, "#fff");
      x.fillStyle = "#e84a5f"; x.beginPath(); x.arc(0, -64, 14.5, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(10, -64); x.lineTo(24, -64); x.stroke();
      eye(x, 5, -58, 2.3); eye(x, -4, -58, 2.3);
      x.lineWidth = 2.2; smile(x, 2, -52, 7);
    },

    // Grå kanin med lange ører
    rabbit(x, j) {
      x.lineWidth = 3;
      const tilt = j ? 0 : 0.18;
      blob(x, -6, -64, 6, 20, "#e9e4ef", -0.12 - tilt); blob(x, 8, -64, 6, 20, "#e9e4ef", 0.12 + tilt);
      x.save(); x.lineWidth = 0; x.fillStyle = "#ffb6cc";
      x.beginPath(); x.ellipse(-6, -63, 2.6, 13, -0.12 - tilt, 0, 7); x.fill();
      x.beginPath(); x.ellipse(8, -63, 2.6, 13, 0.12 + tilt, 0, 7); x.fill(); x.restore();
      blob(x, -22, -14, 8, 8, "#fff");                     // hale
      blob(x, -2, -16, 22, 16, "#e9e4ef");                  // kropp
      blob(x, -12, -3, 9, 5, "#fff"); blob(x, 10, -3, 9, 5, "#fff");  // føtter
      blob(x, 3, -38, 19, 17, "#e9e4ef");                   // hode
      eye(x, 10, -41, 3.2); eye(x, -2, -41, 3.2);
      x.fillStyle = "#ff7fa6"; x.beginPath(); x.ellipse(5, -34, 3, 2, 0, 0, 7); x.fill();
      smile(x, 5, -30, 4); cheek(x, 15, -33); cheek(x, -7, -33);
    },

    // Oransje katt
    cat(x, j) {
      x.lineWidth = 3;
      const c = "#ffa94d", d = "#e07b22";
      x.beginPath(); x.moveTo(-18, -16); x.quadraticCurveTo(-38, -24, j ? -30 : -34, j ? -50 : -44);  // hale
      x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5.5; x.strokeStyle = c; x.stroke();
      x.strokeStyle = INK; x.lineWidth = 3;
      blob(x, -2, -16, 20, 15, c);
      blob(x, -12, -3, 7, 5, "#fff"); blob(x, 9, -3, 7, 5, "#fff");
      // ører
      x.fillStyle = c;
      x.beginPath(); x.moveTo(-14, -48); x.lineTo(-12, -68); x.lineTo(0, -55); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(8, -55); x.lineTo(20, -68); x.lineTo(22, -48); x.closePath(); x.fill(); x.stroke();
      blob(x, 4, -40, 21, 18, c);
      // striper
      x.save(); x.strokeStyle = d; x.lineWidth = 3;
      [[-4, -56, -2, -50], [4, -57, 4, -51], [12, -56, 10, -50]].forEach(([a, b, e, f]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); });
      x.restore();
      x.fillStyle = "#fff3e2"; x.beginPath(); x.ellipse(7, -33, 10, 6.5, 0, 0, 7); x.fill();
      eye(x, 13, -43, 3.4); eye(x, -1, -43, 3.4);
      x.fillStyle = "#ff7fa6"; x.beginPath(); x.moveTo(4, -37); x.lineTo(10, -37); x.lineTo(7, -34); x.closePath(); x.fill();
      x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(15, -34); x.lineTo(28, -36); x.moveTo(15, -32); x.lineTo(28, -30); x.moveTo(-2, -34); x.lineTo(-14, -36); x.moveTo(-2, -32); x.lineTo(-14, -30); x.stroke();
      x.lineWidth = 2.2; smile(x, 7, -30, 4);
    },

    // Liten brun puddelblanding med krøllete pels
    dog(x, j) {
      x.lineWidth = 2.2;
      const c = "#a8703f", d = "#7d4e29", l = "#d6a36f";
      curly(x, -24, j ? -30 : -24, 5, 5, d, 6);                // halepompong
      curly(x, -3, -17, 16, 11, c, 10);                        // kropp
      curly(x, -13, -4, 5, 3.5, d, 6); curly(x, 9, -4, 5, 3.5, d, 6);  // poter
      curly(x, -9, j ? -42 : -36, 5, 10, d, 7);                // øre bak
      curly(x, 3, -40, 15, 13, c, 11);                         // hode
      curly(x, 3, -58, 8, 5, l, 7);                            // topp-krøll
      x.lineWidth = 2.4;
      blob(x, 15, -35, 9, 7, l);                               // snute
      x.fillStyle = INK; x.beginPath(); x.ellipse(22, -37, 3.6, 2.8, 0, 0, 7); x.fill();
      eye(x, 9, -44, 3.2);
      x.fillStyle = "#ff7fa6"; x.beginPath(); x.ellipse(16, -28, 3, 4, 0.2, 0, Math.PI); x.fill(); x.stroke();  // tunge
      cheek(x, 4, -36);
    },

    // Brun hest
    horse(x, j, uni) {
      x.lineWidth = 3;
      const c = uni ? "#fbf7ff" : "#9a6233", mane = uni ? null : "#4a2e1c", hoof = uni ? "#c9b6ff" : "#3b2a20";
      const lg = j ? 4 : 0;
      // hale
      if (uni) { ["#ff6f91", "#ffd23f", "#4aa3ff"].forEach((col, i) => { x.beginPath(); x.moveTo(-22, -28); x.quadraticCurveTo(-36, -24 + i * 4, -32 + i * 2, -6 + i * 3); x.lineWidth = 6; x.strokeStyle = col; x.stroke(); }); x.strokeStyle = INK; x.lineWidth = 3; }
      else { x.beginPath(); x.moveTo(-22, -28); x.quadraticCurveTo(-36, -22, -30, -4); x.lineWidth = 8; x.stroke(); x.lineWidth = 5; x.strokeStyle = mane; x.stroke(); x.strokeStyle = INK; x.lineWidth = 3; }
      // bein
      [[-16, -lg], [-7, lg], [8, -lg], [17, lg]].forEach(([lx, o]) => {
        x.fillStyle = c; x.beginPath(); x.rect(lx - 3.5, -22, 7, 18 + o * 0.5); x.fill(); x.stroke();
        x.fillStyle = hoof; x.beginPath(); x.rect(lx - 4, -5 + o * 0.5, 8, 5); x.fill(); x.stroke();
      });
      blob(x, 0, -28, 25, 13, c);                              // kropp
      // hals og hode
      x.fillStyle = c; x.beginPath(); x.moveTo(10, -36); x.lineTo(16, -58); x.lineTo(28, -54); x.lineTo(24, -32); x.closePath(); x.fill(); x.stroke();
      blob(x, 22, -58, 11, 11, c);
      blob(x, 30, -50, 9, 7.5, uni ? "#ffe3ef" : "#c8915c", 0.5);
      x.fillStyle = INK; x.beginPath(); x.arc(33, -49, 1.4, 0, 7); x.fill();
      // øre
      x.fillStyle = c; x.beginPath(); x.moveTo(15, -64); x.lineTo(16, -76); x.lineTo(22, -67); x.closePath(); x.fill(); x.stroke();
      if (uni) {
        x.fillStyle = "#ffd23f"; x.beginPath(); x.moveTo(22, -68); x.lineTo(30, -86); x.lineTo(28, -66); x.closePath(); x.fill(); x.stroke();
        ["#ff6f91", "#ffa94d", "#ffd23f", "#34c39c", "#4aa3ff", "#9b6bff"].forEach((col, i) => blob(x, 12 - i * 1.4, -66 + i * 6, 5, 5, col));
      } else {
        x.fillStyle = mane; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(13 - i * 0.8, -66 + i * 6, 5, 0, 7); x.fill(); x.stroke(); }
      }
      eye(x, 24, -60, 3);
      cheek(x, 27, -54);
    },
    unicorn(x, j) { DRAW.horse(x, j, true); },

    // Tøff grønn T-rex, eller mørkeblå drage med vinger og horn
    dino(x, j, dragon) {
      x.lineWidth = 3;
      const c = dragon ? "#4a4fb8" : "#3f9a4a", b = dragon ? "#8a7be0" : "#b9d86a", s = dragon ? "#2a2440" : "#ff8a2a";
      const lg = j ? 3 : 0;
      // hale
      x.fillStyle = c; x.beginPath(); x.moveTo(-10, -30); x.quadraticCurveTo(-34, -26, -36, j ? -18 : -8); x.quadraticCurveTo(-24, -12, -6, -14); x.closePath(); x.fill(); x.stroke();
      if (dragon) { x.fillStyle = s; x.beginPath(); x.moveTo(-36, j ? -18 : -8); x.lineTo(-44, j ? -22 : -12); x.lineTo(-40, j ? -12 : -2); x.closePath(); x.fill(); x.stroke(); }
      // rygg-pigger
      x.fillStyle = s; [[-14, -36], [-4, -42], [6, -46]].forEach(([px, py]) => { x.beginPath(); x.moveTo(px - 5, py + 4); x.lineTo(px, py - 6); x.lineTo(px + 5, py + 4); x.closePath(); x.fill(); x.stroke(); });
      // vinge
      if (dragon) { x.fillStyle = s; x.beginPath(); x.moveTo(-4, -34); x.lineTo(-20, j ? -60 : -54); x.lineTo(-14, -42); x.lineTo(-24, -44); x.closePath(); x.fill(); x.stroke(); }
      // bein
      blob(x, -8, -6 + lg * 0.3, 7, 8, c); blob(x, 8, -6 - lg * 0.3, 7, 8, c);
      blob(x, -5, -1, 8, 4, c); blob(x, 11, -1, 8, 4, c);
      blob(x, 0, -24, 16, 17, c);                              // kropp
      blob(x, 4, -22, 9, 11, b);                               // mage
      blob(x, 14, -30, 4, 2.5, c, -0.5);                       // liten arm
      blob(x, 10, -48, 17, 14, c);                             // hode
      if (dragon) { x.fillStyle = s; [[4, -60], [14, -61]].forEach(([hx, hy]) => { x.beginPath(); x.moveTo(hx - 3, hy + 2); x.lineTo(hx - 1, hy - 8); x.lineTo(hx + 3, hy + 2); x.closePath(); x.fill(); x.stroke(); }); }
      x.fillStyle = INK; x.beginPath(); x.arc(24, -50, 1.3, 0, 7); x.fill();
      eye(x, 14, -52, 3.4);
      x.lineWidth = 2.2; smile(x, 18, -40, 6);
      cheek(x, 20, -44);
    },
    dragon(x, j) { DRAW.dino(x, j, true); },

    // Kamprobot i grå og rød rustning, med antenne og skjermansikt
    robot(x, j) {
      x.lineWidth = 3;
      const m = "#6b7280", bl = "#d8403a";
      x.lineWidth = 3; x.beginPath(); x.moveTo(0, -64); x.lineTo(0, j ? -78 : -74); x.stroke();
      blob(x, 0, j ? -80 : -76, 4.5, 4.5, "#ff5a5a");
      const arm = j ? -14 : 4;
      x.lineWidth = 4; x.beginPath(); x.moveTo(-14, -28); x.lineTo(-22, -24 + arm); x.moveTo(14, -28); x.lineTo(22, -24 + arm); x.stroke();
      x.lineWidth = 3;
      blob(x, -22, -24 + arm, 4, 4, bl); blob(x, 22, -24 + arm, 4, 4, bl);
      blob(x, -8, -4, 6, 5, "#555"); blob(x, 8, -4, 6, 5, "#555");   // hjul
      x.fillStyle = bl; x.beginPath(); rrect(x, -14, -36, 28, 28, 6); x.fill(); x.stroke();
      blob(x, 0, -22, 4, 4, "#7fe0ff");
      x.fillStyle = m; x.beginPath(); rrect(x, -17, -64, 34, 28, 9); x.fill(); x.stroke();
      x.fillStyle = "#24324a"; x.beginPath(); rrect(x, -12, -59, 24, 18, 5); x.fill(); x.stroke();
      eye(x, 5, -52, 2.8); eye(x, -5, -52, 2.8);
      x.save(); x.strokeStyle = "#7fe0ff"; x.lineWidth = 2; smile(x, 0, -44, 5); x.restore();
    },
  };

  // Figurene i Godtebutikken. Squishy-fargene er hero.png med et fargefilter (hue/f),
  // dyrene har eget bilde (img) og en tegnet reserve (draw).
  const SKINS = [
    { id: "jordbaer", name: "Jordbær", hue: 0, price: 0 },
    { id: "blabaer", name: "Blåbær", hue: 205, price: 0 },
    { id: "eple", name: "Eple", hue: 95, price: 0 },
    { id: "appelsin", name: "Appelsin", hue: 30, price: 25 },
    { id: "sitron", name: "Sitron", hue: 68, price: 50, f: "saturate(1.6) brightness(1.2)" },
    { id: "drue", name: "Drue", hue: 265, price: 75 },
    { id: "mynte", name: "Mynte", hue: 150, price: 100, f: "saturate(.8) brightness(1.15)" },
    { id: "bringebaer", name: "Bringebær", hue: 320, price: 125 },
    { id: "lakris", name: "Lakris", hue: 0, price: 150, f: "grayscale(1) brightness(.55) contrast(1.3)" },
    { id: "regnbue", name: "Regnbue", img: "hero_rainbow", price: 200 },
    // Dyr og venner koster like mye (750), så man må jobbe litt for dem. Genererte bilder (fig_*), med tegnede figurer (figurer.js) som reserve
    { id: "strekmann", name: "Strekmann", img: "fig_strekmann", draw: "stick", price: 750, group: 1 },
    { id: "robot", name: "Robot", img: "fig_robot", draw: "robot", price: 750, group: 1 },
    { id: "kanin", name: "Kanin", img: "fig_kanin", draw: "rabbit", price: 750, group: 1 },
    { id: "dino", name: "Dino", img: "fig_dino", draw: "dino", price: 750, group: 1 },
    { id: "katt", name: "Katt", img: "fig_katt", draw: "cat", price: 750, group: 1 },
    { id: "mainecoon", name: "Maine coon", img: "fig_mainecoon", draw: "cat", price: 750, group: 1 },
    { id: "hund", name: "Puddelvalp", img: "fig_hund", draw: "dog", price: 750, group: 1 },
    { id: "husky", name: "Huskyvalp", img: "fig_husky", draw: "dog", price: 750, group: 1 },
    { id: "hest", name: "Hest", img: "fig_hest", draw: "horse", price: 750, group: 1 },
    { id: "drage", name: "Drage", img: "fig_drage", draw: "dragon", price: 750, group: 1 },
    { id: "enhjorning", name: "Enhjørning", img: "fig_enhjorning", draw: "unicorn", price: 750, group: 1 },
  ];
  const skinCss = (s) => [s.hue ? `hue-rotate(${s.hue}deg)` : "", s.f || ""].join(" ").trim() || "none";
  // Farger bildet piksel for piksel etter et CSS-filter og gir et nytt canvas.
  // Safari (iPad) kan ikke ctx.filter på canvas, så vi gjør det selv.
  function tint(im, css) {
    const c = document.createElement("canvas");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(im, 0, 0);
    try {
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      const ops = [...css.matchAll(/([a-z-]+)\(([\d.]+)(deg)?\)/g)].map((m) => [m[1], +m[2]]);
      for (let i = 0; i < p.length; i += 4) {
        if (!p[i + 3]) continue;
        let r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
        for (const [f, v] of ops) {
          if (f === "hue-rotate") {
            const a = (v * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
            [r, g, b] = [
              r * (0.213 + co * 0.787 - si * 0.213) + g * (0.715 - co * 0.715 - si * 0.715) + b * (0.072 - co * 0.072 + si * 0.928),
              r * (0.213 - co * 0.213 + si * 0.143) + g * (0.715 + co * 0.285 + si * 0.14) + b * (0.072 - co * 0.072 - si * 0.283),
              r * (0.213 - co * 0.213 - si * 0.787) + g * (0.715 - co * 0.715 + si * 0.715) + b * (0.072 + co * 0.928 + si * 0.072),
            ];
          } else if (f === "saturate" || f === "grayscale") {
            const k = f === "saturate" ? v : 1 - Math.min(1, v);
            [r, g, b] = [
              r * (0.213 + 0.787 * k) + g * (0.715 - 0.715 * k) + b * (0.072 - 0.072 * k),
              r * (0.213 - 0.213 * k) + g * (0.715 + 0.285 * k) + b * (0.072 - 0.072 * k),
              r * (0.213 - 0.213 * k) + g * (0.715 - 0.715 * k) + b * (0.072 + 0.928 * k),
            ];
          } else if (f === "brightness") { r *= v; g *= v; b *= v; }
          else if (f === "contrast") { const o = 0.5 - 0.5 * v; r = r * v + o; g = g * v + o; b = b * v + o; }
          r = Math.min(1, Math.max(0, r)); g = Math.min(1, Math.max(0, g)); b = Math.min(1, Math.max(0, b));
        }
        p[i] = r * 255; p[i + 1] = g * 255; p[i + 2] = b * 255;
      }
      x.putImageData(d, 0, 0);
    } catch {
      // Bildet kan ikke leses (f.eks. åpnet som fil): prøv nettleserens eget filter
      x.clearRect(0, 0, c.width, c.height); x.filter = css; x.drawImage(im, 0, 0);
    }
    return c;
  }

  const Figurer = {
    SKINS, skinCss, tint,
    has: (kind) => !!DRAW[kind],
    draw(x, kind, jump) {
      x.save();
      x.strokeStyle = INK; x.lineJoin = "round"; x.lineCap = "round";
      DRAW[kind](x, jump ? 1 : 0);
      x.restore();
    },
    // Lite bilde (data-URL) til butikken og menyene
    thumbs: {},
    thumb(kind) {
      if (this.thumbs[kind]) return this.thumbs[kind];
      const c = document.createElement("canvas"); c.width = c.height = 192;
      const x = c.getContext("2d");
      x.translate(96, 186); x.scale(2.1, 2.1);
      this.draw(x, kind, false);
      return (this.thumbs[kind] = c.toDataURL());
    },
  };
  window.Figurer = Figurer;
})();
