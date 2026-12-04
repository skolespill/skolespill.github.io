/* Kaketårnet: byggespill der hver matteoppgave gir en kakebit til tårnet.
   Bruker oppgavene (matte.js), bildene, lyden, figurene og godteriene fra Sukkerkick. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rich = (s) => esc(s).replace(/\{f:([^/}]+)\/([^}]+)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ASSETS = "../sukkerkick/assets/";
  const wrap = $("wrap"), cv = $("game"), ctx = cv.getContext("2d");
  const W = 480;
  let H = 800, scale = 1, dpr = 1;

  const SPK = '<path fill="currentColor" d="M3 9.2v5.6c0 .4.3.7.7.7H7l4.6 3.8c.5.4 1.2 0 1.2-.6V5.3c0-.6-.7-1-1.2-.6L7 8.5H3.7c-.4 0-.7.3-.7.7z"/>';
  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.6v14.8c0 .8.9 1.3 1.6.9l11.6-7.4c.6-.4.6-1.4 0-1.8L8.6 3.7C7.9 3.3 7 3.8 7 4.6z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect fill="currentColor" x="5" y="4" width="5" height="16" rx="1.6"/><rect fill="currentColor" x="14" y="4" width="5" height="16" rx="1.6"/></svg>',
    soundOn: `<svg viewBox="0 0 24 24">${SPK}<path d="M16 8.6a4.8 4.8 0 0 1 0 6.8M18.6 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24">${SPK}<path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    music: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M9 17.5V6.2c0-.5.3-.9.8-1l9-2c.6-.1 1.2.3 1.2 1v11.3a3 3 0 1 1-2-2.8V7.6l-7 1.6v8.3a3 3 0 1 1-2-2.8z"/></svg>',
    musicOff: '<svg viewBox="0 0 24 24"><path fill="currentColor" opacity=".45" d="M9 17.5V6.2c0-.5.3-.9.8-1l9-2c.6-.1 1.2.3 1.2 1v11.3a3 3 0 1 1-2-2.8V7.6l-7 1.6v8.3a3 3 0 1 1-2-2.8z"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  };

  // ---------- Lagring ----------
  // Trinn, temaer, godterier, figur og innstillinger er felles med Sukkerkick (samme nøkkel).
  // Vi leser på nytt før hver lagring, så vi ikke overskriver noe Sukkerkick har lagret i en annen fane.
  const SKEY = "squishyjump.spiller.v1";
  const DEF = { grade: 3, candy: 0, owned: [], skin: "jordbaer", best: {}, topics: {}, music: true, sfx: true, read: null, calm: false, voice: "" };
  const readShared = () => { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch { return {}; } };
  const save = Object.assign({}, DEF, readShared());
  const persist = () => {
    const disk = readShared();
    // Godterier og kjøp kan ha endret seg i Sukkerkick siden vi lastet: ta med det som er nytt der.
    if (Array.isArray(disk.owned)) disk.owned.forEach((id) => save.owned.includes(id) || save.owned.push(id));
    try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch { /* privat modus */ }
  };
  function addCandy(n) {
    const disk = readShared();
    if (typeof disk.candy === "number") save.candy = disk.candy; // Sukkerkick kan ha brukt godterier i butikken
    save.candy += n; persist();
  }
  // Tårnet lagres for seg: hver bit er [type, x, liten (1/0)]. Høyden regnes ut fra bitene.
  const TKEY = "kaketarnet.v1";
  const tower = Object.assign({ p: [], best: 0, rounds: 0 }, (() => { try { return JSON.parse(localStorage.getItem(TKEY)) || {}; } catch { return {}; } })());
  const saveTower = () => { try { localStorage.setItem(TKEY, JSON.stringify(tower)); } catch { /* privat modus */ } };

  // ---------- Bilder ----------
  const IMG = {};
  const NAMES = ["hero", "cake", "muffin", "donut", "macaron", "chocolate", "cotton", "candy", "gummy", "star", "bg", "bg_sky", "bg_sunset", "bg_space"];
  const has = (n) => IMG[n] && IMG[n].ok && IMG[n].naturalWidth > 0;
  function loadImg(n, src) {
    const im = new Image();
    im.onload = () => { im.ok = true; if (n === "bg") makeFadedGround(); if (n === "hero" || n === "skin") makeHero(); };
    im.src = src;
    IMG[n] = im;
  }
  NAMES.forEach((n) => loadImg(n, `${ASSETS}${n}.${n.startsWith("bg") ? "jpg" : "png"}`));

  // Figuren eleven har valgt i Sukkerkick, henger under ballongene.
  const skin = () => Figurer.SKINS.find((k) => k.id === save.skin) || Figurer.SKINS[0];
  let heroImg = null;
  function makeHero() {
    const s = skin();
    if (s.img || s.draw) { if (has("skin")) heroImg = IMG.skin; return; }
    if (!has("hero")) return;
    const css = Figurer.skinCss(s);
    heroImg = css === "none" ? IMG.hero : Figurer.tint(IMG.hero, css);
  }
  function loadSkin() {
    const s = skin();
    heroImg = null;
    if (s.img) {
      loadImg("skin", ASSETS + s.img + ".png");
      IMG.skin.onerror = () => { if (s.draw) loadImg("skin", Figurer.thumb(s.draw)); };
    } else if (s.draw) loadImg("skin", Figurer.thumb(s.draw));
    else makeHero();
    const big = $("heroBig");
    big.src = s.img ? ASSETS + s.img + ".png" : s.draw ? Figurer.thumb(s.draw) : ASSETS + "hero.png";
    big.style.filter = s.img || s.draw ? "none" : Figurer.skinCss(s);
  }

  // Kakeland-bildet ligger nederst i tårnets verden og får en myk overkant, så himmelen bak glir inn.
  let fadedGround = null;
  function makeFadedGround() {
    const im = IMG.bg, c = document.createElement("canvas");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(im, 0, 0);
    x.globalCompositeOperation = "destination-in";
    const g = x.createLinearGradient(0, 0, 0, c.height * 0.55);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    fadedGround = c;
  }

  // ---------- Lyd (lyd.js fra Sukkerkick) ----------
  const SFX = new Proxy({}, { get: (_, name) => (...a) => Lyd.sfx(name, ...a) });
  function soundSettings() { Lyd.set({ music: save.music, sfx: save.sfx, calm: save.calm, musicVol: save.musicVol ?? 33, sfxVol: save.sfxVol ?? 33 }); }
  soundSettings();
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => { soundSettings(); Lyd.init(); }, { capture: true }));

  // ---------- Skjermstørrelse ----------
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!(vw > 0 && vh > 0)) return;
    const pad = vw > vh ? Math.round(vh * 0.05) : 0;
    const ah = vh - 2 * pad;
    H = Math.round(Math.min(1040, Math.max(640, (W * ah) / vw)));
    scale = Math.min(vw / W, ah / H);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    wrap.style.width = W + "px"; wrap.style.height = H + "px";
    wrap.style.left = (vw - W * scale) / 2 + "px"; wrap.style.top = (vh - H * scale) / 2 + "px";
    wrap.style.transform = `scale(${scale})`;
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    if (typeof fitScreen === "function") fitScreen();
  }
  window.addEventListener("resize", resize);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 200));
  resize();

  // ---------- Kakebitene ----------
  // w = bredde i spillet, ar = høyde/bredde i bildet, k = hvor mye av høyden neste bit står oppå
  // (resten blir dekket av biten over, så de ser ut som de hviler på hverandre).
  const TYPES = {
    cake: { w: 176, ar: 276 / 512, k: 0.84, name: "et kakestykke", small: "et lite kakestykke" },
    chocolate: { w: 184, ar: 139 / 384, k: 0.8, name: "en sjokoladeplate", small: "en liten sjokoladebit" },
    donut: { w: 138, ar: 310 / 384, k: 0.8, name: "en smultring", small: "en liten smultring" },
    macaron: { w: 140, ar: 304 / 384, k: 0.84, name: "en makron", small: "en liten makron" },
    muffin: { w: 118, ar: 512 / 481, k: 0.84, name: "en muffins", small: "en liten muffins" },
    cotton: { w: 186, ar: 231 / 512, k: 0.72, name: "en sukkerspinnsky", small: "en liten sukkerspinnsky" },
  };
  const SMALL = 0.66; // feil svar gir en mindre bit
  function makePiece(t, small) {
    const T = TYPES[t], w = Math.round(T.w * (small ? SMALL : 1)), dh = w * T.ar;
    return { t, small: !!small, w, dh, h: dh * T.k, x: W / 2, y: 0, sq: 0 };
  }
  const BASE = (() => { const p = makePiece("cake", false); p.w = 230; p.dh = 230 * TYPES.cake.ar; p.h = p.dh * 0.84; p.base = true; return p; })();
  let pieces = [];
  function rebuild() {
    pieces = [BASE];
    let y = BASE.y + BASE.h;
    tower.p.forEach(([t, x, s]) => {
      if (!TYPES[t]) return;
      const p = makePiece(t, s); p.x = x; p.y = y; y += p.h; pieces.push(p);
    });
  }
  const top = () => pieces[pieces.length - 1];
  const topY = () => top().y + top().h;
  const meters = (y = topY()) => Math.max(0, Math.round((y - BASE.h) / 10));
  rebuild();

  // ---------- Etapper oppover ----------
  const ZONES = [
    { from: 0, name: "Kakeland", img: "bg", song: "kake", types: ["cake", "muffin", "donut", "macaron", "chocolate"] },
    { from: 700, name: "Sukkerskyene", img: "bg_sky", song: "sky", types: ["cake", "donut", "macaron", "cotton", "chocolate"] },
    { from: 1800, name: "Regnbuelandet", img: "bg_sunset", song: "regnbue", types: ["cake", "donut", "macaron", "cotton", "muffin"] },
    { from: 3200, name: "Verdensrommet", img: "bg_space", song: "rom", types: ["donut", "macaron", "chocolate", "cake", "cotton"] },
  ];
  const zoneAt = (y) => { let i = 0; ZONES.forEach((z, k) => { if (y >= z.from) i = k; }); return i; };
  // Neste type: ikke samme som forrige bit, så tårnet blir variert.
  function nextType() {
    const list = ZONES[zoneAt(topY())].types.filter((t) => t !== top().t);
    return pick(list);
  }

  // ---------- Spilltilstand ----------
  const ROUND = 10; // oppgaver per runde
  const GROUND = -118; // underkanten av Kakeland-bildet (bakken ligger på y = 0)
  const GAP = 150;     // hvor høyt over tårnet kakebiten henger
  const G = {
    state: "menu", // menu | question | swing | drop | fall | settle | pause | over
    t: 0, camY: GROUND, zoom: 1, n: 0, right: 0, candy: 0, perfect: 0, perfRow: 0, landed: 0,
    zone: zoneAt(topY()), sway: 0, slow: 1, settleT: 0, overT: 0, startH: 0, retry: 0, drops: 0,
    car: { x: W / 2, phase: -Math.PI / 2, piece: null, pop: 0, hop: 0 },
    fly: null, parts: [], texts: [], paused: null,
  };
  // Svingetid fram og tilbake (sekunder). Sakte i starten, litt raskere høyere opp, saktere etter en bom.
  function period() {
    let T = 4.4 - Math.min(1.2, (pieces.length - 1) * 0.025);
    if (save.grade <= 2) T += 0.6;
    if (save.calm) T *= 1.3;
    return T * G.slow;
  }
  const AMP = 120;
  const carCenter = () => clamp(top().x, AMP + 40, W - AMP - 40);
  const carY = () => topY() + GAP; // underkanten av kakebiten som henger

  // ---------- Tegning ----------
  function cover(im, alpha) {
    if (!im) return;
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    const k = Math.max(W / iw, H / ih), w = iw * k, h = ih * k;
    ctx.globalAlpha = alpha; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); ctx.globalAlpha = 1;
  }
  // Bakgrunnen bytter etappe etter høyden kameraet ser på, med en myk overgang.
  function drawBackdrop(y) {
    ctx.fillStyle = "#cfe8ff"; ctx.fillRect(0, 0, W, H);
    const i = zoneAt(y), z = ZONES[i];
    if (has(z.img)) cover(IMG[z.img], 1);
    const nz = ZONES[i + 1];
    if (nz && has(nz.img)) {
      const a = clamp((y - (nz.from - 450)) / 450, 0, 1);
      if (a > 0) cover(IMG[nz.img], a);
    }
  }
  // Verdenskoordinater: y oppover fra bakken. Skjerm: (W/2 + (x − W/2)·zoom, H − (y − camY)·zoom).
  function worldTransform(k) {
    ctx.setTransform(k * G.zoom, 0, 0, k * G.zoom, k * (W / 2) * (1 - G.zoom), k * (H + G.camY * G.zoom));
  }
  const sy = (y) => -y; // y i verden -> y i tegneflaten (før transformasjonen)

  function drawPiece(p, x, y, rot, squash) {
    const im = IMG[p.t];
    const w = p.w * (1 + squash * 0.08), dh = p.dh * (1 - squash * 0.1);
    ctx.save();
    ctx.translate(x, sy(y));
    if (rot) ctx.rotate(rot);
    if (has(p.t)) ctx.drawImage(im, -w / 2, -dh, w, dh);
    else { ctx.fillStyle = "#f6b3c8"; ctx.fillRect(-w / 2, -dh, w, dh); }
    ctx.restore();
  }
  function drawPlate() {
    // Kakefat på bakken
    ctx.save();
    ctx.translate(W / 2, sy(4));
    ctx.fillStyle = "rgba(60,30,80,.18)"; ctx.beginPath(); ctx.ellipse(0, 10, 150, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#e7c7de"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 142, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffd9ea"; ctx.beginPath(); ctx.ellipse(0, -2, 118, 9, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  // Ballongene og figuren som bærer kakebiten
  const BALLOONS = [["#ff6fa8", -26, -58], ["#4aa3ff", 24, -62], ["#ffd23f", 0, -84]];
  function drawCarrier() {
    const c = G.car, p = c.piece, bottom = carY() + Math.sin(G.t * 1.6) * 4;
    const pieceTop = bottom + (p ? p.dh : 0);
    const heroY = pieceTop + 22 + c.hop * 10; // underkanten av figuren
    const tilt = Math.cos(c.phase) * 0.1 * (G.state === "swing" ? 1 : 0.3);
    ctx.save();
    ctx.translate(c.x, sy(heroY));
    ctx.rotate(tilt);
    const hs = 66;
    // Snorer til ballongene
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
    BALLOONS.forEach(([, bx, by]) => { ctx.beginPath(); ctx.moveTo(0, -hs * 0.8); ctx.quadraticCurveTo(bx * 0.5, (by - hs) * 0.6, bx, by - hs + 22); ctx.stroke(); });
    BALLOONS.forEach(([col, bx, by], i) => {
      const wob = Math.sin(G.t * 2 + i * 2) * 3;
      ctx.save(); ctx.translate(bx + wob, by - hs);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 19, 23, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, 22); ctx.lineTo(4, 22); ctx.lineTo(0, 27); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(-7, -8, 5, 8, -0.5, 0, 7); ctx.fill();
      ctx.restore();
    });
    // Figuren
    if (heroImg) {
      const iw = heroImg.naturalWidth || heroImg.width, ih = heroImg.naturalHeight || heroImg.height;
      const k = hs / Math.max(iw, ih);
      ctx.drawImage(heroImg, -iw * k / 2, -ih * k, iw * k, ih * k);
    } else { ctx.fillStyle = "#ff8fb8"; ctx.beginPath(); ctx.arc(0, -hs / 2, hs / 2.4, 0, 7); ctx.fill(); }
    // Snora til kakebiten
    if (p) {
      ctx.strokeStyle = "rgba(120,80,60,.8)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 22 + c.hop * 10); ctx.stroke();
    }
    ctx.restore();
    if (p) {
      const s = c.pop > 0 ? 1 - c.pop * c.pop : 1;
      ctx.save(); ctx.translate(c.x, sy(bottom + p.dh / 2)); ctx.scale(s, s); ctx.translate(-c.x, -sy(bottom + p.dh / 2));
      drawPiece(p, c.x, bottom, tilt * 0.6, 0);
      ctx.restore();
    }
  }
  // Skygge på toppen av tårnet som viser hvor kakebiten lander. Grønn = treffer, oransje = bommer.
  function drawAim() {
    const p = G.car.piece;
    if (!p || G.state !== "swing") return;
    const ok = Math.abs(G.car.x - top().x) <= landRange(p);
    ctx.save();
    ctx.translate(G.car.x, sy(topY() + 2));
    ctx.fillStyle = ok ? "rgba(52,195,156,.45)" : "rgba(255,140,60,.38)";
    ctx.beginPath(); ctx.ellipse(0, 0, p.w * 0.42, 9, 0, 0, 7); ctx.fill();
    ctx.setLineDash([6, 8]); ctx.strokeStyle = ok ? "rgba(52,195,156,.55)" : "rgba(255,140,60,.4)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -(GAP - 16)); ctx.stroke();
    ctx.restore();
  }
  // Strek med navn der en ny etappe begynner (synes best når tårnet vises i helhet etter runden)
  function drawMarkers() {
    ctx.save();
    ctx.font = `900 ${Math.round(16 / G.zoom)}px Nunito, 'Segoe UI', sans-serif`;
    ctx.textAlign = "left"; ctx.textBaseline = "bottom";
    ZONES.forEach((z, i) => {
      if (!i || topY() < z.from) return;
      ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2 / G.zoom; ctx.setLineDash([10 / G.zoom, 8 / G.zoom]);
      ctx.beginPath(); ctx.moveTo(-400, sy(z.from)); ctx.lineTo(W + 400, sy(z.from)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(60,30,90,.6)"; ctx.lineWidth = 4 / G.zoom;
      const tx = W / 2 - (W / 2 - 14) / G.zoom;
      ctx.strokeText(`${z.name} ${meters(z.from)} m`, tx, sy(z.from) - 4 / G.zoom);
      ctx.fillText(`${z.name} ${meters(z.from)} m`, tx, sy(z.from) - 4 / G.zoom);
    });
    ctx.restore();
  }

  function draw() {
    const k = scale * dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const viewMid = topY();
    drawBackdrop(viewMid);
    worldTransform(k);
    // Bakken (Kakeland) i verden, under tårnet
    const gimg = fadedGround || (has("bg") ? IMG.bg : null);
    if (gimg) {
      const gw = W + 2, gh = gw * (gimg.height / gimg.width);
      // Når hele tårnet vises, legges bakken også ut til sidene.
      const reps = G.zoom < 0.999 ? Math.ceil((W / G.zoom - W) / (2 * W)) : 0;
      for (let r = -reps; r <= reps; r++) ctx.drawImage(gimg, r * W - 1, sy(GROUND) - gh, gw, gh);
      if (G.zoom < 1) { ctx.fillStyle = "#f3e6f7"; ctx.fillRect(-W * 4, sy(GROUND), W * 9, 2000); }
    }
    if (G.zoom < 0.999) drawMarkers();
    drawPlate();
    // Synlige biter, nedenfra og opp. De øverste vugger litt etter en skjev landing.
    const lo = G.camY - 200, hi = G.camY + (H + 200) / G.zoom, n = pieces.length;
    for (let i = 0; i < n; i++) {
      const p = pieces[i];
      if (p.y + p.dh < lo || p.y > hi) continue;
      const depth = Math.max(0, 1 - (n - 1 - i) / 6);
      const off = G.sway * Math.sin(G.t * 7) * depth;
      drawPiece(p, p.x + off * 30, p.y, off * 0.08, p.sq);
    }
    if (G.state !== "over" && G.state !== "menu") { drawAim(); drawCarrier(); }
    if (G.fly) drawPiece(G.fly.p, G.fly.x, G.fly.y, G.fly.rot, 0);
    // Gnister og tekst
    G.parts.forEach((q) => {
      ctx.globalAlpha = clamp(q.life * 2, 0, 1); ctx.fillStyle = q.c;
      ctx.beginPath(); ctx.arc(q.x, sy(q.y), q.r, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "900 30px Nunito, 'Segoe UI', sans-serif";
    G.texts.forEach((q) => {
      ctx.globalAlpha = clamp(q.life * 1.5, 0, 1);
      ctx.lineWidth = 6; ctx.strokeStyle = "#5b3f8c"; ctx.strokeText(q.s, q.x, sy(q.y));
      ctx.fillStyle = q.c || "#fff"; ctx.fillText(q.s, q.x, sy(q.y));
    });
    ctx.globalAlpha = 1;
  }

  function burst(x, y, colors, n) {
    if (save.calm) n = Math.round(n / 2);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 220;
      G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 120, life: 0.6 + Math.random() * 0.5, r: 3 + Math.random() * 4, c: pick(colors) });
    }
  }
  const floatText = (x, y, s, c) => G.texts.push({ x, y, s, c, life: 1.2 });

  // ---------- Oppdatering ----------
  // Biten lander hvis midten er over biten under. Litt romslig, så det føles rettferdig.
  const landRange = (p) => top().w * 0.5 + p.w * 0.08;
  function update(dt) {
    G.t += dt;
    const c = G.car;
    if (c.pop > 0) c.pop = Math.max(0, c.pop - dt * 3);
    if (c.hop > 0) c.hop = Math.max(0, c.hop - dt * 3);
    if (G.state === "swing" || G.state === "question" || G.state === "settle") {
      const cx = carCenter();
      if (G.state === "swing") c.phase += (dt * Math.PI * 2) / period();
      const tx = cx + AMP * Math.sin(c.phase);
      c.x += (tx - c.x) * Math.min(1, dt * (G.state === "swing" ? 30 : 3));
    }
    if (G.state === "drop") {
      const f = G.fly;
      f.vy -= 2400 * dt; f.y += f.vy * dt;
      if (f.y <= topY()) land();
    } else if (G.state === "fall") {
      const f = G.fly;
      f.vy -= 2000 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.rot += f.vr * dt;
      if (f.y < G.camY - 120) missed();
    } else if (G.state === "settle") {
      G.settleT -= dt;
      if (G.settleT <= 0) afterSettle();
    }
    pieces.forEach((p) => { if (p.sq > 0) p.sq = Math.max(0, p.sq - dt * 4); });
    G.sway *= Math.exp(-dt * 2.2); if (G.sway < 0.01) G.sway = 0;
    // Kamera
    if (G.state === "over") {
      G.overT += dt;
      const span = topY() - GROUND + 120;
      const zt = Math.min(1, (H * 0.5 - 60) / span);
      const a = 1 - Math.exp(-dt * 2.4);
      G.zoom += (zt - G.zoom) * a;
      const ct = GROUND - (H * 0.47) / G.zoom;
      G.camY += (ct - G.camY) * a;
    } else {
      G.zoom += (1 - G.zoom) * (1 - Math.exp(-dt * 4));
      if (G.state !== "fall") {
        const target = Math.max(GROUND, topY() - H * 0.26);
        G.camY += (target - G.camY) * (1 - Math.exp(-dt * 3));
      }
    }
    G.parts = G.parts.filter((q) => (q.life -= dt) > 0);
    G.parts.forEach((q) => { q.vy -= 500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; });
    G.texts = G.texts.filter((q) => (q.life -= dt) > 0);
    G.texts.forEach((q) => (q.y += 50 * dt));
  }

  function drop() {
    if (G.state !== "swing" || !G.car.piece) return;
    const p = G.car.piece;
    G.fly = { p, x: G.car.x, y: carY(), vy: 0, vx: 0, rot: 0, vr: 0 };
    G.car.piece = null; G.car.hop = 1;
    G.state = "drop"; G.drops++;
    $("dropHint").classList.remove("on");
    SFX.jump();
  }
  function land() {
    const f = G.fly, p = f.p, t = top();
    const dx = f.x - t.x;
    if (Math.abs(dx) > landRange(p)) {
      // Bom: biten tipper over kanten og faller ned
      G.state = "fall";
      f.vx = Math.sign(dx || 1) * 140; f.vr = Math.sign(dx || 1) * 3.2; f.vy = 200;
      SFX.poof();
      return;
    }
    G.fly = null;
    const perfect = Math.abs(dx) <= 12;
    p.x = perfect ? t.x : f.x; p.y = topY(); p.sq = 1;
    pieces.push(p);
    tower.p.push([p.t, Math.round(p.x), p.small ? 1 : 0]);
    tower.best = Math.max(tower.best || 0, meters());
    saveTower();
    G.landed++;
    G.slow = Math.max(1, G.slow * 0.9);
    if (!perfect && Math.abs(dx) > t.w * 0.28) G.sway = Math.min(1, Math.abs(dx) / t.w);
    SFX.spring();
    let gain = 2;
    if (perfect) {
      G.perfect++; G.perfRow++; gain += 3;
      SFX.star(); toast(pick(["Perfekt!", "Midt i blinken!", "Helt rett!"]));
      burst(p.x, p.y + p.h, ["#ffd23f", "#ff9a3c", "#fff", "#ff6fa8"], 26);
      if (G.perfRow === 3) { gain += 10; G.perfRow = 0; setTimeout(() => toast("Tre perfekte på rad! +10"), 900); }
    } else {
      G.perfRow = 0;
      burst(p.x, p.y + p.h * 0.6, ["#fff3e2", "#f7c6a3", "#ffd9ea"], 10);
    }
    G.candy += gain; addCandy(gain);
    floatText(p.x, p.y + p.h + 30, `+${gain}`, "#ffe36b");
    updateHud();
    // Ny etappe?
    const zi = zoneAt(topY());
    if (zi > G.zone) {
      G.zone = zi;
      setTimeout(() => showZone(ZONES[zi].name, "Ny etappe!"), 500);
      Lyd.song(ZONES[zi].song);
    }
    G.state = "settle"; G.settleT = 0.9;
  }
  function missed() {
    const p = G.fly.p;
    G.fly = null;
    G.perfRow = 0;
    G.slow = Math.min(1.6, G.slow * 1.25);
    if (G.retry < 1) {
      // Første bom: ballongene henter en ny bit av samme slag, så eleven får prøve igjen.
      G.retry++;
      G.car.piece = p; G.car.pop = 1; G.car.phase = -Math.PI / 2;
      G.state = "swing";
      toast("Prøv en gang til!");
      $("dropHint").classList.add("on");
      return;
    }
    toast("Den falt ned. Neste oppgave!");
    G.state = "settle"; G.settleT = 0.6;
  }
  function afterSettle() {
    if (G.n >= ROUND) { roundOver(); return; }
    askQuestion();
  }

  // ---------- Løkke ----------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (G.state !== "pause") update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // ---------- HUD og skjermer ----------
  function updateHud() {
    $("hudHeight").textContent = meters() + " m";
    $("hudCandy").textContent = G.candy;
    $("round").innerHTML = Array.from({ length: ROUND }, (_, i) => `<i class="${i < G.n - (G.state === "question" ? 1 : 0) ? "done" : i === G.n - 1 && G.state === "question" ? "now" : ""}"></i>`).join("");
  }
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("on", s.id === id));
    $("hud").classList.toggle("on", !["menu", "over"].includes(G.state) || id === "sQuestion");
    fitScreen();
  }
  function moreHint() {
    const el = document.querySelector(".screen.on");
    const more = !!el && el.scrollHeight - el.clientHeight - el.scrollTop > 40;
    $("moreHint").classList.toggle("on", more);
  }
  function fitScreen() {
    const el = document.querySelector(".screen.on");
    if (!el) return moreHint();
    const kids = [...el.children];
    kids.forEach((c) => (c.style.zoom = 1));
    const cs = getComputedStyle(el), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const need = el.scrollHeight;
    if (need > el.clientHeight + 1) kids.forEach((c) => (c.style.zoom = Math.max(0.6, (el.clientHeight - pad - 6) / (need - pad)).toFixed(3)));
    moreHint();
  }
  let toastTimer = 0, zoneTimer = 0;
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 1600); }
  function showZone(name, extra) {
    const z = $("zoneName");
    z.innerHTML = `${esc(name)}<small>${esc(extra)}</small>`;
    z.classList.add("on"); SFX.zone();
    clearTimeout(zoneTimer); zoneTimer = setTimeout(() => z.classList.remove("on"), 2600);
  }

  // ---------- Opplesning (samme oppsett som i Sukkerkick) ----------
  let voices = [];
  function voiceScore(v) {
    let s = 0;
    if (/^(nb|no|nn)\b/i.test(v.lang) || /norsk|norwegian|bokmål/i.test(v.name)) s += 100;
    if (/natural|online|neural|premium|enhanced|forbedret/i.test(v.name)) s += 20;
    if (/google/i.test(v.name)) s += 8;
    if (/microsoft/i.test(v.name)) s += 3;
    return s;
  }
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    voices = speechSynthesis.getVoices().slice().sort((a, b) => voiceScore(b) - voiceScore(a));
    const norsk = voices.filter((v) => voiceScore(v) >= 100);
    const sel = $("optVoice");
    const list = norsk.length ? norsk : voices.slice(0, 20);
    sel.innerHTML = list.map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)}</option>`).join("") || "<option>Ingen stemmer funnet</option>";
    if (save.voice && list.some((v) => v.voiceURI === save.voice)) sel.value = save.voice;
    $("voiceHint").textContent = norsk.length
      ? "Velg den stemmen som høres best ut. Edge på PC har de mest naturlige norske stemmene."
      : "Fant ingen norsk stemme på denne maskinen. Prøv nettleseren Edge, eller legg til norsk tale i systeminnstillingene.";
  }
  const chosenVoice = () => voices.find((v) => v.voiceURI === save.voice) || voices.find((v) => voiceScore(v) >= 100) || null;
  const voiceRate = () => (save.voiceRate ?? 0.65) * (save.calm ? 0.9 : 1);
  let speechDone = null, speechGen = 0, speechTimer = 0;
  function stopSpeech() {
    speechGen++;
    clearTimeout(speechTimer);
    const done = speechDone; speechDone = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (done) done(false);
  }
  function speak(text, onDone) {
    const wasBusy = !!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending));
    stopSpeech();
    const parts = text ? Matte.speakText(text).replace(/([.!?:…])\s+/g, "$1\n").split("\n").filter((s) => /[\wæøå]/i.test(s)) : [];
    if (!("speechSynthesis" in window) || !parts.length) { if (onDone) onDone(false); return; }
    const gen = speechGen, v = chosenVoice(), done = onDone || null;
    speechDone = done;
    const finish = (ok) => { if (done && speechDone === done) { speechDone = null; done(ok); } };
    Lyd.set({ duck: true });
    let i = 0, retries = 0;
    const say = () => {
      if (gen !== speechGen) return;
      const u = new SpeechSynthesisUtterance(parts[i]);
      if (v) u.voice = v;
      u.lang = v ? v.lang : "nb-NO";
      u.rate = voiceRate();
      let started = false;
      const t0 = performance.now();
      u.addEventListener("start", () => { started = true; });
      u.addEventListener("end", () => {
        if (gen !== speechGen) return;
        if (!started && performance.now() - t0 < 300 && retries < 2) { retries++; speechTimer = setTimeout(say, 200); return; }
        i++; retries = 0;
        if (i < parts.length) { say(); return; }
        if (G.state !== "question") Lyd.set({ duck: false });
        finish(true);
      });
      u.addEventListener("error", (e) => {
        if (gen !== speechGen) return;
        if ((e.error === "interrupted" || e.error === "canceled") && retries < 2) { retries++; speechTimer = setTimeout(say, 200); return; }
        finish(false);
      });
      speechSynthesis.speak(u);
    };
    let waited = 0;
    const begin = () => {
      if (gen !== speechGen) return;
      if ((speechSynthesis.speaking || speechSynthesis.pending) && waited < 1000) { waited += 50; speechTimer = setTimeout(begin, 50); return; }
      say();
    };
    speechTimer = setTimeout(begin, wasBusy ? 150 : 0);
  }
  function questionSpeech(q) {
    const ch = q.choices.slice();
    return `${q.q} … Er det ${ch.slice(0, -1).join(", ")} eller ${ch[ch.length - 1]}?`;
  }
  const autoRead = () => save.read ?? false;
  function syncMute() {
    const on = autoRead();
    $("qmute").innerHTML = (on ? ICON.soundOn : ICON.soundOff) + "Stemme";
    $("qmute").classList.toggle("off", !on);
  }
  $("qmute").onclick = () => { save.read = !autoRead(); persist(); syncMute(); if (!save.read) stopSpeech(); };
  $("speak").onclick = () => { if (curQ) speak(questionSpeech(curQ)); };

  // ---------- Matteoppgaven ----------
  let curQ = null, prize = null;
  const CANDY_RIGHT = 10, CANDY_TRY = 2;
  const chosenTopics = () => (save.topics && save.topics["t" + save.grade]) || [];
  const prizeImg = (p) => `<img src="${ASSETS}${p.t}.png" alt="">`;

  function askQuestion() {
    G.state = "question"; G.n++; G.retry = 0;
    curQ = Matte.next(save.grade, chosenTopics());
    $("qtopic").textContent = `${curQ.topicName}, nivå ${curQ.level}`;
    const qt = $("qtext"); qt.innerHTML = rich(curQ.q); qt.classList.toggle("long", curQ.q.length > 60);
    const vis = $("qvis");
    vis.style.display = curQ.vis ? "block" : "none";
    $("qcap").textContent = curQ.vis ? MatteVis.draw(vis, curQ.vis, (k) => (has(k) ? IMG[k] : null)) || "" : "";
    const box = $("answers"); box.innerHTML = "";
    box.classList.toggle("text", curQ.choices.some((c) => c.length > 8));
    box.classList.toggle("four", curQ.choices.every((c) => c.length <= 4 && !c.includes("{")));
    curQ.choices.forEach((c) => {
      const b = document.createElement("button"); b.innerHTML = rich(c); b.dataset.v = c;
      b.onclick = () => answer(b, c);
      box.appendChild(b);
    });
    $("qfeed").className = ""; $("qfeed").innerHTML = ""; $("qnext").style.display = "none"; $("candyPop").classList.remove("on");
    syncMute(); updateHud(); show("sQuestion"); Lyd.set({ duck: true });
    if (autoRead()) speak(questionSpeech(curQ));
  }

  function answer(btn, c) {
    const ok = c === curQ.a;
    Matte.record(curQ.topic, ok, curQ.level);
    [...$("answers").children].forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === curQ.a) b.classList.add("right");
      else if (b !== btn) b.classList.add("faded");
    });
    const card = $("qcard"), top0 = card.getBoundingClientRect().top;
    const fb = $("qfeed");
    prize = makePiece(nextType(), !ok);
    const pname = ok ? TYPES[prize.t].name : TYPES[prize.t].small;
    if (ok) {
      G.right++;
      SFX.right();
      const word = pick(["Riktig!", "Helt riktig!", "Bra jobbet!", "Flott!"]);
      G.candy += CANDY_RIGHT; addCandy(CANDY_RIGHT);
      fb.className = "ok"; fb.innerHTML = `<b>${word}</b><div class="prize">${prizeImg(prize)}<span>Du får ${esc(pname)} til tårnet.</span></div>`;
      candyPop(CANDY_RIGHT);
      if (autoRead()) { const q = curQ; setTimeout(() => { if (curQ === q && G.state === "question") speak(`${word} Du får ${pname}.`); }, 120); }
    } else {
      btn.classList.add("wrong");
      G.candy += CANDY_TRY; addCandy(CANDY_TRY);
      SFX.wrong();
      const praise = pick(["Ikke helt!", "Oi, ikke helt!", "Den var lur!", "Ikke denne gangen!"]);
      fb.className = "no";
      const exHtml = rich(curQ.ex).replace(/(\S): /g, "$1:<br>");
      fb.innerHTML = `<b>${praise}</b>Det riktige svaret er <b style="display:inline;font-size:inherit">${rich(curQ.a)}</b>.<br>${exHtml}<div class="prize">${prizeImg(prize)}<span>Du får ${esc(pname)}.</span></div>`;
      candyPop(CANDY_TRY);
      lockNext(curQ.ex, autoRead() ? `${praise} Det riktige svaret er ${curQ.a}. ${curQ.ex}` : "");
    }
    $("qnext").style.display = "inline-flex";
    if (ok) unlockNext();
    updateHud();
    fitScreen();
    slideCard(card, top0);
  }
  function slideCard(card, top0) {
    card.classList.remove("slide"); card.style.transform = "";
    const dy = top0 - card.getBoundingClientRect().top;
    if (Math.abs(dy) < 2) return;
    const k = card.offsetHeight ? card.getBoundingClientRect().height / card.offsetHeight : 1;
    card.style.transform = `translateY(${(dy / k).toFixed(1)}px)`;
    void card.offsetWidth;
    card.classList.add("slide"); card.style.transform = "";
    card.addEventListener("transitionend", () => card.classList.remove("slide"), { once: true });
  }
  function candyPop(n) {
    const el = $("candyPop");
    el.querySelector("span").textContent = `+${n}`;
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  }
  // Ved feil svar er «Fortsett» låst til eleven har fått med seg forklaringen (som i Sukkerkick).
  let unlockTimer = 0, lockedQ = null;
  function lockNext(text, spoken) {
    const b = $("qnext");
    b.disabled = true;
    clearTimeout(unlockTimer);
    lockedQ = curQ;
    const words = String(text).split(/\s+/).length;
    const secs = Math.min(9, Math.max(4, 2 + words * 0.28));
    if (spoken) {
      b.innerHTML = `<svg class="ring talk" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle class="fill" cx="12" cy="12" r="10"/></svg>Hør forklaringen`;
      unlockTimer = setTimeout(unlockNext, secs * 2 * 1000);
      const q = curQ;
      setTimeout(() => {
        if (lockedQ !== q || curQ !== q) return;
        speak(spoken, (ok) => {
          if (lockedQ !== curQ || !$("qnext").disabled) return;
          if (ok) unlockNext(); else lockNext(text, "");
        });
      }, 120);
      return;
    }
    b.innerHTML = `<svg class="ring" viewBox="0 0 24 24" style="--dur:${secs}s"><circle cx="12" cy="12" r="10"/><circle class="fill" cx="12" cy="12" r="10"/></svg>Les forklaringen`;
    unlockTimer = setTimeout(unlockNext, secs * 1000);
  }
  function unlockNext() {
    clearTimeout(unlockTimer);
    lockedQ = null;
    const b = $("qnext");
    b.disabled = false;
    b.innerHTML = "Bygg!";
  }
  $("qnext").onclick = () => {
    if (!curQ || G.state !== "question" || $("qnext").disabled) return;
    stopSpeech();
    Lyd.set({ duck: false });
    G.car.piece = prize; G.car.pop = 1; G.car.phase = -Math.PI / 2;
    G.state = "swing";
    show(null); updateHud();
    if (G.drops < 3) $("dropHint").classList.add("on");
    last = performance.now();
  };

  // ---------- Runden ----------
  function startRound() {
    Object.assign(G, { n: 0, right: 0, candy: 0, perfect: 0, perfRow: 0, landed: 0, slow: 1, fly: null, parts: [], texts: [], sway: 0, startH: meters(), zoom: G.zoom });
    G.zone = zoneAt(topY());
    G.car.x = carCenter() - AMP; G.car.phase = -Math.PI / 2; G.car.piece = null;
    Lyd.song(ZONES[G.zone].song); Lyd.set({ duck: false, paused: false });
    G.state = "settle"; G.settleT = 0.5; // kameraet rekker å finne toppen av tårnet
    show(null); updateHud();
  }
  function roundOver() {
    G.state = "over"; G.overT = 0;
    $("dropHint").classList.remove("on");
    tower.rounds = (tower.rounds || 0) + 1; saveTower();
    stopSpeech(); show(null);
    SFX.star();
    const h = meters(), grew = h - G.startH;
    $("overTitle").textContent = pick(["Runden er ferdig!", "For et tårn!", "Bra bygget!"]);
    $("overHeight").textContent = h;
    $("overSub").textContent = grew > 0 ? `Det vokste ${grew} m denne runden.${G.perfect ? ` ${G.perfect} perfekte slipp!` : ""}` : "Neste runde blir det enda høyere!";
    $("overRight").textContent = G.right; $("overTotal").textContent = G.n;
    $("overCandy").textContent = G.candy;
    $("overWallet").textContent = `Nå har du ${save.candy} godterier.`;
    setTimeout(() => { if (G.state === "over") { show("sOver"); Lyd.set({ duck: true }); } }, 1800);
  }
  function quitRound() { G.fly = null; G.car.piece = null; roundOver(); }
  function toMenu() {
    G.state = "menu"; G.zoom = 1; G.car.piece = null; G.fly = null;
    buildStart(); show("sStart"); Lyd.set({ duck: false, paused: false }); Lyd.song("meny");
  }
  let pausedFrom = null;
  function pause() {
    if (!["swing", "drop", "fall", "settle"].includes(G.state)) return;
    pausedFrom = G.state; G.state = "pause"; show("sPause"); Lyd.set({ paused: true });
  }
  function resume() { G.state = pausedFrom || "swing"; show(null); last = performance.now(); Lyd.set({ paused: false }); }

  // Slipp kakebiten: trykk hvor som helst på spillflaten, eller mellomrom / Enter / pil ned.
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); if (G.state === "swing") drop(); });
  window.addEventListener("keydown", (e) => {
    if (G.state === "swing" && [" ", "Enter", "ArrowDown"].includes(e.key)) { e.preventDefault(); drop(); }
    else if (e.key === "Escape" && G.state !== "pause") pause();
  });

  // ---------- Meny ----------
  function buildStart() {
    const g = $("grades"); g.innerHTML = "";
    for (let i = 1; i <= 7; i++) {
      const b = document.createElement("button"); b.textContent = i;
      b.className = i === save.grade ? "sel" : "";
      b.onclick = () => { save.grade = i; persist(); buildStart(); };
      g.appendChild(b);
    }
    const n = tower.p.length, nT = chosenTopics().length;
    $("playBtn").innerHTML = ICON.play + (n ? "Bygg videre" : "Bygg");
    $("towerLine").textContent = n
      ? `Tårnet ditt er ${meters()} m høyt, med ${n} kakebiter.${tower.best > meters() ? ` Høyeste tårn: ${tower.best} m.` : ""} ${save.grade}. trinn, ${nT ? nT + (nT === 1 ? " valgt tema" : " valgte temaer") : "alle temaer"}.`
      : `${save.grade}. trinn, ${nT ? nT + (nT === 1 ? " valgt tema" : " valgte temaer") : "alle temaer"}. Hver oppgave gir en kakebit.`;
    $("newTowerBtn").style.display = n ? "" : "none";
    $("startCandy").textContent = save.candy;
    fitScreen();
  }
  function buildTopics() {
    $("topicsTitle").textContent = `Temaer for ${save.grade}. trinn`;
    const list = $("topicList"); list.innerHTML = "";
    const chosen = chosenTopics();
    Matte.topicsFor(save.grade).forEach((t) => {
      const l = document.createElement("label"); l.className = "topic";
      const s = Matte.progress[t.id];
      l.innerHTML = `<input type="checkbox" ${chosen.includes(t.id) ? "checked" : ""}> ${esc(t.name)} <span class="meta">${s ? "nivå " + s.lv : ""}</span>`;
      l.querySelector("input").onchange = (e) => {
        const arr = new Set(chosenTopics());
        e.target.checked ? arr.add(t.id) : arr.delete(t.id);
        save.topics = save.topics || {};
        save.topics["t" + save.grade] = [...arr]; persist();
      };
      list.appendChild(l);
    });
  }
  let settingsReturn = "sStart";
  function openSettings(from) {
    settingsReturn = from;
    $("optMusic").checked = save.music; $("optSfx").checked = save.sfx;
    $("volMusic").value = save.musicVol ?? 33; $("volSfx").value = save.sfxVol ?? 33; $("optRead").checked = autoRead(); $("optCalm").checked = save.calm;
    $("voiceRate").value = save.voiceRate ?? 0.65;
    loadVoices();
    show("sSettings");
  }
  function syncIcons() {
    $("hudSound").innerHTML = save.sfx ? ICON.soundOn : ICON.soundOff;
    $("hudMusic").innerHTML = save.music ? ICON.music : ICON.musicOff;
    soundSettings();
    document.body.classList.toggle("calm", save.calm);
  }

  $("pauseBtn").innerHTML = ICON.pause;
  $("speak").innerHTML = ICON.soundOn + "Les opp";
  $("playBtn").onclick = startRound;
  $("againBtn").onclick = startRound;
  $("menuBtn").onclick = toMenu;
  $("quitBtn").onclick = quitRound;
  $("resumeBtn").onclick = resume;
  $("pauseBtn").onclick = pause;
  $("hudSound").onclick = () => { save.sfx = !save.sfx; persist(); syncIcons(); };
  $("hudMusic").onclick = () => { save.music = !save.music; persist(); syncIcons(); };
  $("topicsBtn").onclick = () => { buildTopics(); show("sTopics"); };
  $("topicsBack").onclick = () => { buildStart(); show("sStart"); };
  $("topicsNone").onclick = () => { save.topics = save.topics || {}; save.topics["t" + save.grade] = []; persist(); buildTopics(); };
  $("shopBtn").onclick = () => { location.href = "../sukkerkick/#butikk"; };
  $("newTowerBtn").onclick = () => {
    if (!confirm(`Vil du starte et nytt tårn? Tårnet på ${meters()} m blir borte. Godteriene beholder du.`)) return;
    tower.p = []; saveTower(); rebuild(); G.camY = GROUND; G.zone = 0; buildStart();
  };
  $("infoBtn").onclick = () => show("sInfo");
  $("infoBack").onclick = () => show("sSettings");
  $("settingsBtn").onclick = () => openSettings("sStart");
  $("pauseSettings").onclick = () => openSettings("sPause");
  $("settingsBack").onclick = () => show(settingsReturn);
  $("optMusic").onchange = (e) => { save.music = e.target.checked; persist(); syncIcons(); };
  $("optSfx").onchange = (e) => { save.sfx = e.target.checked; persist(); syncIcons(); };
  $("volMusic").oninput = (e) => { save.musicVol = +e.target.value; if (save.musicVol > 0 && !save.music) save.music = true; soundSettings(); syncIcons(); $("optMusic").checked = save.music; };
  $("volMusic").onchange = () => persist();
  $("volSfx").oninput = (e) => { save.sfxVol = +e.target.value; if (save.sfxVol > 0 && !save.sfx) save.sfx = true; soundSettings(); syncIcons(); $("optSfx").checked = save.sfx; };
  $("volSfx").onchange = () => { persist(); SFX.candy(); };
  $("optRead").onchange = (e) => { save.read = e.target.checked; persist(); };
  $("voiceRate").onchange = (e) => { save.voiceRate = +e.target.value; persist(); speak("Slik snakker jeg nå. Hva er 3 · 4?"); };
  $("optCalm").onchange = (e) => { save.calm = e.target.checked; persist(); syncIcons(); };
  $("optVoice").onchange = (e) => { save.voice = e.target.value; persist(); };
  $("voiceTest").onclick = () => { save.voice = $("optVoice").value; persist(); speak("Hei! Hva er 3 · 4? Er det 7, 12 eller 15?"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  document.addEventListener("click", (e) => { if (e.target.closest("button") && !e.target.closest("#answers")) SFX.click(); });
  const outsideBack = { sTopics: "topicsBack", sInfo: "infoBack", sSettings: "settingsBack" };
  Object.entries(outsideBack).forEach(([scr, btn]) => $(scr).addEventListener("click", (e) => { if (e.target === e.currentTarget) $(btn).click(); }));
  document.querySelectorAll(".screen").forEach((s) => s.addEventListener("scroll", moreHint, { passive: true }));
  $("moreHint").onclick = () => { const el = document.querySelector(".screen.on"); if (el) el.scrollBy({ top: el.clientHeight * 0.7, behavior: "smooth" }); };
  // Etter runden: trykk på tårnet viser kortet med en gang
  cv.addEventListener("click", () => { if (G.state === "over" && !$("sOver").classList.contains("on")) { show("sOver"); Lyd.set({ duck: true }); } });

  // Klikk-og-dra for å bla i menyene med mus (fingre blar allerede av seg selv).
  const scrollParent = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) return el;
      if (el.classList.contains("screen")) return null;
    }
    return null;
  };
  let drag = null, dragEndedAt = 0;
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.button !== 0 || !e.target.closest(".screen.on")) return;
    if (e.target.closest("input, select, textarea")) return;
    const el = scrollParent(e.target);
    if (el) drag = { el, id: e.pointerId, y: e.clientY, top: el.scrollTop, moved: false };
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dy) < 6) return;
    if (!drag.moved) { drag.moved = true; document.body.classList.add("dragScroll"); }
    drag.el.scrollTop = drag.top - dy;
    e.preventDefault();
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) dragEndedAt = performance.now();
    document.body.classList.remove("dragScroll");
    drag = null;
  };
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);
  document.addEventListener("click", (e) => { if (performance.now() - dragEndedAt < 50) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("dragstart", (e) => { if (e.target.closest(".screen")) e.preventDefault(); });

  loadSkin();
  buildStart(); syncIcons(); fitScreen();
  G.camY = Math.max(GROUND, topY() - H * 0.26);
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.addEventListener("voiceschanged", loadVoices); }
  window.addEventListener("load", fitScreen);
  if (document.fonts) document.fonts.ready.then(fitScreen);
  Lyd.song("meny");
  requestAnimationFrame(loop);

  // For testing i nettleserkonsollen: Kaketarn.bygg(30) legger 30 tilfeldige biter på tårnet.
  window.Kaketarn = {
    G, tower, get pieces() { return pieces; },
    bygg(n = 10) { for (let i = 0; i < n; i++) { const p = makePiece(nextType(), Math.random() < 0.3); p.x = top().x + (Math.random() - 0.5) * 30; p.y = topY(); pieces.push(p); tower.p.push([p.t, Math.round(p.x), p.small ? 1 : 0]); } saveTower(); buildStart(); },
  };
})();
