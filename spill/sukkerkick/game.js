/* Sukkerkick: hoppespill der stjernene gir matteoppgaver. Ren JavaScript og canvas, ingen avhengigheter. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  // Hjelpere for tekst i HTML (må stå øverst, de brukes tidlig)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rich = (s) => esc(s).replace(/\{f:([^/}]+)\/([^}]+)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  const wrap = $("wrap"), cv = $("game"), ctx = cv.getContext("2d");
  const W = 480;
  let H = 800, scale = 1, dpr = 1;

  // ---------- Ikoner (enkle SVG-er i stedet for emojier) ----------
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
  const SKEY = "squishyjump.spiller.v1";
  const FREE = ["jordbaer", "blabaer", "eple"];
  const save = Object.assign({ grade: 3, candy: 0, owned: [], skin: "jordbaer", best: {}, topics: {}, music: true, sfx: true, read: null, calm: false, voice: "" }, (() => {
    try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch { return {}; }
  })());
  FREE.forEach((id) => save.owned.includes(id) || save.owned.push(id));
  // Jente og gutt er tatt ut av butikken: den som hadde kjøpt dem, får godteriene tilbake.
  ["jente", "gutt"].forEach((id) => {
    if (!save.owned.includes(id)) return;
    save.owned = save.owned.filter((o) => o !== id); save.candy += 450;
    if (save.skin === id) save.skin = "jordbaer";
  });
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch { /* privat modus */ } };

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
  const skin = () => SKINS.find((k) => k.id === save.skin) || SKINS[0];
  const skinCss = (s) => [s.hue ? `hue-rotate(${s.hue}deg)` : "", s.f || ""].join(" ").trim() || "none";
  const skinSrc = (s, happy) => (s.img ? `assets/${s.img}.png` : s.draw ? Figurer.thumb(s.draw) : happy ? "assets/hero_happy.png" : "assets/hero.png");
  // Fargevarianten av Squishy farges én gang, piksel for piksel, og huskes. Safari (iPad) kan ikke
  // ctx.filter på canvas, så der hoppet alltid den rosa Squishyen selv om du hadde valgt en annen.
  const tintCache = new Map();
  function tinted(name, s) {
    const css = skinCss(s), key = name + "|" + css;
    if (css === "none") return IMG[name];
    if (tintCache.has(key)) return tintCache.get(key);
    const im = IMG[name], c = document.createElement("canvas");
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
    tintCache.set(key, c);
    return c;
  }

  // ---------- Bilder ----------
  let dirty = true; // spillflaten må tegnes på nytt selv om spillet står stille (nytt bilde lastet, ny størrelse)
  const IMG = {};
  const NAMES = ["hero", "hero_happy", "hero_rainbow", "cake", "muffin", "donut", "macaron", "chocolate", "cotton", "spring",
    "star", "candy", "gummy", "heart", "rocket", "bg", "bg_sky", "bg_sunset", "bg_space",
    "fig_strekmann", "fig_kanin", "fig_katt", "fig_hund", "fig_hest", "fig_enhjorning",
    "fig_robot", "fig_dino", "fig_drage", "fig_mainecoon", "fig_husky"];
  NAMES.forEach((n) => {
    const im = new Image();
    im.onload = () => { im.ok = true; if (n === "bg") makeFadedCake(); dirty = true; };
    im.src = `assets/${n}.${n.startsWith("bg") ? "jpg" : "png"}`;
    IMG[n] = im;
  });
  const has = (n) => IMG[n] && IMG[n].ok && IMG[n].naturalWidth > 0;

  // Kakeland-bildet får en myk, gjennomsiktig overkant, så himmelen over glir inn.
  let fadedCake = null;
  function makeFadedCake() {
    const im = IMG.bg, c = document.createElement("canvas");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(im, 0, 0);
    x.globalCompositeOperation = "destination-in";
    const g = x.createLinearGradient(0, 0, 0, c.height * 0.45);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    fadedCake = c;
  }

  // ---------- Verdener ----------
  // Plattformtyper: bredde for treff, tegnebredde og hvor mye av bildet som stikker opp over flaten.
  const PT = {
    cake: { w: 118, dw: 138, lift: 0.2 },
    muffin: { w: 78, dw: 88, lift: 0.16 },
    donut: { w: 92, dw: 100, lift: 0.14 },
    macaron: { w: 96, dw: 104, lift: 0.12 },
    chocolate: { w: 120, dw: 136, lift: 0.18 },
    cotton: { w: 104, dw: 126, lift: 0.25 },
  };
  // Verdenene ligger i verdener.js. Når du når toppen av universet, starter runde 2 i nye farger.
  // Verdensnummeret telles videre i hver runde: 0–35 er runde 1, 36–71 runde 2 osv.
  Verdener.init(IMG);
  const ZONES = Verdener.list, NZ = ZONES.length, TOP = Verdener.TOP;
  const zoneAt = (m) => {
    const lap = Math.floor(m / TOP), r = m - lap * TOP;
    let i = 0; ZONES.forEach((z, k) => { if (r >= z.from) i = k; });
    return lap * NZ + i;
  };
  const zoneOf = (zi) => ZONES[zi % NZ];
  const lapOf = (zi) => Math.floor(zi / NZ);
  const zoneFrom = (zi) => lapOf(zi) * TOP + zoneOf(zi).from;
  const zoneName = (zi) => zoneOf(zi).name + (lapOf(zi) ? ` (runde ${lapOf(zi) + 1})` : "");
  // Bakgrunnsbildet i verdenens farger lages én gang og huskes (bare de siste par verdenene).
  const baseCache = new Map();
  function baseFor(zi) {
    const z = zoneOf(zi), lap = lapOf(zi), src = IMG[z.img];
    if (!has(z.img)) return null;
    if (z.hue == null && !lap) return src;
    const key = zi % NZ + ":" + lap;
    if (!baseCache.has(key)) {
      baseCache.set(key, Verdener.paint(src, z, lap));
      if (baseCache.size > 4) baseCache.delete(baseCache.keys().next().value);
    }
    return baseCache.get(key);
  }

  // ---------- Lyd (lyd.js) ----------
  const SFX = new Proxy({}, { get: (_, name) => (...a) => Lyd.sfx(name, ...a) });
  function soundSettings() { Lyd.set({ music: save.music, sfx: save.sfx, calm: save.calm, musicVol: save.musicVol ?? 33, sfxVol: save.sfxVol ?? 33 }); }
  // Nettleseren tillater lyd først etter at brukeren har trykket eller tastet.
  // Innstillingene settes før init, slik at musikken starter på riktig volum med en gang.
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => { soundSettings(); Lyd.init(); }, { capture: true }));

  // ---------- Skjermstørrelse ----------
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    // Skjult fane/vindu kan melde 0×0. Da blir høyden NaN og bakgrunnstegningen krasjer – behold forrige størrelse.
    if (!(vw > 0 && vh > 0)) return;
    // På liggende skjerm (PC) holder vi litt luft over og under spillet.
    const pad = vw > vh ? Math.round(vh * 0.05) : 0;
    const ah = vh - 2 * pad;
    H = Math.round(Math.min(1040, Math.max(640, (W * ah) / vw)));
    scale = Math.min(vw / W, ah / H);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    wrap.style.width = W + "px"; wrap.style.height = H + "px";
    wrap.style.left = (vw - W * scale) / 2 + "px"; wrap.style.top = (vh - H * scale) / 2 + "px";
    wrap.style.transform = `scale(${scale})`;
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    dirty = true;
    if (typeof fitScreen === "function") fitScreen();
  }
  window.addEventListener("resize", resize);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 200));
  resize();

  // ---------- Spilltilstand ----------
  const G = {
    state: "menu", // menu | play | question | pause | over
    t: 0, camY: 0, startY: 0, maxH: 0, stars: 0, candy: 0, hearts: 3, right: 0, total: 0, streak: 0, zone: 0,
    plats: [], items: [], parts: [], texts: [], lastY: 0, nextStarY: 0, shake: 0,
  };
  const P = { x: 0, y: 0, vx: 0, vy: 0, w: 46, h: 46, face: 1, squash: 0, rocket: 0, rocketV: 0, safe: 0 };
  // Sukkerraketten (riktig svar) løfter ca. 600 px = 50 m: 420·1,28 under brenningen + 420²/(2·1500) etterpå.
  // Den går rolig, så barnet rekker å se at figuren flyr (ca. 1,6 s til toppen). Vanlig hopp er ca. 230 px = 19 m.
  // ROCKET brukes av den raskere raketten når man når toppen av universet.
  const GRAV = 1500, JUMP = -830, SPRING = -1350, ROCKET = -850, SPEED = 410;
  const ANSWER_ROCKET = -420, ANSWER_ROCKET_TIME = 1.28;
  const CANDY_RIGHT = 10, CANDY_TRY = 2; // godterier for riktig svar og for å prøve
  const EDGE = 30; // hvor nær skjermkanten midten av figuren kan komme

  // Hvor langt sidelengs figuren rekker i et hopp som skal lande dy px høyere opp.
  // Hoppet er en kastebane: y(t) = JUMP·t + ½·GRAV·t². Vi lander på vei ned, altså den største løsningen av
  // ½·GRAV·t² + JUMP·t + dy = 0  →  t = (v + √(v² − 2·GRAV·dy)) / GRAV, der v = −JUMP. Sidelengs rekkevidde = SPEED·t.
  // Toppen av hoppet er v²/(2·GRAV) ≈ 230 px; høyere enn det rekker man ikke.
  function jumpReach(dy) {
    const v = -JUMP, disc = v * v - 2 * GRAV * dy;
    return disc <= 0 ? 0 : (SPEED * (v + Math.sqrt(disc))) / GRAV;
  }
  // Vi bruker bare en del av den teoretiske rekkevidden, så hoppene er lette å treffe for små barn.
  const REACH_SHARE = 0.55, CALM_REACH_SHARE = 0.45;

  const meters = () => Math.max(0, Math.floor((G.startY - P.y) / 12));
  const metersAt = (y) => Math.max(0, (G.startY - y) / 12);
  // Vanskeligheten øker opp til ca. 3200 m (samme verden som før verdenene ble dobbelt så lange). Starter du høyere opp, får du en rolig oppvarming først.
  const diff = () => { const m = meters(); return Math.min(1, m / 3200) * Math.min(1, 0.55 + (m - G.startM) / 300); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // start = verdenen du starter i (et sjekkpunkt du har nådd før).
  function newGame(start = 0) {
    G.t = 0; G.stars = 0; G.candy = 0; G.banked = 0; G.hearts = 3; G.right = 0; G.total = 0; G.streak = 0; G.zone = start;
    G.plats = []; G.items = []; G.parts = []; G.texts = [];
    G.startM = zoneFrom(start); G.startY = G.startM * 12; G.camY = -H + 120; G.maxH = G.startM; G.top = false;
    P.x = W / 2; P.y = -40; P.vx = 0; P.vy = JUMP; P.rocket = 0; P.safe = 0; P.squash = 0;
    G.plats.push({ x: 0, y: 0, w: W, h: 30, type: "ground" });
    G.lastY = 0; G.prevPlat = { x: 0, w: W }; G.nextStarY = -520; G.need = 0; G.got = 0;
    generate();
    updateHud();
  }

  // Avstand mellom stjernene (px, 12 px = 1 m). Omtrent 5–7 sekunder hopping mellom hver oppgave.
  const STAR_GAP = [900, 1200];
  // Etter en oppgave må eleven hoppe et stykke selv før neste stjerne dukker opp, uansett om svaret var riktig
  // eller feil. Høyden fra raketten og det lille hoppet etter feil svar teller ikke, bare egen hopping.
  // Når målet er nådd (100 %), kommer stjernen rett over skjermkanten.
  const PLAY_RIGHT = 1100, PLAY_WRONG = 700;
  function startPlayTime(need) {
    G.items.forEach((it) => { if (it.type === "star" && !it.gone && it.y < P.y) it.gone = true; });
    G.need = need; G.got = 0; G.bestY = P.y; G.nextStarY = -Infinity;
  }
  function trackPlayTime() {
    if (!G.need) return;
    if (P.y < G.bestY) {
      if (P.rocket <= 0 && P.safe <= 0) G.got += G.bestY - P.y;
      G.bestY = P.y;
    }
    if (G.got < G.need) return;
    G.need = 0;
    const y = G.camY - 60;
    G.items.push({ type: "star", x: rnd(50, W - 50), y, bob: 0 });
    // Reserve i tilfelle stjernen blir tatt under en redningssky: da kommer en ny etter vanlig avstand.
    G.nextStarY = y - rnd(STAR_GAP[0], STAR_GAP[1]);
  }

  // Velger x for neste plattform i hovedkjeden. Avstanden sidelengs mellom kantene på forrige og neste plattform
  // holdes innenfor rekkevidden for hoppet (nå som figuren ikke kan gå ut på den ene siden og inn på den andre).
  // Vi prøver å flytte den litt sidelengs, så hoppene ikke bare går rett opp.
  function placeX(prev, w, dy) {
    const lo = 4, hi = W - w - 4;
    const reach = jumpReach(dy + 10) * (save.calm ? CALM_REACH_SHARE : REACH_SHARE);
    // Kant-til-kant ≤ reach: ny høyrekant ≥ prev.x − reach, ny venstrekant ≤ prev.x + prev.w + reach.
    const a = Math.max(lo, prev.x - reach - w), b = Math.min(hi, prev.x + prev.w + reach);
    if (a >= b) return Math.max(lo, Math.min(hi, prev.x + (prev.w - w) / 2));
    const pc = prev.x + prev.w / 2, minShift = Math.min(60, (b - a) / 3);
    let x = rnd(a, b);
    for (let i = 0; i < 4 && Math.abs(x + w / 2 - pc) < minShift; i++) x = rnd(a, b);
    return x;
  }

  // Plattformene i hovedkjeden er alltid faste, så det alltid finnes en vei opp.
  // Sukkerspinn (forsvinner etter ett hopp) legges i tillegg, mellom dem.
  function generate() {
    while (G.lastY > G.camY - H) {
      const d = diff();
      const gap = rnd(75, 95 + 95 * d);
      G.lastY -= gap;
      const zone = zoneOf(zoneAt(metersAt(G.lastY)));
      const type = pick(zone.plats), t = PT[type];
      const p = { x: placeX(G.prevPlat, t.w, gap), y: G.lastY, w: t.w, h: 34, type, vx: 0 };
      G.prevPlat = { x: p.x, w: p.w };
      const moveChance = save.calm ? 0.04 + 0.12 * d : 0.08 + 0.3 * d;
      if (metersAt(G.lastY) > G.startM + 60 && Math.random() < moveChance) p.vx = rnd(50, (save.calm ? 70 : 90) + 90 * d) * (Math.random() < 0.5 ? -1 : 1);
      G.plats.push(p);
      if (Math.random() < 0.07) G.items.push({ type: "spring", plat: p, ox: rnd(8, t.w - 40), y: p.y });
      else if (Math.random() < 0.28) G.items.push({ type: "candy", x: p.x + t.w / 2, y: p.y - 34, bob: Math.random() * 6 });
      else if (G.hearts < 3 && Math.random() < 0.015) G.items.push({ type: "heart", x: p.x + t.w / 2, y: p.y - 36, bob: 0 });
      if (Math.random() < 0.12 + 0.25 * d) {
        G.plats.push({ x: rnd(4, W - PT.cotton.w - 4), y: G.lastY + gap * 0.5, w: PT.cotton.w, h: 34, type: "cotton", vx: 0 });
      }
      if (G.lastY < G.nextStarY) {
        G.items.push({ type: "star", x: rnd(50, W - 50), y: G.lastY - rnd(40, 90), bob: 0 });
        G.nextStarY = G.lastY - rnd(STAR_GAP[0], STAR_GAP[1]);
      }
    }
    // Plattformer som har forsvunnet helt under skjermkanten fjernes, så man ikke reddes av noe usynlig.
    const cut = G.camY + H + 200;
    G.plats = G.plats.filter((p) => p.y - p.h / 2 < G.camY + H);
    G.items = G.items.filter((it) => (it.plat ? G.plats.includes(it.plat) : it.y < cut) && !it.gone);
  }

  // ---------- Styring ----------
  const keys = { left: false, right: false };
  let touchDir = 0;
  const isPause = (k) => k === "Escape" || k === "p" || k === "P";
  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = true;
    if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = true;
    if (isPause(e.key) && G.state === "play") pause();
    else if (isPause(e.key) && G.state === "pause") resume();
    if (G.state === "question" && /^[1-4]$/.test(e.key)) { const b = $("answers").children[+e.key - 1]; if (b && !b.disabled) b.click(); }
    if (G.state === "question" && (e.key === "Enter" || e.key === " ") && $("qnext").style.display === "inline-flex") $("qnext").click();
  });
  window.addEventListener("keyup", (e) => {
    if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = false;
    if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = false;
  });
  // Mus via pointer-hendelser, fingre via touch-hendelser. Touch-hendelsene stoppes med preventDefault,
  // så nettleseren ikke avbryter trykket (pointercancel ved langt trykk/gester) og styringen slipper.
  const pointers = new Map();
  function setTouch() {
    let d = 0;
    for (const x of pointers.values()) d = x < window.innerWidth / 2 ? -1 : 1;
    touchDir = d;
  }
  cv.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") return; pointers.set(e.pointerId, e.clientX); setTouch(); });
  cv.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch" && pointers.has(e.pointerId)) { pointers.set(e.pointerId, e.clientX); setTouch(); } });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => cv.addEventListener(ev, (e) => { if (e.pointerType === "touch") return; pointers.delete(e.pointerId); setTouch(); }));
  function onTouch(e) {
    e.preventDefault();
    for (const k of [...pointers.keys()]) if (typeof k === "string") pointers.delete(k);
    for (const t of e.touches) pointers.set("t" + t.identifier, t.clientX);
    setTouch();
    $("touchHint").style.opacity = 0;
  }
  ["touchstart", "touchmove", "touchend", "touchcancel"].forEach((ev) => cv.addEventListener(ev, onTouch, { passive: false }));
  cv.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- Oppdatering ----------
  function update(dt) {
    G.t += dt;
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) || touchDir;
    // Full fart med en gang man trykker (ingen akselerasjon); glir litt ut når man slipper.
    if (dir) P.vx = dir * SPEED;
    else P.vx += (0 - P.vx) * Math.min(1, dt * 6);
    if (dir) P.face = dir;
    P.x += P.vx * dt;
    // Figuren stopper ved skjermkanten i stedet for å gå ut på den ene siden og inn på den andre.
    if (P.x < EDGE) { P.x = EDGE; if (P.vx < 0) P.vx = 0; }
    else if (P.x > W - EDGE) { P.x = W - EDGE; if (P.vx > 0) P.vx = 0; }

    if (P.rocket > 0) {
      P.rocket -= dt; P.vy = P.rocketV || ROCKET;
      if (P.rocket <= 0) P.safe = 0.5;
      if (!save.calm || Math.random() < 0.4) for (let i = 0; i < 2; i++) G.parts.push({ x: P.x + rnd(-8, 8), y: P.y + 50, vx: rnd(-60, 60), vy: rnd(150, 320), life: 0.6, max: 0.6, c: ["#ffd23f", "#ff9a3c", "#4aa3ff"][i % 3], r: rnd(4, 9) });
    } else P.vy += GRAV * dt;
    const prevBottom = P.y + P.h / 2;
    P.y += P.vy * dt;
    P.squash = Math.max(0, P.squash - dt * 4);
    P.safe = Math.max(0, P.safe - dt);

    for (const p of G.plats) {
      if (p.vx) { p.x += p.vx * dt; if (p.x < 0 || p.x + p.w > W) { p.vx *= -1; p.x = Math.max(0, Math.min(W - p.w, p.x)); } }
      if (p.bt !== undefined) { p.bt += dt; if (p.bt > BOUNCE_T) p.bt = undefined; }
      if (p.broken) { p.fall = (p.fall || 0) + dt; p.y += 300 * dt; continue; }
      if (P.vy > 0 && P.rocket <= 0) {
        const bottom = P.y + P.h / 2, top = p.y - p.h / 2 + 6;
        if (prevBottom <= top + 2 && bottom >= top && P.x > p.x - 14 && P.x < p.x + p.w + 14) {
          P.y = top - P.h / 2; P.vy = JUMP; P.squash = 1; p.bt = 0;
          if (p.type === "cotton") { p.broken = true; SFX.poof(); burst(P.x, top, ["#ffc8e4", "#bfe6ff", "#fff"], 12); }
          else SFX.jump();
        }
      }
    }
    for (const it of G.items) {
      if (it.gone) continue;
      if (it.type === "spring") {
        it.y = it.plat.y; const sx = it.plat.x + it.ox + 16, sy = it.plat.y - it.plat.h / 2 - 18;
        if (P.vy > 0 && Math.abs(P.x - sx) < 30 && Math.abs(P.y + P.h / 2 - sy) < 18) { P.vy = SPRING; P.squash = 1.2; it.boing = 0.4; SFX.spring(); }
        it.boing = Math.max(0, (it.boing || 0) - dt);
        continue;
      }
      it.bob = (it.bob || 0) + dt * 3;
      // Stjernen utløses når Squishy passerer høyden dens, så den ikke kan hoppes forbi.
      // Under raketten gir den bare en bonus, så oppgavene ikke kommer rett etter hverandre.
      if (it.type === "star") {
        if (P.y > it.y + 10) continue;
        it.gone = true;
        burst(it.x, it.y, ["#ffd23f", "#fff3a0"], 16);
        if (P.rocket > 0 || P.safe > 0) { G.candy += 3; floatText(it.x, it.y, "+3"); SFX.candy(); updateHud(); }
        else { SFX.star(); askQuestion(); }
        continue;
      }
      const dx = P.x - it.x, dy = P.y - it.y, r = 36;
      if (dx * dx + dy * dy < r * r) {
        it.gone = true;
        if (it.type === "candy") { G.candy++; SFX.candy(); burst(it.x, it.y, ["#ff9a3c", "#4aa3ff", "#ffe066"], 8); floatText(it.x, it.y, "+1"); }
        if (it.type === "heart") { G.hearts = Math.min(5, G.hearts + 1); SFX.candy(); floatText(it.x, it.y, "+1 hjerte"); }
        updateHud();
      }
    }

    const want = P.y - H * 0.42;
    if (want < G.camY) G.camY += (want - G.camY) * Math.min(1, dt * 10);
    G.maxH = Math.max(G.maxH, meters());
    const z = zoneAt(meters());
    if (z > G.zone) { G.zone = z; newZone(z); }
    trackPlayTime();
    generate();

    if (P.y - P.h > G.camY + H) {
      G.hearts--; SFX.hurt(); SFX.resetCombo(); if (!save.calm) G.shake = 0.4;
      if (G.hearts <= 0) { loseGame(); return; }
      P.y = G.camY + H - 40; P.vy = SPRING; P.safe = 1.5;
      G.parts.push({ cloud: true, x: P.x, y: P.y + 40, life: 1.2, max: 1.2 });
      toast("Redningssky!");
      updateHud();
    }

    for (const q of G.parts) { q.life -= dt; if (!q.cloud) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; } }
    G.parts = G.parts.filter((q) => q.life > 0);
    for (const tx of G.texts) { tx.life -= dt; tx.y -= 40 * dt; }
    G.texts = G.texts.filter((tx) => tx.life > 0);
    G.shake = Math.max(0, G.shake - dt);
    if ((G.t * 10 | 0) % 3 === 0) $("hudHeight").textContent = meters() + " m";
  }

  function burst(x, y, colors, n) {
    if (save.calm) n = Math.ceil(n * 0.35);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(80, 260);
      G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.8, max: 0.8, c: colors[i % colors.length], r: rnd(3, 7) });
    }
  }
  function floatText(x, y, s) { G.texts.push({ x, y, s, life: 1, max: 1 }); }

  // ---------- Tegning ----------
  // Tegner et bakgrunnsbilde (bilde eller ferdig fargelagt canvas) som dekker skjermen. p (0–1) flytter det litt opp eller ned.
  function drawCover(im, alpha, p) {
    if (!im || alpha <= 0) return false;
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    let w = W, h = (ih / iw) * W;
    if (h < H) { h = H; w = (iw / ih) * H; }
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, (W - w) / 2, -(h - H) * (1 - p), w, h);
    ctx.globalAlpha = 1;
    return true;
  }

  function drawBackground() {
    const m = Math.max(0, (G.startY - G.camY - H * 0.6) / 12);
    const zi = zoneAt(m), za = zoneOf(zi), zb = zoneOf(zi + 1);
    // Ensfarget bunn i tilfelle et bilde ikke er lastet
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8fd3ff"); g.addColorStop(1, "#d9f1ff");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Verdenen du er i ligger bak, og neste verden tones inn de siste 50 meterne.
    const f0 = zoneFrom(zi), f1 = zoneFrom(zi + 1);
    const prog = Math.min(1, Math.max(0, (m - f0) / (f1 - f0)));
    const fade = Math.min(1, Math.max(0, (m - (f1 - 50)) / 50));
    drawCover(baseFor(zi), 1, prog);
    if (fade > 0) drawCover(baseFor(zi + 1), fade, 0);
    // Demper bakgrunnen litt, så plattformer og stjerner skiller seg ut. Mørke verdener (rommet) dempes mer.
    const dark = za.dark + (zb.dark - za.dark) * fade;
    ctx.fillStyle = `rgba(255,255,255,${0.14 * (1 - dark)})`; ctx.fillRect(0, 0, W, H);
    if (dark > 0) { ctx.fillStyle = `rgba(18,10,48,${0.42 * dark})`; ctx.fillRect(0, 0, W, H); }

    // Kakeland ligger nederst og glir bort når du hopper oppover (bare når du starter helt nede).
    const cake = fadedCake || (has("bg") ? IMG.bg : null);
    if (cake && G.startM === 0) {
      const bw = W, bh = (cake.height / cake.width) * W;
      const by = H - bh - (G.camY + H - 120) * 0.5;
      if (by < H) ctx.drawImage(cake, 0, by, bw, bh);
    }

    // Tingene som svever i hver verden (ballonger, drager, nordlys, planeter …)
    const c = { W, H, camY: G.camY, t: G.t, a: 1 - fade };
    Verdener.drawDeco(ctx, za.deco, c);
    if (fade > 0) Verdener.drawDeco(ctx, zb.deco, { ...c, a: fade });
    ctx.globalAlpha = 1;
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
  // Bilde med riktig forhold, bredde w, sentrert på cx med bunnen på bottom.
  function drawFit(name, cx, bottom, w, fallback) {
    if (!has(name)) return fallback();
    const im = IMG[name], h = (im.naturalHeight / im.naturalWidth) * w;
    ctx.drawImage(im, cx - w / 2, bottom - h, w, h);
  }
  // Plattform: toppen av bildet litt over flaten Squishy lander på (lift = andel av bildehøyden).
  function drawTop(name, cx, top, w, lift, fallback) {
    if (!has(name)) return fallback();
    const im = IMG[name], h = (im.naturalHeight / im.naturalWidth) * w;
    ctx.drawImage(im, cx - w / 2, top - h * lift, w, h);
  }
  function round(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  // Plattformen fjærer litt ned og opp igjen når figuren lander på den (dempet svingning).
  const BOUNCE_T = 0.45;
  function platBounce(p) {
    if (p.bt === undefined || p.type === "ground") return 0;
    const k = 1 - p.bt / BOUNCE_T;
    return Math.sin(p.bt * 26) * 10 * k * k;
  }
  function drawPlatform(p) {
    const sy = p.y - G.camY + platBounce(p);
    if (sy < -90 || sy > H + 90) return;
    ctx.save();
    if (p.broken) ctx.globalAlpha = Math.max(0, 1 - p.fall * 2.5);
    const cx = p.x + p.w / 2, top = sy - p.h / 2;
    if (p.type === "ground" && G.startM > 0) {
      // Starter du fra et sjekkpunkt, står du på en stor sky
      ctx.fillStyle = "#fff"; ctx.fillRect(0, top + 14, W, 400);
      for (let x = -20; x < W + 40; x += 56) { ctx.beginPath(); ctx.arc(x, top + 18 + (x % 3) * 3, 30, 0, 7); ctx.fill(); }
      ctx.fillStyle = "rgba(190,215,255,.5)"; ctx.fillRect(0, top + 40, W, 400);
    } else if (p.type === "ground") {
      ctx.fillStyle = "#f7c9a0"; ctx.fillRect(0, top, W, 400);
      ctx.fillStyle = "#fff"; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.arc(x + 20, top + 4, 22, 0, Math.PI); ctx.fill(); }
      ctx.fillRect(0, top - 6, W, 10);
    } else {
      const t = PT[p.type];
      drawTop(p.type, cx, top, t.dw, t.lift, () => {
        ctx.fillStyle = p.type === "cotton" ? "#ffd6ec" : "#f6c28b"; round(p.x, top, p.w, 26, 12); ctx.fill();
      });
    }
    ctx.restore();
  }

  function drawItem(it) {
    if (it.gone) return;
    if (it.type === "spring") {
      const p = it.plat, sx = p.x + it.ox + 16, sy = p.y - G.camY - p.h / 2 + 4 + platBounce(p);
      const k = 1 + Math.sin((it.boing || 0) * 30) * (it.boing || 0) * 0.6;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(1 / k, k);
      drawFit("spring", 0, 0, 44, () => { ctx.fillStyle = "#34c39c"; ctx.beginPath(); ctx.ellipse(0, -18, 20, 12, 0, 0, 7); ctx.fill(); });
      ctx.restore();
      return;
    }
    const sy = it.y - G.camY + Math.sin(it.bob) * 5;
    if (sy < -60 || sy > H + 60) return;
    if (it.type === "star") {
      ctx.save(); ctx.translate(it.x, sy); ctx.rotate(Math.sin(it.bob * 0.7) * 0.15);
      const pulse = 1 + Math.sin(it.bob * 2) * 0.06; ctx.scale(pulse, pulse);
      ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 25;
      drawImg("star", -36, -36, 72, 72, () => starShape(0, 0, 32, "#ffd23f"));
      ctx.restore();
    } else if (it.type === "candy") drawImg("candy", it.x - 20, sy - 14, 40, 29, () => { ctx.fillStyle = "#ff9a3c"; ctx.beginPath(); ctx.arc(it.x, sy, 12, 0, 7); ctx.fill(); });
    else if (it.type === "heart") drawImg("heart", it.x - 19, sy - 16, 38, 33, () => { ctx.fillStyle = "#e84a5f"; ctx.beginPath(); ctx.arc(it.x, sy, 14, 0, 7); ctx.fill(); });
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
    const stretch = P.vy < 0 ? Math.min(0.12, -P.vy / 8000) : 0;
    const sq = P.squash * 0.22;
    ctx.scale((1 + sq - stretch) * P.face, 1 - sq + stretch);
    if (P.rocket > 0) drawFit("rocket", 0, 52, 46, () => { ctx.fillStyle = "#ff9a3c"; ctx.fillRect(-10, 0, 20, 40); });
    const s = skin();
    if (s.draw && has(s.img)) {
      // Figurbilde: passer inn i en boks på maks 84 høy og 100 bred, bunnen litt under føttene
      const im = IMG[s.img], k = Math.min(84 / im.naturalHeight, 100 / im.naturalWidth);
      const w = im.naturalWidth * k, h = im.naturalHeight * k;
      ctx.drawImage(im, -w / 2, 4 - h, w, h);
      ctx.restore(); ctx.globalAlpha = 1; return;
    }
    if (s.draw) { ctx.scale(1.12, 1.12); Figurer.draw(ctx, s.draw, P.rocket > 0 || P.vy < -300); ctx.restore(); ctx.globalAlpha = 1; return; }
    let name = "hero", w = 76;
    if (s.img && has(s.img)) { name = s.img; w = 80; }
    else if ((P.rocket > 0 || P.vy < -1100) && has("hero_happy")) { name = "hero_happy"; w = 86; }
    const im = !s.img && has(name) ? tinted(name, s) : null;
    if (im) { const h = (im.height / im.width) * w; ctx.drawImage(im, -w / 2, 4 - h, w, h); }
    else drawFit(name, 0, 4, w, () => {
      ctx.fillStyle = "#ff6fa8"; ctx.beginPath(); ctx.ellipse(0, -28, 28, 26, 0, 0, 7); ctx.fill();
    });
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
    ctx.font = "900 24px Nunito, 'Segoe UI', system-ui, sans-serif"; ctx.textAlign = "center";
    for (const tx of G.texts) { ctx.globalAlpha = tx.life / tx.max; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#5b3f8c"; ctx.lineWidth = 5; ctx.strokeText(tx.s, tx.x, tx.y - G.camY); ctx.fillText(tx.s, tx.x, tx.y - G.camY); }
    ctx.globalAlpha = 1;
  }

  // ---------- Hovedløkke ----------
  let last = performance.now(), drawnState = null;
  function loop(now) {
    let dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (save.calm) dt *= 0.8;
    if (G.state === "play") update(dt);
    else if (G.state === "menu") { G.t += dt; G.camY -= 30 * dt; generate(); }
    // Ristingen ebber ut også når spillet står stille (f.eks. etter game over) – over ca. 2 sekunder.
    if (G.state !== "play") G.shake = Math.max(0, G.shake - 0.2 * dt);
    // Når spillet står stille bak et vindu (oppgave, pause, game over) er bildet det samme hver gang.
    // Da tegner vi det bare én gang. Ellers må nettleseren uskarpe (backdrop-filter) det nye bildet
    // bak kortet 60 ganger i sekundet, og svarknappene og tilbakemeldingen føles hakkete.
    const moving = G.state === "play" || G.state === "menu" || G.shake > 0;
    const redraw = moving || drawnState !== G.state || dirty;
    drawnState = G.state; dirty = false;
    // Neste bilde bestilles uansett, så én feil i tegningen ikke fryser hele spillet
    try { if (redraw) draw(); } finally { requestAnimationFrame(loop); }
  }

  // ---------- HUD og skjermer ----------
  function updateHud() {
    $("hudStars").textContent = G.stars;
    $("hudCandy").textContent = G.candy;
    $("hudHearts").innerHTML = Array(Math.max(0, G.hearts)).fill('<img src="assets/heart.png" alt="">').join("") || "0";
    $("hudHeight").textContent = meters() + " m";
  }
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("on", s.id === id));
    $("hud").classList.toggle("on", ["play", "question", "pause"].includes(G.state));
    fitScreen();
  }
  // Viser «bla ned»-hintet når menyen som vises har mer innhold under kanten
  function moreHint() {
    const el = document.querySelector(".screen.on");
    const more = !!el && el.scrollHeight - el.clientHeight - el.scrollTop > 40;
    $("moreHint").classList.toggle("on", more);
  }
  // Krymper innholdet på skjermen som vises hvis det er høyere enn spillflaten, så ingenting må scrolles.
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
  function showZone(zi, extra) {
    const z = $("zoneName");
    z.innerHTML = `${esc(zoneName(zi))}<small>${extra || `Verden ${zi % NZ + 1} av ${NZ}`}</small>`;
    z.classList.add("on"); SFX.zone();
    clearTimeout(zoneTimer); zoneTimer = setTimeout(() => z.classList.remove("on"), extra ? 4000 : 2200);
  }
  // Ny verden: navn, sang og sjekkpunkt. En verden du aldri har vært i før, blir et nytt sjekkpunkt,
  // så du kan starte derfra neste gang – også i runde 2 og videre. Stemmen roser bare når du låser opp en ny verden.
  // save.reached = høyeste verden (0–35) i runde 1, save.far = høyeste verdensnummer totalt (teller videre i hver runde).
  const farthest = () => Math.max(save.far || 0, save.reached || 0);
  function checkpoint(zi) {
    save.far = Math.max(farthest(), zi); save.startZone = zi;
    if (lapOf(zi) === 0) save.reached = Math.max(save.reached || 0, zi);
    persist();
  }
  const PRAISE = ["Du er god til å hoppe!", "Wow, for et hopp!", "Du er kjempeflink!", "Så høyt du hopper!", "Bra jobba!"];
  function newZone(zi) {
    const z = zoneOf(zi), lap = lapOf(zi), local = zi % NZ;
    Lyd.song(z.song);
    if (lap > 0 && local === 0 && !G.top) { G.top = true; reachTop(zi); return; }
    const fresh = zi > farthest();
    showZone(zi, fresh ? `Ny verden! ${local + 1} av ${NZ}` : "");
    if (!fresh) return;
    checkpoint(zi);
    if (autoRead()) setTimeout(() => { if (G.state === "play") speak(`${pick(PRAISE)} Velkommen til ${z.name}.`); }, 500);
  }
  // Toppen av universet! Stor feiring, bonus, og så fortsetter spillet med runde 2 i nye farger.
  function reachTop(zi) {
    const bonus = 50;
    const round = lapOf(zi) + 1;
    G.candy += bonus; save.tops = (save.tops || 0) + 1; save.reached = NZ - 1;
    if (zi > farthest()) checkpoint(zi); else persist();
    showZone(zi, `Du nådde toppen av universet! +${bonus} godterier`);
    SFX.rocket(); SFX.right();
    P.rocket = Math.max(P.rocket, 1); P.rocketV = ROCKET; P.safe = 1.5;
    for (let k = 0; k < 4; k++) setTimeout(() => burst(rnd(60, W - 60), P.y - rnd(0, 300), ["#ffd23f", "#ff7eb6", "#4aa3ff", "#34c39c"], 30), k * 250);
    updateHud();
    if (autoRead()) setTimeout(() => speak(`Hurra! Du nådde toppen av universet! Du får ${bonus} godterier. Nå starter runde ${round}.`), 400);
  }

  const startZone = () => Math.min(save.startZone || 0, farthest());
  function startGame() {
    newGame(startZone()); G.state = "play"; G.prevBest = save.best["t" + save.grade] || 0; show(null); last = performance.now();
    showZone(G.zone); Lyd.song(zoneOf(G.zone).song); Lyd.set({ duck: false, paused: false });
    $("touchHint").style.opacity = 1; setTimeout(() => ($("touchHint").style.opacity = 0), 3500);
  }
  function pause() { G.state = "pause"; show("sPause"); Lyd.set({ paused: true }); }
  function resume() { G.state = "play"; show(null); last = performance.now(); Lyd.set({ paused: false }); }
  // Alle livene er brukt opp: stor «Game over» over spillet i et par sekunder, så resultatene.
  function loseGame() {
    G.state = "ending"; updateHud();
    $("zoneName").classList.remove("on");
    stopSpeech();
    Lyd.set({ duck: true }); SFX.gameOver();
    setHeroImg($("gameOverHero"), true);
    const b = $("gameOver"); b.classList.add("on");
    if (autoRead()) setTimeout(() => speak(pick(["Game over! Bra hoppet!", "Game over! Du hoppet kjempehøyt!", "Game over! Prøv en gang til!"])), 700);
    setTimeout(() => { b.classList.remove("on"); gameOver(true); }, 2600);
  }
  // Legger godteriene fra runden i lommeboka og lagrer rekorden. Kalles også når fanen skjules eller lukkes
  // midt i en runde, så ingenting går tapt. G.banked er det som allerede er lagt inn.
  function bankRun() {
    if (!["play", "question", "pause", "ending"].includes(G.state)) return;
    save.candy += G.candy - G.banked; G.banked = G.candy;
    const key = "t" + save.grade;
    if (G.maxH > (save.best[key] || 0)) save.best[key] = G.maxH;
    persist();
  }
  function gameOver(lost) {
    // Rekorden før runden (bankRun kan ha lagret noe av den allerede)
    const key = "t" + save.grade, prev = G.prevBest ?? (save.best[key] || 0), h = G.maxH;
    bankRun();
    G.state = "over";
    if (!lost) stopSpeech();
    Lyd.set({ duck: false, paused: false }); Lyd.song("meny");
    $("overHeight").textContent = h;
    $("overRecord").innerHTML = h > prev && prev > 0 ? "<b>Ny rekord!</b>" : prev ? `Rekorden din: <b>${Math.max(prev, h)}</b> m` : "";
    $("overWorld").innerHTML = `Du kom til <b>${esc(zoneName(G.zone))}</b>${farthest() > 0 ? ". Neste gang kan du starte fra " + esc(zoneName(startZone())) + "." : "."}`;
    $("overRight").textContent = G.right; $("overTotal").textContent = G.total;
    $("overCandy").textContent = G.candy;
    const st = shopStatus();
    $("overWallet").textContent = `Nå har du ${save.candy} til sammen. ${st.afford ? st.text.replace(/ Trykk her$/, "") : st.text}.`.replace("!.", "!");
    $("overShop").classList.toggle("afford", st.afford);
    $("overTitle").textContent = lost ? "Game over" : "Runden er slutt";
    $("overSub").textContent = G.total && G.right === G.total ? "Alle svarene var riktige!" : h > 300 ? "Kjempehopp!" : "Bra hoppet!";
    setHeroImg($("overHero"), true);
    show("sOver");
  }

  // ---------- Opplesning ----------
  // Bruker den beste norske stemmen maskinen har. «Natural»/«Online»-stemmene i Edge og
  // «forbedret»-stemmene på iPad høres mye bedre ut enn standardstemmene.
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
  function chosenVoice() {
    return voices.find((v) => v.voiceURI === save.voice) || voices.find((v) => voiceScore(v) >= 100) || null;
  }
  // Talefarten kan stilles i innstillingene. Teksten deles i setninger som leses hver for seg,
  // så stemmen tar en naturlig pause mellom dem i stedet for å rase gjennom alt i ett.
  const voiceRate = () => (save.voiceRate ?? 0.65) * (save.calm ? 0.9 : 1);
  // onDone(true) kalles når stemmen har lest ferdig, onDone(false) hvis den blir avbrutt
  // (stemmen skrus av, ny tekst leses opp, eller nettleseren ikke kan snakke).
  // Setningene leses én om gangen (neste startes når forrige er ferdig). Hvis noe ble avbrutt
  // rett før, venter vi til nettleseren faktisk har stoppet: cancel() er treg i mange nettlesere
  // (særlig Edge med nettstemmer), og setninger som legges i kø for tidlig blir ellers kastet,
  // så barnet hører bare slutten av teksten.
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
    const gen = speechGen;
    const v = chosenVoice();
    const done = onDone || null;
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
        // Noen nettlesere sier «ferdig» med en gang om en setning de kastet uten å lese den. Prøv den igjen.
        if (!started && performance.now() - t0 < 300 && retries < 2) { retries++; speechTimer = setTimeout(say, 200); return; }
        i++; retries = 0;
        if (i < parts.length) { say(); return; }
        if (G.state !== "question") Lyd.set({ duck: false });
        finish(true);
      });
      u.addEventListener("error", (e) => {
        if (gen !== speechGen) return;
        // Avbrutt av en gammel cancel() som ikke var ferdig ennå: prøv samme setning på nytt.
        if ((e.error === "interrupted" || e.error === "canceled") && retries < 2) { retries++; speechTimer = setTimeout(say, 200); return; }
        finish(false);
      });
      speechSynthesis.speak(u);
    };
    // Vent til den forrige opplesingen virkelig har stoppet (maks ca. ett sekund).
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

  // ---------- Matteoppgaven ----------
  let curQ = null;
  const chosenTopics = () => save.topics["t" + save.grade] || [];
  const autoRead = () => save.read ?? false;

  function askQuestion() {
    G.state = "question";
    keys.left = keys.right = false; pointers.clear(); touchDir = 0;
    curQ = Matte.next(save.grade, chosenTopics());
    $("qtopic").textContent = `${curQ.topicName}, nivå ${curQ.level}`;
    const qt = $("qtext"); qt.innerHTML = rich(curQ.q); qt.classList.toggle("long", curQ.q.length > 60);
    const vis = $("qvis");
    vis.style.display = curQ.vis ? "block" : "none";
    $("qcap").textContent = curQ.vis ? drawVis(vis, curQ.vis) || "" : "";
    const box = $("answers"); box.innerHTML = "";
    box.classList.toggle("text", curQ.choices.some((c) => c.length > 8));
    box.classList.toggle("four", curQ.choices.every((c) => c.length <= 4 && !c.includes("{")));
    curQ.choices.forEach((c) => {
      const b = document.createElement("button"); b.innerHTML = rich(c); b.dataset.v = c;
      b.onclick = () => answer(b, c);
      box.appendChild(b);
    });
    $("qfeed").className = ""; $("qfeed").innerHTML = ""; $("qnext").style.display = "none"; $("candyPop").classList.remove("on");
    syncMute(); show("sQuestion"); Lyd.set({ duck: true });
    if (autoRead()) speak(questionSpeech(curQ));
  }

  function answer(btn, c) {
    const ok = c === curQ.a;
    G.total++;
    Matte.record(curQ.topic, ok, curQ.level);
    [...$("answers").children].forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === curQ.a) b.classList.add("right");
      else if (b !== btn) b.classList.add("faded");
    });
    // Kortet blir høyere når tilbakemeldingen kommer, og sentreres på nytt. Husk hvor det sto,
    // så det kan gli på plass i stedet for å hoppe (se slideCard).
    const card = $("qcard"), top0 = card.getBoundingClientRect().top;
    const fb = $("qfeed");
    if (ok) {
      G.right++; G.stars++; G.streak++;
      SFX.right();
      let extra = "";
      if (G.streak % 3 === 0) { G.hearts = Math.min(5, G.hearts + 1); extra = " Tre riktige på rad gir et ekstra hjerte."; }
      const word = pick(["Riktig!", "Helt riktig!", "Bra jobbet!", "Flott!"]);
      G.candy += CANDY_RIGHT;
      fb.className = "ok"; fb.innerHTML = `<b>${word}</b>Du får en sukkerrakett.${extra}`;
      candyPop(CANDY_RIGHT);
      // Stemmen startes litt etter at tilbakemeldingen er tegnet: speechSynthesis.cancel()/speak()
      // kan låse nettleseren et øyeblikk (særlig Edge med nettstemmer), og da hakket svaret.
      if (autoRead()) { const q = curQ; setTimeout(() => { if (curQ === q && G.state === "question") speak(`${word} Du får en sukkerrakett.${extra}`); }, 120); }
    } else {
      btn.classList.add("wrong"); G.streak = 0; G.candy += CANDY_TRY;
      SFX.wrong();
      const praise = pick(["Ikke helt!", "Oi, ikke helt!", "Den var lur!", "Ikke denne gangen!"]);
      fb.className = "no";
      // Linjeskift etter forklarende kolon («… grupper med 4: 4 + 4 …»), så det ikke ser ut som deling.
      // Delingstegnet har mellomrom på begge sider («12 : 3»), og blir ikke berørt.
      const exHtml = rich(curQ.ex).replace(/(\S): /g, "$1:<br>");
      fb.innerHTML = `<b>${praise}</b>Det riktige svaret er <b style="display:inline;font-size:inherit">${rich(curQ.a)}</b>.<br>${exHtml}`;
      candyPop(CANDY_TRY);
      lockNext(curQ.ex, autoRead() ? `${praise} Det riktige svaret er ${curQ.a}. ${curQ.ex}` : "");
    }
    curQ.ok = ok;
    $("qnext").style.display = "inline-flex";
    if (ok) unlockNext();
    updateHud();
    fitScreen();
    slideCard(card, top0);
  }
  // FLIP: flytt kortet tilbake dit det var, og la det gli til den nye plassen.
  function slideCard(card, top0) {
    card.classList.remove("slide"); card.style.transform = "";
    const dy = top0 - card.getBoundingClientRect().top;
    if (Math.abs(dy) < 2) return;
    // getBoundingClientRect er i skjermpiksler; kortet ligger i en skalert boks (og kanskje med zoom)
    const k = card.offsetHeight ? card.getBoundingClientRect().height / card.offsetHeight : 1;
    card.style.transform = `translateY(${(dy / k).toFixed(1)}px)`;
    void card.offsetWidth;
    card.classList.add("slide"); card.style.transform = "";
    card.addEventListener("transitionend", () => card.classList.remove("slide"), { once: true });
  }

  // Liten popup med godteribilde og «+N» når eleven får godterier for et svar.
  function candyPop(n) {
    const el = $("candyPop");
    el.querySelector("span").textContent = `+${n}`;
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  }

  // Ved feil svar er «Fortsett» låst til eleven har fått med seg forklaringen.
  // Med stemme på: låst til stemmen har lest ferdig. Med stemme av (eller hvis opplesingen
  // blir avbrutt): låst i 4–9 sekunder etter hvor lang forklaringen er, og sirkelen viser tiden som er igjen.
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
      // Sikkerhetsnett i tilfelle nettleseren aldri sier fra at stemmen er ferdig:
      // aldri lenger enn dobbelt så lenge som vanlig lesetid (8–18 sekunder).
      unlockTimer = setTimeout(unlockNext, secs * 2 * 1000);
      // Litt forsinket, så tilbakemeldingen rekker å vises før stemmen starter (se answer()).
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
    b.innerHTML = "Fortsett";
  }

  $("qnext").onclick = () => {
    if (!curQ || G.state !== "question" || $("qnext").disabled) return;
    stopSpeech();
    G.state = "play"; show(null); last = performance.now(); Lyd.set({ duck: false });
    startPlayTime(curQ.ok ? PLAY_RIGHT : PLAY_WRONG);
    if (curQ.ok) { P.rocket = ANSWER_ROCKET_TIME; P.rocketV = ANSWER_ROCKET; floatText(P.x, P.y - 50, `+${CANDY_RIGHT}`); SFX.candy(); SFX.rocket(); SFX.resetCombo(); toast("Sukkerrakett!"); burst(P.x, P.y, ["#ffd23f", "#ff9a3c", "#4aa3ff"], 24); }
    else { P.vy = SPRING * 0.8; P.safe = 1; }
  };
  $("speak").onclick = () => curQ && speak(questionSpeech(curQ));
  // Skru stemmen av og på rett fra oppgavevinduet. Samme valg som «Les opp oppgavene» i innstillingene.
  function syncMute() {
    const on = autoRead(), b = $("qmute");
    b.innerHTML = (on ? ICON.soundOn : ICON.soundOff) + (on ? "Stemme på" : "Stemme av");
    b.classList.toggle("off", !on);
    b.setAttribute("aria-label", on ? "Slå av stemmen" : "Slå på stemmen");
  }
  $("qmute").onclick = () => {
    save.read = !autoRead(); persist(); syncMute();
    if (!save.read) stopSpeech();
  };

  // ---------- Bilder i oppgavene ----------
  // Tegnes i dobbel oppløsning (760x340) med koordinater 380x170. Returnerer en kort bildetekst.
  const INK = "#3b2a4a";
  function drawVis(c, v) {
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
      const im = IMG[kind];
      if (has(kind)) {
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

  // ---------- Meny ----------
  function setHeroImg(img, happy) {
    const s = skin();
    img.src = skinSrc(s, happy);
    img.style.filter = s.img || s.draw ? "none" : skinCss(s);
  }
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
    $("bestLine").textContent = `${save.grade}. trinn, ${n === 1 ? "1 valgt tema" : n ? n + " valgte temaer" : "alle temaer"}${best ? `. Rekord: ${best} m` : ""}`;
    setHeroImg($("heroBig"));
    updateShopButton();
  }
  // ---------- Verdenskart: velg hvilken verden du vil starte i ----------
  function chooseWorld(zi) {
    save.startZone = zi; persist();
    newGame(zi); G.state = "menu"; // bakgrunnen på menyen viser verdenen du har valgt
    buildWorlds();
  }
  function buildWorlds() {
    const reached = save.reached || 0, far = farthest(), sel = startZone();
    $("worldsInfo").textContent = save.tops
      ? `Du har nådd toppen av universet ${save.tops === 1 ? "én gang" : save.tops + " ganger"}! Velg hvor du vil starte.`
      : `Du har låst opp ${reached + 1} av ${NZ} verdener. Hopp høyere for å låse opp flere!`;
    const list = $("worldList"); list.innerHTML = "";
    // Én rad med verdener per runde du har kommet til. Runde 2 og videre har egne farger.
    for (let lap = 0; lap <= lapOf(far); lap++) {
    if (lapOf(far) > 0) list.insertAdjacentHTML("beforeend", `<div class="lapHead">Runde ${lap + 1}</div>`);
    ZONES.forEach((z, k) => {
      const i = lap * NZ + k, open = lap ? i <= far : k <= reached;
      const d = document.createElement("button");
      d.className = "world" + (i === sel ? " sel" : "") + (open ? "" : " locked");
      const c = document.createElement("canvas"); c.width = 90; c.height = 110;
      const im = IMG[z.img];
      if (has(z.img)) {
        const p = Verdener.paint(im, z, lap, 90, 158), x = c.getContext("2d");
        x.drawImage(p, 0, -24);
        if (z.dark) { x.fillStyle = `rgba(18,10,48,${0.3 * z.dark})`; x.fillRect(0, 0, 90, 110); }
      }
      d.appendChild(c);
      d.insertAdjacentHTML("beforeend", `<span class="wn">${k + 1}</span><span class="wt" style="font-size:${z.name.length > 15 ? 9.5 : z.name.length > 11 ? 10.5 : 12}px">${open ? esc(z.name) : "???"}</span>`);
      if (!open) d.insertAdjacentHTML("beforeend", '<svg class="lock" viewBox="0 0 24 24"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>');
      d.onclick = () => {
        if (!open) { SFX.wrong(); toast("Hopp høyere for å låse opp!"); return; }
        chooseWorld(i);
      };
      list.appendChild(d);
    });
    }
    requestAnimationFrame(() => { const s = list.querySelector(".sel"); if (s) s.scrollIntoView({ block: "center" }); });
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
        save.topics["t" + save.grade] = [...arr]; persist();
      };
      list.appendChild(l);
    });
  }
  // Hva kan kjøpes nå, og hva er neste mål? Brukes på startskjermen og etter runden.
  const isOwned = (s) => s.price === 0 || save.owned.includes(s.id);
  function shopStatus() {
    const left = SKINS.filter((s) => !isOwned(s)).sort((a, b) => a.price - b.price);
    const can = left.filter((s) => s.price <= save.candy);
    if (can.length) return { afford: true, text: `Du har råd til ${can[can.length - 1].name}! Trykk her` };
    if (left.length) return { afford: false, text: `${left[0].price - save.candy} godterier til, så kan du kjøpe ${left[0].name}` };
    return { afford: false, text: "Du har alle figurene! Bytt figur her" };
  }
  function updateShopButton() {
    const st = shopStatus();
    $("startCandy").textContent = save.candy;
    $("shopLine").textContent = st.text;
    $("shopBtn").classList.toggle("afford", st.afford);
  }
  function buildShop() {
    $("shopCandy").textContent = save.candy;
    const list = $("shopList"); list.innerHTML = "";
    SKINS.forEach((s, i) => {
      if (!i || s.group !== SKINS[i - 1].group) {
        const h = document.createElement("div"); h.className = "shopHead";
        h.textContent = s.group ? "Dyr og venner" : "Squishyer"; list.appendChild(h);
      }
      const owned = isOwned(s), can = !owned && save.candy >= s.price;
      const d = document.createElement("div");
      d.className = "skin" + (save.skin === s.id ? " sel" : "") + (can ? " can" : "") + (!owned && !can ? " locked" : "");
      const src = skinSrc(s);
      const price = owned ? (save.skin === s.id ? "Valgt" : "Velg")
        : can ? `<span class="buy">Kjøp <img src="assets/candy.png" alt="">${s.price}</span>`
          : `<img src="assets/candy.png" alt="">${s.price}<div class="need">mangler ${s.price - save.candy}</div>`;
      d.innerHTML = `<img src="${src}" style="filter:${s.img || s.draw ? "none" : skinCss(s)}" alt="">${esc(s.name)}<div class="price" style="flex-wrap:wrap">${price}</div>`;
      d.onclick = () => {
        if (owned) save.skin = s.id;
        else if (save.candy >= s.price) { save.candy -= s.price; save.owned.push(s.id); save.skin = s.id; SFX.right(); }
        else { SFX.wrong(); d.querySelector(".price").textContent = `Mangler ${s.price - save.candy}`; return; }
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
      const hd = document.createElement("div"); hd.style.cssText = "font-weight:900;margin:10px 0 6px"; hd.textContent = `${g}. trinn`; list.appendChild(hd);
      rows.forEach((t) => {
        const s = Matte.progress[t.id]; const pct = Math.round((100 * s.c) / s.t);
        const d = document.createElement("div"); d.className = "topic";
        d.innerHTML = `${esc(t.name)}<span class="meta">nivå ${s.lv}, ${s.c} av ${s.t} riktige (${pct} %)</span>`;
        list.appendChild(d);
      });
    }
    if (!any) list.innerHTML = '<div class="topic">Ingen oppgaver løst ennå. Fang en stjerne i spillet.</div>';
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
    $("hudSound").setAttribute("aria-label", save.sfx ? "Slå av lydeffekter" : "Slå på lydeffekter");
    $("hudMusic").innerHTML = save.music ? ICON.music : ICON.musicOff;
    $("hudMusic").setAttribute("aria-label", save.music ? "Slå av musikk" : "Slå på musikk");
    soundSettings();
    document.body.classList.toggle("calm", save.calm);
  }

  $("playBtn").innerHTML = ICON.play + "Spill";
  $("pauseBtn").innerHTML = ICON.pause;
  $("speak").innerHTML = ICON.soundOn + "Les opp";
  $("playBtn").onclick = startGame;
  $("againBtn").onclick = startGame;
  $("menuBtn").onclick = () => { newGame(startZone()); G.state = "menu"; buildGrades(); show("sStart"); Lyd.song("meny"); };
  $("worldsBack").onclick = () => { buildGrades(); show("sStart"); };
  $("worldsPlay").onclick = startGame;
  $("quitBtn").onclick = () => gameOver(false);
  $("resumeBtn").onclick = resume;
  $("pauseBtn").onclick = () => G.state === "play" && pause();
  $("hudSound").onclick = () => { save.sfx = !save.sfx; persist(); syncIcons(); };
  $("hudMusic").onclick = () => { save.music = !save.music; persist(); syncIcons(); };
  $("topicsBtn").onclick = () => { buildTopics(); show("sTopics"); };
  $("topicsBack").onclick = () => { buildGrades(); show("sStart"); };
  $("topicsNone").onclick = () => { save.topics["t" + save.grade] = []; persist(); buildTopics(); };
  $("shopBtn").onclick = () => { buildShop(); show("sShop"); };
  $("overShop").onclick = () => { G.state = "menu"; buildShop(); show("sShop"); };
  $("shopBack").onclick = () => { buildGrades(); show("sStart"); };
  $("statsBtn").onclick = () => { buildStats(); show("sStats"); };
  $("statsBack").onclick = () => show("sSettings");
  $("infoBtn").onclick = () => show("sInfo");
  $("infoBack").onclick = () => show("sSettings");
  $("statsReset").onclick = () => { if (confirm("Vil du slette all fremgang i matteoppgavene på denne maskinen?")) { Matte.reset(); buildStats(); } };
  $("settingsBtn").onclick = () => openSettings("sStart");
  $("pauseSettings").onclick = () => openSettings("sPause");
  $("settingsBack").onclick = () => show(settingsReturn);
  $("optMusic").onchange = (e) => { save.music = e.target.checked; persist(); syncIcons(); };
  $("optSfx").onchange = (e) => { save.sfx = e.target.checked; persist(); syncIcons(); };
  // Volumskyvere: musikken endres mens du drar, lydeffektene spiller en prøvelyd når du slipper.
  $("volMusic").oninput = (e) => { save.musicVol = +e.target.value; if (save.musicVol > 0 && !save.music) save.music = true; soundSettings(); syncIcons(); $("optMusic").checked = save.music; };
  $("volMusic").onchange = () => persist();
  $("volSfx").oninput = (e) => { save.sfxVol = +e.target.value; if (save.sfxVol > 0 && !save.sfx) save.sfx = true; soundSettings(); syncIcons(); $("optSfx").checked = save.sfx; };
  $("volSfx").onchange = () => { persist(); SFX.candy(); };
  $("optRead").onchange = (e) => { save.read = e.target.checked; persist(); };
  $("voiceRate").onchange = (e) => { save.voiceRate = +e.target.value; persist(); speak("Slik snakker jeg nå. Hva er 3 · 4?"); };
  $("optCalm").onchange = (e) => { save.calm = e.target.checked; persist(); syncIcons(); };
  $("optVoice").onchange = (e) => { save.voice = e.target.value; persist(); };
  $("voiceTest").onclick = () => { save.voice = $("optVoice").value; persist(); speak("Hei! Hva er 3 · 4? Er det 7, 12 eller 15?"); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) return; if (G.state === "play") pause(); bankRun(); });
  window.addEventListener("pagehide", bankRun);
  document.addEventListener("click", (e) => { if (e.target.closest("button") && !e.target.closest("#answers")) SFX.click(); });
  // Trykk på den mørke bakgrunnen utenfor kortet lukker menyen, som om man trykket Ferdig/Tilbake.
  // Klikk kommer ikke når fingeren drar for å bla, så det lukker ikke ved et uhell under scrolling.
  const outsideBack = { sWorlds: "worldsBack", sTopics: "topicsBack", sShop: "shopBack", sStats: "statsBack", sInfo: "infoBack", sSettings: "settingsBack" };
  Object.entries(outsideBack).forEach(([scr, btn]) => $(scr).addEventListener("click", (e) => { if (e.target === e.currentTarget) $(btn).click(); }));
  document.querySelectorAll(".screen").forEach((s) => s.addEventListener("scroll", moreHint, { passive: true }));
  $("moreHint").onclick = () => { const el = document.querySelector(".screen.on"); if (el) el.scrollBy({ top: el.clientHeight * 0.7, behavior: "smooth" }); };

  // Klikk-og-dra for å bla i menyene med mus (fingre blar allerede av seg selv).
  // Finner nærmeste element som faktisk kan scrolles; et dra som flytter mer enn noen få piksler blir scrolling og ikke et klikk.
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
  // Etter et dra skal ikke slippet regnes som et klikk på knappen/bakgrunnen under musa
  document.addEventListener("click", (e) => { if (performance.now() - dragEndedAt < 50) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("dragstart", (e) => { if (e.target.closest(".screen")) e.preventDefault(); });

  // Startskjermen viser plattformer som glir forbi i bakgrunnen
  newGame(startZone()); G.state = "menu";
  buildGrades(); syncIcons(); fitScreen();
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.addEventListener("voiceschanged", loadVoices); }
  window.addEventListener("load", fitScreen);
  if (document.fonts) document.fonts.ready.then(fitScreen);
  requestAnimationFrame(loop);

  // For testing i nettleserkonsollen
  // Squishy.warp(1500) flytter deg 1500 m opp, for å teste verdenene
  const warp = (m) => { P.y -= m * 12; G.camY = P.y - H * 0.42; G.lastY = Math.min(G.lastY, P.y + 40); G.plats.push({ x: P.x - 60, y: P.y + 60, w: 120, h: 34, type: "cake", vx: 0 }); generate(); };
  window.Squishy = { G, P, askQuestion, ZONES, warp, draw, update };
})();
