/* Jelly-hopp: hoppespill der stjernene gir matteoppgaver. Ren JavaScript og canvas, ingen avhengigheter. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const wrap = $("wrap"), cv = $("game"), ctx = cv.getContext("2d");
  const W = 480;
  let H = 800, scale = 1, dpr = 1;

  // ---------- Lagring ----------
  const SKEY = "jellyhopp.spiller.v1";
  const save = Object.assign({ grade: 3, candy: 0, owned: ["jordbaer"], skin: "jordbaer", best: {}, topics: {}, sound: true, read: null }, (() => {
    try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch { return {}; }
  })());
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch { /* privat modus */ } };

  const SKINS = [
    { id: "jordbaer", name: "Jordbær", hue: 0, price: 0 },
    { id: "blabaer", name: "Blåbær", hue: 215, price: 30 },
    { id: "eple", name: "Eple", hue: 110, price: 60 },
    { id: "appelsin", name: "Appelsin", hue: 35, price: 100 },
    { id: "drue", name: "Drue", hue: 275, price: 150 },
    { id: "regnbue", name: "Regnbue", hue: -1, price: 300 },
  ];

  // ---------- Bilder ----------
  const IMG = {};
  ["hero", "hero_happy", "cake", "muffin", "cotton", "spring", "star", "candy", "heart", "rocket", "bg"].forEach((n) => {
    const im = new Image();
    im.onload = () => (im.ok = true);
    im.src = `assets/${n}.${n === "bg" ? "jpg" : "png"}`;
    IMG[n] = im;
  });
  const has = (n) => IMG[n] && IMG[n].ok && IMG[n].naturalWidth > 0;

  // ---------- Lyd (lages i nettleseren, ingen filer) ----------
  let actx = null;
  function tone(freq, dur = 0.12, type = "sine", vol = 0.15, slide = 0) {
    if (!save.sound) return;
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch { /* ingen lyd */ }
  }
  const SFX = {
    jump: () => tone(420, 0.13, "sine", 0.08, 380),
    spring: () => tone(300, 0.35, "triangle", 0.12, 900),
    poof: () => tone(700, 0.15, "sine", 0.06, -400),
    candy: () => { tone(1200, 0.07, "square", 0.04); setTimeout(() => tone(1600, 0.09, "square", 0.04), 60); },
    star: () => [660, 880, 1100].forEach((f, i) => setTimeout(() => tone(f, 0.14, "triangle", 0.1), i * 70)),
    right: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, "triangle", 0.12), i * 90)),
    wrong: () => { tone(330, 0.2, "sine", 0.1, -80); setTimeout(() => tone(262, 0.3, "sine", 0.1, -60), 180); },
    hurt: () => tone(250, 0.4, "sawtooth", 0.06, -150),
  };

  // ---------- Skjermstørrelse ----------
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    H = Math.round(Math.min(1040, Math.max(640, (W * vh) / vw)));
    scale = Math.min(vw / W, vh / H);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    wrap.style.width = W + "px"; wrap.style.height = H + "px";
    wrap.style.left = (vw - W * scale) / 2 + "px"; wrap.style.top = (vh - H * scale) / 2 + "px";
    wrap.style.transform = `scale(${scale})`;
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------- Spilltilstand ----------
  const G = {
    state: "menu", // menu | play | question | pause | over
    t: 0, camY: 0, startY: 0, maxH: 0, stars: 0, candy: 0, hearts: 3, right: 0, total: 0, streak: 0,
    plats: [], items: [], parts: [], texts: [], lastY: 0, nextStarY: 0, shake: 0,
  };
  const P = { x: 0, y: 0, vx: 0, vy: 0, w: 46, h: 46, face: 1, squash: 0, rocket: 0, safe: 0 };
  const GRAV = 1500, JUMP = -830, SPRING = -1350, ROCKET = -1500, SPEED = 380;

  const meters = () => Math.max(0, Math.floor((G.startY - P.y) / 12));
  const diff = () => Math.min(1, meters() / 700);
  const rnd = (a, b) => a + Math.random() * (b - a);

  function newGame() {
    G.t = 0; G.stars = 0; G.candy = 0; G.hearts = 3; G.right = 0; G.total = 0; G.streak = 0;
    G.plats = []; G.items = []; G.parts = []; G.texts = [];
    G.startY = 0; G.camY = -H + 120; G.maxH = 0;
    P.x = W / 2; P.y = -40; P.vx = 0; P.vy = JUMP; P.rocket = 0; P.safe = 0; P.squash = 0;
    // Bunnplattform over hele bredden
    G.plats.push({ x: 0, y: 0, w: W, h: 30, type: "ground" });
    G.lastY = 0; G.nextStarY = -520;
    generate();
    updateHud();
  }

  // Platformene i hovedkjeden er alltid faste, så det alltid finnes en vei opp.
  // Sukkerspinn (forsvinner etter ett hopp) legges i tillegg, mellom dem.
  function generate() {
    while (G.lastY > G.camY - H) {
      const d = diff();
      const gap = rnd(75, 95 + 95 * d);
      G.lastY -= gap;
      const muffin = Math.random() < 0.25 + 0.35 * d;
      const w = muffin ? 78 : 118;
      const p = { x: rnd(4, W - w - 4), y: G.lastY, w, h: muffin ? 40 : 34, type: muffin ? "muffin" : "cake", vx: 0 };
      if (meters() > 60 && Math.random() < 0.08 + 0.3 * d) p.vx = rnd(50, 90 + 90 * d) * (Math.random() < 0.5 ? -1 : 1);
      G.plats.push(p);
      if (Math.random() < 0.07) G.items.push({ type: "spring", plat: p, ox: rnd(8, w - 40), y: p.y });
      else if (Math.random() < 0.28) G.items.push({ type: "candy", x: p.x + w / 2, y: p.y - 34, bob: Math.random() * 6 });
      else if (G.hearts < 3 && Math.random() < 0.015) G.items.push({ type: "heart", x: p.x + w / 2, y: p.y - 36, bob: 0 });
      if (Math.random() < 0.12 + 0.25 * d) {
        const cw = 104;
        G.plats.push({ x: rnd(4, W - cw - 4), y: G.lastY + gap * 0.5, w: cw, h: 34, type: "cotton", vx: 0 });
      }
      if (G.lastY < G.nextStarY) {
        G.items.push({ type: "star", x: rnd(50, W - 50), y: G.lastY - rnd(40, 90), bob: 0 });
        G.nextStarY = G.lastY - rnd(650, 950);
      }
    }
    // Rydd bort det som er langt under skjermen
    const cut = G.camY + H + 200;
    G.plats = G.plats.filter((p) => p.y < cut);
    G.items = G.items.filter((it) => (it.plat ? it.plat.y : it.y) < cut && !it.gone);
  }

  // ---------- Styring ----------
  const keys = { left: false, right: false };
  let touchDir = 0;
  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = true;
    if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = true;
    if ((e.key === "Escape" || e.key === "p" || e.key === "P") && G.state === "play") pause();
    else if ((e.key === "Escape" || e.key === "p" || e.key === "P") && G.state === "pause") resume();
    if (G.state === "question" && /^[1-4]$/.test(e.key)) { const b = $("answers").children[+e.key - 1]; if (b && !b.disabled) b.click(); }
    if (G.state === "question" && (e.key === "Enter" || e.key === " ") && $("qnext").style.display === "inline-block") $("qnext").click();
  });
  window.addEventListener("keyup", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = false;
    if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = false;
  });
  const pointers = new Map();
  function setTouch() {
    let d = 0;
    for (const x of pointers.values()) d = x < window.innerWidth / 2 ? -1 : 1;
    touchDir = d;
  }
  cv.addEventListener("pointerdown", (e) => { pointers.set(e.pointerId, e.clientX); setTouch(); $("touchHint").style.opacity = 0; });
  cv.addEventListener("pointermove", (e) => { if (pointers.has(e.pointerId)) { pointers.set(e.pointerId, e.clientX); setTouch(); } });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => cv.addEventListener(ev, (e) => { pointers.delete(e.pointerId); setTouch(); }));

  // ---------- Oppdatering ----------
  function update(dt) {
    G.t += dt;
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) || touchDir;
    const target = dir * SPEED;
    P.vx += (target - P.vx) * Math.min(1, dt * (dir ? 9 : 6));
    if (dir) P.face = dir;
    P.x += P.vx * dt;
    if (P.x < -24) P.x = W + 24; else if (P.x > W + 24) P.x = -24;

    if (P.rocket > 0) {
      P.rocket -= dt; P.vy = ROCKET;
      if (P.rocket <= 0) P.safe = 0.5;
      for (let i = 0; i < 2; i++) G.parts.push({ x: P.x + rnd(-8, 8), y: P.y + 40, vx: rnd(-60, 60), vy: rnd(150, 320), life: 0.6, max: 0.6, c: ["#ffd23f", "#ff8c42", "#ff5d8f"][i % 3], r: rnd(4, 9) });
    } else P.vy += GRAV * dt;
    const prevBottom = P.y + P.h / 2;
    P.y += P.vy * dt;
    P.squash = Math.max(0, P.squash - dt * 4);
    P.safe = Math.max(0, P.safe - dt);

    // Plattformer
    for (const p of G.plats) {
      if (p.vx) { p.x += p.vx * dt; if (p.x < 0 || p.x + p.w > W) { p.vx *= -1; p.x = Math.max(0, Math.min(W - p.w, p.x)); } }
      if (p.broken) { p.fall = (p.fall || 0) + dt; p.y += 300 * dt; continue; }
      if (P.vy > 0 && P.rocket <= 0) {
        const bottom = P.y + P.h / 2, top = p.y - p.h / 2 + 6;
        if (prevBottom <= top + 2 && bottom >= top && P.x > p.x - 14 && P.x < p.x + p.w + 14) {
          P.y = top - P.h / 2; P.vy = JUMP; P.squash = 1;
          if (p.type === "cotton") { p.broken = true; SFX.poof(); burst(P.x, top, ["#ffc8e4", "#bfe6ff", "#fff"], 12); }
          else SFX.jump();
        }
      }
    }
    // Gjenstander
    for (const it of G.items) {
      if (it.gone) continue;
      if (it.type === "spring") {
        it.y = it.plat.y; const sx = it.plat.x + it.ox + 16, sy = it.plat.y - it.plat.h / 2 - 18;
        if (P.vy > 0 && Math.abs(P.x - sx) < 30 && Math.abs(P.y + P.h / 2 - sy) < 18) { P.vy = SPRING; P.squash = 1.2; it.boing = 0.4; SFX.spring(); }
        it.boing = Math.max(0, (it.boing || 0) - dt);
        continue;
      }
      it.bob = (it.bob || 0) + dt * 3;
      const dx = P.x - it.x, dy = P.y - it.y;
      const r = it.type === "star" ? 50 : 36;
      if (it.type === "star" && (P.rocket > 0 || P.safe > 0)) continue; // ikke ny oppgave midt i raketten
      if (dx * dx + dy * dy < r * r) {
        it.gone = true;
        if (it.type === "candy") { G.candy++; SFX.candy(); burst(it.x, it.y, ["#ff7eb6", "#7ee0ff", "#ffe066"], 8); floatText(it.x, it.y, "+1 🍬"); }
        if (it.type === "heart") { G.hearts = Math.min(5, G.hearts + 1); SFX.candy(); floatText(it.x, it.y, "+1 ❤️"); }
        if (it.type === "star") { SFX.star(); burst(it.x, it.y, ["#ffd23f", "#fff3a0"], 16); askQuestion(); }
        updateHud();
      }
    }

    // Kamera følger bare oppover
    const want = P.y - H * 0.42;
    if (want < G.camY) G.camY += (want - G.camY) * Math.min(1, dt * 10);
    G.maxH = Math.max(G.maxH, meters());
    generate();

    // Fall
    if (P.y - P.h > G.camY + H) {
      G.hearts--; SFX.hurt(); G.shake = 0.4;
      if (G.hearts <= 0) { gameOver(); return; }
      P.y = G.camY + H - 40; P.vy = SPRING; P.safe = 1.5;
      G.parts.push({ cloud: true, x: P.x, y: P.y + 40, life: 1.2, max: 1.2 });
      toast("Redningssky! ☁️");
      updateHud();
    }

    // Partikler og tekst
    for (const q of G.parts) { q.life -= dt; if (!q.cloud) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; } }
    G.parts = G.parts.filter((q) => q.life > 0);
    for (const tx of G.texts) { tx.life -= dt; tx.y -= 40 * dt; }
    G.texts = G.texts.filter((tx) => tx.life > 0);
    G.shake = Math.max(0, G.shake - dt);
    if ((G.t * 10 | 0) % 3 === 0) $("hudHeight").textContent = meters() + " m";
  }

  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(80, 260);
      G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.8, max: 0.8, c: colors[i % colors.length], r: rnd(3, 7) });
    }
  }
  function floatText(x, y, s) { G.texts.push({ x, y, s, life: 1, max: 1 }); }

  // ---------- Tegning ----------
  function skinFilter() {
    const s = SKINS.find((k) => k.id === save.skin) || SKINS[0];
    if (s.hue === -1) return `hue-rotate(${(G.t * 120) % 360}deg) saturate(1.3)`;
    return s.hue ? `hue-rotate(${s.hue}deg)` : "none";
  }
  function lerpColor(a, b, t) {
    const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16)), pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
  }
  // Himmelen går fra kakeland via skyene til verdensrommet jo høyere du kommer.
  const SKY = [[0, "ffd6ea", "ffeef6"], [250, "c9b8ff", "ffd6ea"], [600, "6f7bd8", "c9b8ff"], [1000, "2a2366", "6f7bd8"], [1500, "0e0b2e", "2a2366"]];
  function skyAt(m) {
    for (let i = SKY.length - 1; i >= 0; i--) if (m >= SKY[i][0]) {
      const a = SKY[i], b = SKY[i + 1] || a; const t = b === a ? 0 : (m - a[0]) / (b[0] - a[0]);
      return [lerpColor(a[1], b[1], t), lerpColor(a[2], b[2], t)];
    }
    return ["#ffd6ea", "#ffeef6"];
  }

  function drawBackground() {
    const m = Math.max(0, (G.startY - G.camY - H) / 12);
    const [top, bot] = skyAt(m);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Stjernehimmel høyt oppe
    if (m > 700) {
      ctx.globalAlpha = Math.min(1, (m - 700) / 500);
      for (let i = 0; i < 60; i++) {
        const sx = (i * 97.3) % W, sy = ((i * 61.7 - G.camY * 0.05) % H + H) % H;
        ctx.fillStyle = "#fff"; ctx.fillRect(sx, sy, 2 + (i % 3 === 0), 2 + (i % 3 === 0));
      }
      ctx.globalAlpha = 1;
    }
    // Bakgrunnsbildet ligger nederst og glir bort med parallakse
    if (has("bg")) {
      const im = IMG.bg, bw = W, bh = (im.naturalHeight / im.naturalWidth) * W;
      const by = H - bh - (G.camY + H - 120) * 0.25;
      if (by < H) {
        ctx.drawImage(im, 0, by, bw, bh);
        // Myk overgang fra himmelen til bildet
        const t = Math.max(0, Math.min(1, by / H));
        const a = top.match(/\d+/g).map(Number), b = bot.match(/\d+/g).map(Number);
        const c = a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",");
        const fade = ctx.createLinearGradient(0, by, 0, by + 320);
        fade.addColorStop(0, `rgba(${c},1)`); fade.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = fade; ctx.fillRect(0, by - 1, W, 321);
      }
    }
    // Skyer i bakgrunnen
    ctx.fillStyle = m > 900 ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.55)";
    for (let i = 0; i < 6; i++) {
      const y = ((i * 211 - G.camY * 0.35) % (H + 200) + H + 200) % (H + 200) - 100;
      const x = (i * 157 + 40) % (W + 100) - 50;
      cloud(x, y, 0.7 + (i % 3) * 0.25);
    }
  }
  function cloud(x, y, s) {
    ctx.beginPath();
    ctx.arc(x, y, 26 * s, 0, 7); ctx.arc(x + 30 * s, y - 12 * s, 32 * s, 0, 7); ctx.arc(x + 64 * s, y, 26 * s, 0, 7); ctx.rect(x, y, 64 * s, 26 * s * 0.9);
    ctx.fill();
  }

  function drawImg(name, x, y, w, h, fallback) {
    if (has(name)) ctx.drawImage(IMG[name], x, y, w, h);
    else fallback();
  }
  // Tegner et bilde med riktig forhold, bredde w, nederst på y.
  function drawFit(name, cx, bottom, w, fallback) {
    if (!has(name)) return fallback();
    const im = IMG[name], h = (im.naturalHeight / im.naturalWidth) * w;
    ctx.drawImage(im, cx - w / 2, bottom - h, w, h);
  }

  // Tegner en plattform med toppen av bildet litt over flaten Jelly lander på (lift = andel av bildehøyden).
  function drawTop(name, cx, top, w, lift, fallback) {
    if (!has(name)) return fallback();
    const im = IMG[name], h = (im.naturalHeight / im.naturalWidth) * w;
    ctx.drawImage(im, cx - w / 2, top - h * lift, w, h);
  }

  function drawPlatform(p) {
    const sy = p.y - G.camY;
    if (sy < -80 || sy > H + 80) return;
    ctx.save();
    if (p.broken) { ctx.globalAlpha = Math.max(0, 1 - p.fall * 2.5); }
    const cx = p.x + p.w / 2, top = sy - p.h / 2;
    if (p.type === "ground") {
      ctx.fillStyle = "#f7b3cf"; ctx.fillRect(0, top, W, 400);
      ctx.fillStyle = "#fff"; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.arc(x + 20, top + 4, 22, 0, Math.PI); ctx.fill(); }
      ctx.fillRect(0, top - 6, W, 10);
    } else if (p.type === "cake") {
      drawTop("cake", cx, top, p.w + 20, 0.2, () => {
        ctx.fillStyle = "#f6c28b"; round(p.x, top + 8, p.w, p.h - 6, 10); ctx.fill();
        ctx.fillStyle = "#ff8fb8"; round(p.x, top + 18, p.w, 6, 3); ctx.fill();
        ctx.fillStyle = "#fff"; round(p.x - 3, top, p.w + 6, 12, 8); ctx.fill();
      });
    } else if (p.type === "muffin") {
      drawTop("muffin", cx, top, p.w + 10, 0.16, () => {
        ctx.fillStyle = "#c98a5a"; round(p.x + 8, top + 16, p.w - 16, p.h - 10, 6); ctx.fill();
        ctx.fillStyle = "#7a5af5"; round(p.x, top, p.w, 22, 11); ctx.fill();
      });
    } else if (p.type === "cotton") {
      ctx.globalAlpha *= 0.95;
      drawTop("cotton", cx, top, p.w + 22, 0.25, () => { ctx.fillStyle = "#ffc8e4"; cloud(p.x + 10, top + 16, 1.1); });
    }
    ctx.restore();
  }
  function round(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  function drawItem(it) {
    if (it.gone) return;
    if (it.type === "spring") {
      const p = it.plat, sx = p.x + it.ox + 16, sy = p.y - G.camY - p.h / 2 + 4;
      const k = 1 + Math.sin((it.boing || 0) * 30) * (it.boing || 0) * 0.6;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(1 / k, k);
      drawFit("spring", 0, 0, 44, () => { ctx.fillStyle = "#4fd1b5"; ctx.beginPath(); ctx.ellipse(0, -18, 20, 12, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(-3, -10, 6, 10); });
      ctx.restore();
      return;
    }
    const sy = it.y - G.camY + Math.sin(it.bob) * 5;
    if (sy < -60 || sy > H + 60) return;
    if (it.type === "star") {
      ctx.save(); ctx.translate(it.x, sy); ctx.rotate(Math.sin(it.bob * 0.7) * 0.15);
      const pulse = 1 + Math.sin(it.bob * 2) * 0.06;
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 25;
      drawImg("star", -36, -36, 72, 72, () => starShape(0, 0, 32, "#ffd23f"));
      ctx.restore();
    } else if (it.type === "candy") drawImg("candy", it.x - 20, sy - 14, 40, 29, () => { ctx.fillStyle = "#ff7eb6"; ctx.beginPath(); ctx.arc(it.x, sy, 12, 0, 7); ctx.fill(); });
    else if (it.type === "heart") drawImg("heart", it.x - 19, sy - 16, 38, 33, () => { ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.fillText("❤️", it.x, sy + 10); });
  }
  function starShape(x, y, r, c) {
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.fill();
  }

  function drawPlayer() {
    const sx = P.x, sy = P.y - G.camY;
    if (P.safe > 0.5 && (G.t * 12 | 0) % 2) ctx.globalAlpha = 0.5;
    ctx.save(); ctx.translate(sx, sy + P.h / 2);
    // Strekk når den går opp, klem når den lander
    const stretch = P.vy < 0 ? Math.min(0.12, -P.vy / 8000) : 0;
    const sq = P.squash * 0.22;
    ctx.scale((1 + sq - stretch) * P.face, 1 - sq + stretch);
    if (P.rocket > 0) drawFit("rocket", 0, 52, 46, () => { ctx.fillStyle = "#ff8c42"; ctx.fillRect(-10, 0, 20, 40); });
    ctx.filter = skinFilter();
    const happy = (P.rocket > 0 || P.vy < -1100) && has("hero_happy");
    drawFit(happy ? "hero_happy" : "hero", 0, 4, happy ? 86 : 76, () => {
      ctx.fillStyle = "#ff6fa8"; ctx.beginPath(); ctx.ellipse(0, -28, 28, 26, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-9, -32, 6, 0, 7); ctx.arc(9, -32, 6, 0, 7); ctx.fill();
      ctx.fillStyle = "#4a2c3a"; ctx.beginPath(); ctx.arc(-8, -32, 3, 0, 7); ctx.arc(10, -32, 3, 0, 7); ctx.fill();
    });
    ctx.filter = "none";
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    if (G.shake > 0) ctx.translate(rnd(-6, 6) * G.shake, rnd(-6, 6) * G.shake);
    drawBackground();
    for (const p of G.plats) drawPlatform(p);
    for (const it of G.items) drawItem(it);
    for (const q of G.parts) {
      const sy = q.y - G.camY;
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      if (q.cloud) { ctx.fillStyle = "#fff"; cloud(q.x - 50, sy, 1.2); }
      else { ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, sy, q.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (G.state !== "menu") drawPlayer();
    ctx.font = "bold 24px 'Comic Sans MS', sans-serif"; ctx.textAlign = "center";
    for (const tx of G.texts) { ctx.globalAlpha = tx.life / tx.max; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#d94683"; ctx.lineWidth = 5; ctx.strokeText(tx.s, tx.x, tx.y - G.camY); ctx.fillText(tx.s, tx.x, tx.y - G.camY); }
    ctx.globalAlpha = 1;
  }

  // ---------- Hovedløkke ----------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (G.state === "play") update(dt);
    else if (G.state === "menu") { G.t += dt; G.camY -= 30 * dt; generate(); }
    draw();
    requestAnimationFrame(loop);
  }

  // ---------- HUD og skjermer ----------
  function updateHud() {
    $("hudStars").textContent = G.stars;
    $("hudCandy").textContent = G.candy;
    $("hudHearts").textContent = "❤️".repeat(Math.max(0, G.hearts)) || "—";
    $("hudHeight").textContent = meters() + " m";
  }
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("on", s.id === id));
    $("hud").classList.toggle("on", ["play", "question", "pause"].includes(G.state));
  }
  let toastTimer = 0;
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 1600); }

  function startGame() {
    newGame(); G.state = "play"; show(null); last = performance.now();
    $("touchHint").style.opacity = 1; setTimeout(() => ($("touchHint").style.opacity = 0), 3500);
  }
  function pause() { G.state = "pause"; show("sPause"); syncPauseButtons(); }
  function resume() { G.state = "play"; show(null); last = performance.now(); }
  function gameOver() {
    G.state = "over";
    save.candy += G.candy;
    const key = "t" + save.grade, prev = save.best[key] || 0, h = G.maxH;
    if (h > prev) save.best[key] = h;
    persist();
    $("overHeight").textContent = h;
    $("overRecord").innerHTML = h > prev && prev > 0 ? "🏆 <b>Ny rekord!</b>" : prev ? `Rekorden din: <b>${Math.max(prev, h)}</b> m` : "";
    $("overRight").textContent = G.right; $("overTotal").textContent = G.total;
    $("overCandy").textContent = G.candy;
    $("overTitle").textContent = G.total && G.right === G.total ? "Alle riktige! 🌟" : h > 300 ? "Kjempehopp!" : "Bra hoppet!";
    show("sOver");
  }

  // ---------- Matteoppgaven ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rich = (s) => esc(s).replace(/\{f:([^/}]+)\/([^}]+)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  let curQ = null;

  function chosenTopics() { return save.topics["t" + save.grade] || []; }
  function autoRead() { return save.read === null ? save.grade <= 2 : save.read; }

  function askQuestion() {
    G.state = "question";
    keys.left = keys.right = false; pointers.clear(); touchDir = 0;
    curQ = Matte.next(save.grade, chosenTopics());
    $("qtopic").textContent = `${curQ.topicName} · nivå ${"★".repeat(curQ.level)}`;
    const qt = $("qtext"); qt.innerHTML = rich(curQ.q); qt.classList.toggle("long", curQ.q.length > 60);
    const vis = $("qvis");
    vis.style.display = curQ.vis ? "block" : "none";
    if (curQ.vis) drawVis(vis, curQ.vis);
    const box = $("answers"); box.innerHTML = "";
    box.classList.toggle("text", curQ.choices.some((c) => c.length > 8));
    curQ.choices.forEach((c) => {
      const b = document.createElement("button"); b.innerHTML = rich(c);
      b.onclick = () => answer(b, c);
      box.appendChild(b);
    });
    $("qfeed").className = ""; $("qfeed").innerHTML = ""; $("qnext").style.display = "none";
    show("sQuestion");
    if (autoRead()) speak(curQ.q);
  }

  function answer(btn, c) {
    const ok = c === curQ.a;
    G.total++;
    Matte.record(curQ.topic, ok);
    [...$("answers").children].forEach((b) => {
      b.disabled = true;
      if (b.innerHTML === rich(curQ.a)) b.classList.add("right");
    });
    const fb = $("qfeed");
    if (ok) {
      G.right++; G.stars++; G.streak++;
      SFX.right();
      let extra = "";
      if (G.streak % 3 === 0) { G.hearts = Math.min(5, G.hearts + 1); extra = " 3 riktige på rad: ekstra hjerte! ❤️"; }
      fb.className = "ok"; fb.innerHTML = `<b>${pick(["Riktig! 🎉", "Supert! ⭐", "Helt rett! 🚀", "Du er god! 🍰"])}</b>Du får en sukkerrakett!${extra}`;
    } else {
      btn.classList.add("wrong"); G.streak = 0;
      SFX.wrong();
      fb.className = "no"; fb.innerHTML = `<b>Nesten! Svaret er ${rich(curQ.a)}</b>${rich(curQ.ex)}`;
      if (autoRead()) speak("Svaret er " + curQ.a + ". " + curQ.ex);
    }
    curQ.ok = ok;
    $("qnext").style.display = "inline-block";
    updateHud();
  }

  $("qnext").onclick = () => {
    if (!curQ || G.state !== "question") return;
    window.speechSynthesis && speechSynthesis.cancel();
    G.state = "play"; show(null); last = performance.now();
    if (curQ.ok) { P.rocket = 1.1; toast("Sukkerrakett! 🚀"); burst(P.x, P.y - G.camY + G.camY, ["#ffd23f", "#ff7eb6", "#7ee0ff"], 24); }
    else { P.vy = SPRING * 0.8; P.safe = 1; }
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // Opplesning på norsk
  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(Matte.speakText(text));
    const v = speechSynthesis.getVoices().find((v) => /^(nb|no|nn)/i.test(v.lang));
    if (v) u.voice = v;
    u.lang = v ? v.lang : "nb-NO"; u.rate = 0.9;
    speechSynthesis.speak(u);
  }
  $("speak").onclick = () => speak(curQ ? curQ.q : "");

  // Bilder som hjelper: telling, grupper, brøk, klokke, tallinje, figurer
  function drawVis(c, v) {
    const x = c.getContext("2d"), w = c.width, h = c.height;
    x.clearRect(0, 0, w, h);
    x.lineWidth = 3; x.strokeStyle = "#4a2c3a"; x.textAlign = "center"; x.textBaseline = "middle";
    const candy = (cx, cy, r, col) => {
      if (has("candy") && !col) { x.drawImage(IMG.candy, cx - r, cy - r, r * 2, r * 2); return; }
      x.fillStyle = col || "#ff7eb6"; x.beginPath(); x.arc(cx, cy, r * 0.8, 0, 7); x.fill(); x.stroke();
    };
    const row = (n, y0, col, cross = 0) => {
      const per = Math.min(n, 10), size = Math.min(34, (w - 20) / per);
      for (let i = 0; i < n; i++) {
        const cx = w / 2 + ((i % per) - (per - 1) / 2) * size, cy = y0 + Math.floor(i / per) * size;
        candy(cx, cy, size * 0.45, col);
        if (i >= n - cross) { x.strokeStyle = "#e03b3b"; x.beginPath(); x.moveTo(cx - 12, cy - 12); x.lineTo(cx + 12, cy + 12); x.moveTo(cx + 12, cy - 12); x.lineTo(cx - 12, cy + 12); x.stroke(); x.strokeStyle = "#4a2c3a"; }
      }
    };
    if (v.t === "count") row(v.n, v.n > 10 ? 50 : 75);
    else if (v.t === "two") { row(v.a, 40, "#ff7eb6"); row(v.b, 110, "#6cc6ff"); }
    else if (v.t === "take") row(v.a, 75, null, v.b);
    else if (v.t === "ten") {
      for (let i = 0; i < 10; i++) { const cx = 40 + i * 33; x.strokeRect(cx - 15, 60, 30, 30); if (i < v.a) { x.fillStyle = "#ff7eb6"; x.beginPath(); x.arc(cx, 75, 11, 0, 7); x.fill(); } }
      x.fillStyle = "#4a2c3a"; x.font = "bold 18px sans-serif"; x.fillText("Hvor mange tomme ruter?", w / 2, 125);
    } else if (v.t === "groups") {
      const gw = Math.min(70, (w - 10) / v.g);
      for (let g = 0; g < v.g; g++) {
        const gx = w / 2 + (g - (v.g - 1) / 2) * gw;
        x.fillStyle = "#ffe6f0"; x.beginPath(); x.ellipse(gx, 75, gw * 0.45, 66, 0, 0, 7); x.fill(); x.stroke();
        for (let i = 0; i < v.e; i++) { const col = i % 2, r2 = Math.floor(i / 2); candy(gx + (col - 0.5) * gw * 0.38, 25 + r2 * 22, Math.min(10, gw * 0.16), "#ff7eb6"); }
      }
    } else if (v.t === "frac") {
      const cx = w / 2, cy = h / 2, r = 62;
      for (let i = 0; i < v.b; i++) {
        const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / v.b, a1 = a0 + (2 * Math.PI) / v.b;
        x.fillStyle = i < v.a ? "#ff6fa8" : "#fff"; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a0, a1); x.closePath(); x.fill(); x.stroke();
      }
    } else if (v.t === "clock") {
      const cx = w / 2, cy = h / 2, r = 68;
      x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.lineWidth = 5; x.stroke(); x.lineWidth = 3;
      x.fillStyle = "#4a2c3a"; x.font = "bold 15px sans-serif";
      for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6 - Math.PI / 2; x.fillText(i, cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); }
      const hand = (ang, len, wd, col) => { x.strokeStyle = col; x.lineWidth = wd; x.lineCap = "round"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); x.stroke(); };
      hand(((v.h % 12) + v.m / 60) * (Math.PI / 6) - Math.PI / 2, r * 0.5, 7, "#4a2c3a");
      hand((v.m / 60) * 2 * Math.PI - Math.PI / 2, r * 0.8, 4, "#ff6fa8");
      x.fillStyle = "#4a2c3a"; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
    } else if (v.t === "line") {
      const lo = Math.min(-10, v.from, v.to) , hi = Math.max(10, v.from, v.to);
      const X = (n) => 20 + ((n - lo) / (hi - lo)) * (w - 40);
      x.beginPath(); x.moveTo(10, 90); x.lineTo(w - 10, 90); x.stroke();
      x.font = "13px sans-serif"; x.fillStyle = "#4a2c3a";
      for (let n = lo; n <= hi; n++) { x.beginPath(); x.moveTo(X(n), 84); x.lineTo(X(n), 96); x.stroke(); if (n % 5 === 0) x.fillText(Matte.fmt(n), X(n), 112); }
      x.fillStyle = "#6cc6ff"; x.beginPath(); x.arc(X(v.from), 90, 9, 0, 7); x.fill(); x.stroke();
      x.font = "bold 16px sans-serif"; x.fillText("start", X(v.from), 66);
    } else if (v.t === "rect") {
      const s = Math.min(26, 130 / v.h, 320 / v.w), rw = v.w * s, rh = v.h * s, x0 = (w - rw) / 2, y0 = (h - rh) / 2;
      x.fillStyle = "#ffe6f0"; x.fillRect(x0, y0, rw, rh);
      x.strokeStyle = "rgba(74,44,58,.25)"; x.lineWidth = 1;
      for (let i = 1; i < v.w; i++) { x.beginPath(); x.moveTo(x0 + i * s, y0); x.lineTo(x0 + i * s, y0 + rh); x.stroke(); }
      for (let i = 1; i < v.h; i++) { x.beginPath(); x.moveTo(x0, y0 + i * s); x.lineTo(x0 + rw, y0 + i * s); x.stroke(); }
      x.strokeStyle = "#4a2c3a"; x.lineWidth = 3; x.strokeRect(x0, y0, rw, rh);
      x.fillStyle = "#4a2c3a"; x.font = "bold 16px sans-serif";
      x.fillText(v.w + " cm", w / 2, y0 + rh + 12); x.fillText(v.h + " cm", x0 - 26, h / 2);
    } else if (v.t === "tri") {
      const s = Math.min(12, 120 / v.h, 300 / v.g), gw = v.g * s, hh = v.h * s, x0 = (w - gw) / 2, yb = h - 20;
      x.fillStyle = "#ffe6f0"; x.beginPath(); x.moveTo(x0, yb); x.lineTo(x0 + gw, yb); x.lineTo(x0 + gw * 0.3, yb - hh); x.closePath(); x.fill(); x.stroke();
      x.setLineDash([5, 4]); x.beginPath(); x.moveTo(x0 + gw * 0.3, yb); x.lineTo(x0 + gw * 0.3, yb - hh); x.stroke(); x.setLineDash([]);
      x.fillStyle = "#4a2c3a"; x.font = "bold 15px sans-serif";
      x.fillText(v.g + " cm", w / 2, yb + 11); x.fillText(v.h + " cm", x0 + gw * 0.3 - 26, yb - hh / 2);
    }
  }

  // ---------- Meny ----------
  function buildGrades() {
    const g = $("grades"); g.innerHTML = "";
    for (let i = 1; i <= 7; i++) {
      const b = document.createElement("button"); b.textContent = i;
      b.className = i === save.grade ? "sel" : "";
      b.onclick = () => { save.grade = i; persist(); buildGrades(); };
      g.appendChild(b);
    }
    const best = save.best["t" + save.grade];
    const n = chosenTopics().length;
    $("bestLine").textContent = `${save.grade}. trinn · ${n ? n + " valgte temaer" : "alle temaer"}${best ? ` · rekord ${best} m` : ""}`;
  }
  function buildTopics() {
    $("topicsTitle").textContent = `Temaer for ${save.grade}. trinn`;
    const list = $("topicList"); list.innerHTML = "";
    const chosen = chosenTopics();
    Matte.topicsFor(save.grade).forEach((t) => {
      const l = document.createElement("label"); l.className = "topic";
      const s = Matte.progress[t.id];
      l.innerHTML = `<input type="checkbox" ${chosen.includes(t.id) ? "checked" : ""}> ${esc(t.name)} <span class="meta">${s ? "★".repeat(s.lv) : ""}</span>`;
      l.querySelector("input").onchange = (e) => {
        const arr = new Set(chosenTopics());
        e.target.checked ? arr.add(t.id) : arr.delete(t.id);
        save.topics["t" + save.grade] = [...arr]; persist();
      };
      list.appendChild(l);
    });
  }
  function buildShop() {
    $("shopCandy").textContent = save.candy;
    const list = $("shopList"); list.innerHTML = "";
    SKINS.forEach((s) => {
      const owned = save.owned.includes(s.id);
      const d = document.createElement("div"); d.className = "skin" + (save.skin === s.id ? " sel" : "");
      const filt = s.hue === -1 ? "hue-rotate(160deg) saturate(1.6)" : s.hue ? `hue-rotate(${s.hue}deg)` : "none";
      d.innerHTML = `<img src="assets/hero.png" style="filter:${filt}" alt="">${esc(s.name)}<div class="price">${owned ? (save.skin === s.id ? "Valgt" : "Velg") : "🍬 " + s.price}</div>`;
      d.onclick = () => {
        if (owned) { save.skin = s.id; }
        else if (save.candy >= s.price) { save.candy -= s.price; save.owned.push(s.id); save.skin = s.id; SFX.right(); }
        else { SFX.wrong(); d.querySelector(".price").textContent = `Mangler ${s.price - save.candy} 🍬`; return; }
        persist(); buildShop();
      };
      list.appendChild(d);
    });
  }
  function buildStats() {
    const list = $("statList"); list.innerHTML = "";
    let any = false;
    for (let g = 1; g <= 7; g++) {
      const rows = Matte.topicsFor(g).filter((t) => Matte.progress[t.id] && Matte.progress[t.id].t > 0);
      if (!rows.length) continue;
      any = true;
      const hd = document.createElement("div"); hd.style.cssText = "font-weight:800;margin:10px 0 6px"; hd.textContent = `${g}. trinn`; list.appendChild(hd);
      rows.forEach((t) => {
        const s = Matte.progress[t.id]; const pct = Math.round((100 * s.c) / s.t);
        const d = document.createElement("div"); d.className = "topic";
        d.innerHTML = `${esc(t.name)}<span class="meta">${"★".repeat(s.lv)} · ${s.c}/${s.t} riktige (${pct} %)</span>`;
        list.appendChild(d);
      });
    }
    if (!any) list.innerHTML = '<div class="topic">Ingen oppgaver løst ennå. Fang en stjerne i spillet! ⭐</div>';
  }
  function syncPauseButtons() {
    $("soundBtn").textContent = save.sound ? "🔊 Lyd: på" : "🔇 Lyd: av";
    $("readBtn").textContent = "🗣️ Les opp oppgaver: " + (autoRead() ? "på" : "av");
  }

  $("playBtn").onclick = startGame;
  $("againBtn").onclick = startGame;
  $("menuBtn").onclick = () => { G.state = "menu"; buildGrades(); show("sStart"); };
  $("quitBtn").onclick = () => { gameOver(); };
  $("resumeBtn").onclick = resume;
  $("pauseBtn").onclick = () => G.state === "play" && pause();
  $("soundBtn").onclick = () => { save.sound = !save.sound; persist(); syncPauseButtons(); };
  $("readBtn").onclick = () => { save.read = !autoRead(); persist(); syncPauseButtons(); };
  $("topicsBtn").onclick = () => { buildTopics(); show("sTopics"); };
  $("topicsBack").onclick = () => { buildGrades(); show("sStart"); };
  $("topicsNone").onclick = () => { save.topics["t" + save.grade] = []; persist(); buildTopics(); };
  $("shopBtn").onclick = () => { buildShop(); show("sShop"); };
  $("shopBack").onclick = () => show("sStart");
  $("statsBtn").onclick = () => { buildStats(); show("sStats"); };
  $("statsBack").onclick = () => show("sStart");
  $("statsReset").onclick = () => { if (confirm("Vil du slette all fremgang i matteoppgavene på denne maskinen?")) { Matte.reset(); buildStats(); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden && G.state === "play") pause(); });

  // Startskjermen viser plattformer som glir forbi i bakgrunnen
  newGame(); G.state = "menu";
  buildGrades();
  $("heroBig").style.filter = "";
  requestAnimationFrame(loop);

  // For testing i nettleserkonsollen
  window.JellyHopp = { G, P, askQuestion };
})();
