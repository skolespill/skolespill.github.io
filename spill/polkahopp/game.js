/* Polkahopp: lesespill med juleeventyr. Polka (en polkagris) hopper fra ord til ord i valgt lesefart.
   Én setning på skjermen om gangen. Ren JavaScript, ingen avhengigheter. Samme oppsett som Sukkerkick. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wrap = $("wrap"), cv = $("game"), ctx = cv.getContext("2d");
  const W = 480;
  let H = 800, scale = 1, dpr = 1;
  // Bøker med kapitler (bok_*.js) først, så de korte eventyrene (eventyr_*.js).
  // Eventyrene deles i to deler (ca. 2–5 minutter hver), for de er for lange til å lese i ett strekk.
  // Delingen står i `deling` (første setning i del 2); mangler den, deles det etter spørsmålet nærmest midten.
  const UTE = { tomten: 1, pepperkakemannen: 1, julesang: 1, kornbandet: 1, nordlyset: 1 };
  function delOpp(d) {
    const n = d.setninger.length, last = Math.max(...d.sporsmal.map((q) => q.etter));
    let k = d.deling;
    if (!(k > 0 && k < n)) {
      const cand = d.sporsmal.map((q) => q.etter + 1).filter((x) => x <= last && x < n);
      k = cand.reduce((best, x) => (Math.abs(x - n / 2) < Math.abs(best - n / 2) ? x : best), cand[0] || Math.round(n / 2));
    }
    return [
      { setninger: d.setninger.slice(0, k), sporsmal: d.sporsmal.filter((q) => q.etter < k) },
      { setninger: d.setninger.slice(k), sporsmal: d.sporsmal.filter((q) => q.etter >= k).map((q) => ({ ...q, etter: q.etter - k })) },
    ];
  }
  const BOOKS = (window.BOKER || []).map((b) => ({ ...b, kapitler: b.kapitler.map((k, i) => ({ ...k, bg: `assets/kap/${b.id}_${i + 1}.jpg` })) }))
    .concat((window.EVENTYR || []).map((t) => {
      const L = delOpp(t.lett), V = delOpp(t.vanlig);
      return { id: t.id, tittel: t.tittel, kilde: t.kilde, short: true,
        kapitler: [0, 1].map((i) => ({ tittel: `Del ${i + 1}`, ute: !!UTE[t.id], bg: `assets/kap/${t.id}.jpg`, lett: L[i], vanlig: V[i] })) };
    }));
  const coverOf = (b) => (b.short ? `assets/bok_${b.id}.jpg` : b.kapitler[0].bg);
  const ckey = (b, ci, l) => `${b.id}:${ci}:${l}`;
  const bookDoneCount = (b, l) => b.kapitler.filter((_, i) => save.done[ckey(b, i, l)]).length;
  const allDone = (b, l) => bookDoneCount(b, l) === b.kapitler.length;
  // Første kapittel/del som ikke er lest (eller 0 når alt er lest)
  const nextPart = (b, l) => Math.max(0, b.kapitler.findIndex((_, i) => !save.done[ckey(b, i, l)]));
  const countWords = (d) => d.setninger.join(" ").split(/\s+/).length;

  // ---------- Ikoner ----------
  const SPK = '<path fill="currentColor" d="M3 9.2v5.6c0 .4.3.7.7.7H7l4.6 3.8c.5.4 1.2 0 1.2-.6V5.3c0-.6-.7-1-1.2-.6L7 8.5H3.7c-.4 0-.7.3-.7.7z"/>';
  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.6v14.8c0 .8.9 1.3 1.6.9l11.6-7.4c.6-.4.6-1.4 0-1.8L8.6 3.7C7.9 3.3 7 3.8 7 4.6z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect fill="currentColor" x="5" y="4" width="5" height="16" rx="1.6"/><rect fill="currentColor" x="14" y="4" width="5" height="16" rx="1.6"/></svg>',
    soundOn: `<svg viewBox="0 0 24 24">${SPK}<path d="M16 8.6a4.8 4.8 0 0 1 0 6.8M18.6 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24">${SPK}<path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    book: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M1.5 5.2c3.7-.7 7.3-.2 9.6 1.7v13c-2.3-1.7-5.9-2.1-9.6-1.5zM22.5 5.2c-3.7-.7-7.3-.2-9.6 1.7v13c2.3-1.7 5.9-2.1 9.6-1.5z"/></svg>',
  };

  // ---------- Lagring ----------
  const SKEY = "polkahopp.spiller.v1";
  const save = Object.assign({
    grade: 3, candy: 0, owned: ["polka"], skin: "polka", wpm: {}, lvl: {}, tts: {}, pos: {}, done: {}, bookDone: {}, words: 0, tales: 0,
    fire: true, fireVol: 35, music: true, musicVol: 25, readMusic: false, sfx: true, sfxVol: 40, hop: false,
    textSize: 1, read: null, calm: false, voice: "",
  }, (() => { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch { return {}; } })());
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch { /* privat modus */ } };
  // Eventyrene var ett kapittel før (nøkkel «id:nivå»). Et lest eventyr regnes nå som lest i begge delene.
  (window.EVENTYR || []).forEach((t) => ["lett", "vanlig"].forEach((l) => {
    const o = `${t.id}:${l}`;
    if (save.done[o]) { save.done[`${t.id}:0:${l}`] = save.done[o]; save.done[`${t.id}:1:${l}`] = { right: 0, total: 0 }; }
    delete save.done[o]; delete save.pos[o];
  }));
  if (!Array.isArray(save.hist)) save.hist = [];

  // Startfart i ord per minutt for hvert trinn. Kan endres med glideren, og lagres per trinn.
  const DEF_WPM = { 1: 20, 2: 25, 3: 30, 4: 45, 5: 60, 6: 75, 7: 90 };
  const gk = () => "g" + save.grade;
  const wpm = () => save.wpm[gk()] ?? DEF_WPM[save.grade];
  const level = () => save.lvl[gk()] ?? (save.grade <= 3 ? "lett" : "vanlig");
  // Her skal eleven lese selv: stemmen er av til den slås på
  const ttsOn = () => save.tts[gk()] ?? false;
  const autoRead = () => save.read ?? false;

  const SKINS = [
    { id: "polka", name: "Polka", price: 0 },
    { id: "gran", name: "Grangrønn", hue: 130, price: 15 },
    { id: "frost", name: "Frost", hue: 200, price: 25 },
    { id: "plomme", name: "Plomme", hue: 275, price: 35 },
    { id: "gull", name: "Gull", hue: 40, price: 50, f: "saturate(1.4) brightness(1.1)" },
    { id: "lakris", name: "Lakris", price: 60, f: "grayscale(1) brightness(.6) contrast(1.3)" },
    { id: "nisse", name: "Nisse", img: "fig_nisse", price: 80, group: 1 },
    { id: "rein", name: "Rein", img: "fig_rein", price: 80, group: 1 },
    { id: "snomann", name: "Snømann", img: "fig_snomann", price: 80, group: 1 },
    { id: "pepperkakemann", name: "Pepperkakemann", img: "fig_pepperkakemann", price: 80, group: 1 },
    { id: "marsipangris", name: "Marsipangris", img: "fig_marsipangris", price: 80, group: 1 },
    { id: "isbjorn", name: "Isbjørn", img: "fig_isbjorn", price: 80, group: 1 },
    { id: "rev", name: "Fjellrev", img: "fig_rev", price: 80, group: 1 },
    { id: "ugle", name: "Snøugle", img: "fig_ugle", price: 80, group: 1 },
  ];
  const skin = () => SKINS.find((s) => s.id === save.skin) || SKINS[0];
  const skinSrc = (s, happy) => (s.img ? `assets/${s.img}.png` : happy ? "assets/hero_happy.png" : "assets/hero.png");
  const skinFilter = (s) => [s.hue ? `hue-rotate(${s.hue}deg)` : "", s.f || ""].join(" ").trim() || "none";
  function setHeroImg(img, happy) { const s = skin(); img.src = skinSrc(s, happy); img.style.filter = skinFilter(s); }

  // ---------- Lyd ----------
  const SFX = new Proxy({}, { get: (_, name) => () => Lyd.sfx(name) });
  function soundSettings() {
    Lyd.set({ music: save.music, sfx: save.sfx, fire: save.fire, hop: save.hop, calm: save.calm, musicVol: save.musicVol, sfxVol: save.sfxVol, fireVol: save.fireVol });
  }
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => { soundSettings(); Lyd.init(); }, { capture: true }));

  // ---------- Skjermstørrelse ----------
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!(vw > 0 && vh > 0)) return;
    const pad = vw > vh ? Math.round(vh * 0.03) : 0;
    const ah = vh - 2 * pad;
    H = Math.round(Math.min(1040, Math.max(700, (W * ah) / vw)));
    scale = Math.min(vw / W, ah / H);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    wrap.style.width = W + "px"; wrap.style.height = H + "px";
    wrap.style.left = (vw - W * scale) / 2 + "px"; wrap.style.top = (vh - H * scale) / 2 + "px";
    wrap.style.transform = `scale(${scale})`;
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    if (typeof fitScreen === "function") fitScreen();
    if (G.state === "read") { fitSentence(); placeCane(true); }
  }
  const G = { state: "menu", scene: "ute", bg: null, t: 0 }; // menu | read | question | done
  window.addEventListener("resize", resize);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 200));
  resize();

  // ---------- Bakgrunn: bilde, snø og peisglød ----------
  const IMG = {};
  ["bg_ute", "bg_stue"].forEach((n) => { const im = new Image(); im.onload = () => (IMG[n] = im); im.src = `assets/${n}.jpg`; });
  // Hvert kapittel har sitt eget bakgrunnsbilde. Lastes når det trengs; til det er lastet vises stua.
  function loadBg(src) {
    if (!src || IMG[src] !== undefined) return;
    IMG[src] = null;
    const im = new Image(); im.onload = () => (IMG[src] = im); im.onerror = () => (IMG[src] = false); im.src = src;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const flakes = Array.from({ length: 80 }, () => ({ x: rnd(0, W), y: rnd(0, 1040), r: rnd(1, 3.4), s: rnd(18, 55), d: rnd(0, 6) }));
  const embers = Array.from({ length: 18 }, () => ({ x: rnd(140, 340), y: rnd(0, 1040), v: rnd(20, 50), d: rnd(0, 6), life: Math.random() }));
  function drawCover(im) {
    const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k;
    ctx.drawImage(im, (W - w) / 2, H - h, w, h);
  }
  function draw(dt) {
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    const own = G.bg && IMG[G.bg.src];
    const stue = own ? !G.bg.ute : G.scene === "stue";
    const im = own || IMG[G.scene === "stue" ? "bg_stue" : "bg_ute"];
    if (im) drawCover(im);
    // Litt mørkere over kapittelbildene, så den hvite teksten blir lett å lese
    if (own) { ctx.fillStyle = "rgba(20,10,8,.28)"; ctx.fillRect(0, 0, W, H); }
    else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      if (stue) { g.addColorStop(0, "#3a2420"); g.addColorStop(1, "#7a3f22"); } else { g.addColorStop(0, "#0e1838"); g.addColorStop(1, "#2c5a7a"); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    const n = save.calm ? 25 : flakes.length;
    if (own && stue) {
      // Kapittelbilde inne: ingen ekstra effekter
    } else if (stue) {
      // Varm glød fra peisen som blafrer litt, og noen gnister som stiger
      const f = 0.16 + 0.05 * Math.sin(G.t * 7.3) + 0.04 * Math.sin(G.t * 13.1 + 1);
      // Peisen står nede til venstre i bakgrunnsbildet (ca. x 60–150, y 70 % av høyden)
      const g = ctx.createRadialGradient(100, H * 0.7, 10, 100, H * 0.7, H * 0.6);
      g.addColorStop(0, `rgba(255,150,60,${f * 1.6})`); g.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      embers.slice(0, save.calm ? 6 : embers.length).forEach((e) => {
        e.y -= e.v * dt; e.life -= dt * 0.35;
        if (e.y < H * 0.5 || e.life < 0) { e.y = H * 0.72 - rnd(0, 30); e.x = rnd(60, 150); e.life = 1; }
        ctx.fillStyle = `rgba(255,${150 + Math.floor(80 * e.life)},80,${0.6 * e.life})`;
        ctx.beginPath(); ctx.arc(e.x + Math.sin(G.t * 2 + e.d) * 6, e.y, 1.6, 0, 7); ctx.fill();
      });
    } else {
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < n; i++) {
        const fl = flakes[i];
        fl.y += fl.s * dt * (save.calm ? 0.6 : 1);
        if (fl.y > H + 5) { fl.y = -5; fl.x = rnd(0, W); }
        ctx.beginPath(); ctx.arc(fl.x + Math.sin(G.t * 0.8 + fl.d) * 12, fl.y, fl.r, 0, 7); ctx.fill();
      }
    }
  }

  // ---------- Skjermer ----------
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("on", s.id === id));
    fitScreen();
  }
  function moreHint() {
    const el = document.querySelector(".screen.on");
    const more = !!el && el.id !== "sRead" && el.scrollHeight - el.clientHeight - el.scrollTop > 40;
    $("moreHint").classList.toggle("on", more);
  }
  function fitScreen() {
    const el = document.querySelector(".screen.on");
    if (!el || el.id === "sRead") return moreHint();
    const kids = [...el.children];
    kids.forEach((c) => (c.style.zoom = 1));
    const cs = getComputedStyle(el), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const need = el.scrollHeight;
    if (need > el.clientHeight + 1) kids.forEach((c) => (c.style.zoom = Math.max(0.6, (el.clientHeight - pad - 6) / (need - pad)).toFixed(3)));
    moreHint();
  }
  let toastTimer = 0;
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 1800); }
  function menuMusic() { G.scene = "ute"; G.bg = null; Lyd.song("meny"); }

  // ---------- Stemme ----------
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
  const canSpeak = () => "speechSynthesis" in window;
  const clean = (s) => String(s).replace(/[«»"]/g, "");

  // Én ytring med valgfri ordgrense-hendelse. Brukes både av leseren og av spørsmålene.
  let speechGen = 0;
  function stopSpeech() { speechGen++; if (canSpeak()) speechSynthesis.cancel(); Lyd.set({ duck: false }); }
  function say(text, { rate = 0.85, onWord, onStart, onEnd } = {}) {
    if (!canSpeak() || !text) { if (onEnd) onEnd(false); return; }
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    stopSpeech();
    const gen = speechGen, v = chosenVoice();
    const go = (tries) => {
      if (gen !== speechGen) return;
      const u = new SpeechSynthesisUtterance(clean(text));
      if (v) u.voice = v;
      u.lang = v ? v.lang : "nb-NO"; u.rate = rate;
      let started = false; const t0 = performance.now();
      u.onstart = () => { started = true; if (gen === speechGen && onStart) onStart(); };
      u.onboundary = (e) => { if (gen === speechGen && onWord && (e.name === "word" || !e.name)) onWord(e.charIndex); };
      u.onend = () => {
        if (gen !== speechGen) return;
        if (!started && performance.now() - t0 < 300 && tries < 2) { setTimeout(() => go(tries + 1), 200); return; }
        Lyd.set({ duck: false }); if (onEnd) onEnd(true);
      };
      u.onerror = (e) => {
        if (gen !== speechGen) return;
        if ((e.error === "interrupted" || e.error === "canceled") && tries < 2) { setTimeout(() => go(tries + 1), 200); return; }
        Lyd.set({ duck: false }); if (onEnd) onEnd(false);
      };
      Lyd.set({ duck: true });
      speechSynthesis.speak(u);
    };
    setTimeout(() => go(0), busy ? 150 : 0);
  }

  // ---------- Leseren ----------
  // R.pending er det neste som skal skje (neste ord, slutt på setningen, ny setning). Pause fryser tiden som er igjen.
  const R = { book: null, ci: 0, lvl: "lett", data: null, idx: 0, w: -1, words: [], spans: [], playing: true, pending: null,
    asked: new Set(), doneSent: new Set(), skipped: new Set(), right: 0, total: 0, candy: 0, ttsMode: "", ttsHeard: false, hop: null };
  const key = () => ckey(R.book, R.ci, R.lvl);
  const now = () => performance.now();
  const base = () => 60000 / wpm();
  // Lange ord får litt mer tid enn korte, og det blir en liten pause etter komma og punktum.
  function wordMs(word) {
    const L = word.replace(/[^\p{L}\p{N}]/gu, "").length;
    let ms = base() * Math.min(2.2, Math.max(0.55, (L + 2) / 7));
    if (/[,;:]»?$/.test(word)) ms += base() * 0.35;
    return ms;
  }
  const endPause = () => Math.min(1600, 500 + base() * 0.5);
  const ttsRate = () => Math.min(1.4, Math.max(0.5, wpm() / 150));
  // Under ca. 70 ord i minuttet leser stemmen ett og ett ord når Polka lander; ellers hele setningen med Polka på slep.
  const ttsWordByWord = () => wpm() < 70;

  function openChapter(b, ci, startIdx) {
    R.book = b; R.ci = ci; R.lvl = level();
    const ch = b.kapitler[ci];
    R.data = ch[R.lvl];
    if (startIdx == null) startIdx = save.pos[key()] || 0;
    R.asked = new Set(); R.doneSent = new Set(); R.skipped = new Set(); R.right = 0; R.total = 0; R.candy = 0;
    // Spørsmål før startpunktet regnes som tatt når man fortsetter der man slapp
    R.data.sporsmal.forEach((q, i) => { if (q.etter < startIdx) R.asked.add(i); });
    for (let i = 0; i < startIdx; i++) R.doneSent.add(i);
    G.state = "read"; G.scene = "stue";
    G.bg = { src: ch.bg, ute: ch.ute }; loadBg(ch.bg);
    if (b.kapitler[ci + 1]) loadBg(b.kapitler[ci + 1].bg);
    $("rTitle").textContent = b.tittel;
    $("rChap").textContent = b.short ? `Del ${ci + 1} av ${b.kapitler.length}` : `Kapittel ${ci + 1} av ${b.kapitler.length}: ${ch.tittel}`;
    setHeroImg($("cane"));
    syncTempo(); syncTts();
    show("sRead");
    Lyd.song(save.readMusic ? "les" : null);
    R.playing = true; syncPlay();
    startSentence(startIdx, true);
  }

  function startSentence(i, first) {
    stopSpeech();
    R.idx = i; R.w = -1; R.pending = null;
    save.pos[key()] = i; persist();
    const s = R.data.setninger[i];
    R.words = s.split(/\s+/).filter(Boolean);
    const box = $("sent");
    box.innerHTML = R.words.map((w, k) => `<span class="w" data-k="${k}">${esc(w)}</span>`).join(" ");
    R.spans = [...box.children];
    R.spans.forEach((sp) => (sp.onclick = (e) => { e.stopPropagation(); tapWord(+sp.dataset.k); }));
    box.classList.remove("out"); box.classList.add("in");
    fitSentence();
    requestAnimationFrame(() => box.classList.remove("in"));
    $("rBar").style.width = (100 * i) / R.data.setninger.length + "%";
    // Polka hopper rett til første ord i den nye setningen og venter der til lesingen begynner
    hopTo(0, first ? 0 : 260);
    R.pending = { at: now() + (first ? 900 : 320), fn: beginWords };
  }
  function beginWords() {
    if (ttsOn() && canSpeak() && !ttsWordByWord()) { speakSentenceFrom(0); return; }
    nextWord();
  }
  // Teksten krymper hvis setningen er for lang for kortet
  function fitSentence() {
    const card = $("sentCard"), box = $("sent");
    let fs = (R.lvl === "lett" ? 36 : 30) * (save.textSize || 1);
    box.style.setProperty("--fs", fs + "px");
    const room = () => card.clientHeight - 64;
    while (box.scrollHeight > room() && fs > 18) { fs -= 2; box.style.setProperty("--fs", fs + "px"); }
  }

  function nextWord() {
    if (R.w < R.words.length - 1) {
      goWord(R.w + 1);
      if (ttsOn() && canSpeak() && ttsWordByWord()) say(R.words[R.w], { rate: 0.8 });
      R.pending = { at: now() + wordMs(R.words[R.w]), fn: nextWord };
    } else endSentence();
  }
  function goWord(k) {
    if (k === R.w) return;
    const from = R.w;
    R.w = k;
    R.spans.forEach((sp, j) => { sp.classList.toggle("read", j < k); sp.classList.toggle("now", j === k); });
    // Første ord: Polka står allerede der, så ordet lyser bare opp uten et nytt hopp
    if (from === -1 && k === 0 && !R.hop) return;
    hopTo(k); SFX.hop();
  }
  function endSentence() {
    R.spans.forEach((sp) => { sp.classList.add("read"); sp.classList.remove("now"); });
    R.doneSent.add(R.idx); R.skipped.delete(R.idx);
    // Kommer det et spørsmål eller er kapittelet slutt, får siste setning stå litt. Ellers går vi rett videre.
    const stop = R.idx >= R.data.setninger.length - 1 || R.data.sporsmal.some((q, i) => q.etter === R.idx && !R.asked.has(i));
    R.pending = { at: now() + (stop ? endPause() : 80), fn: afterSentence };
  }
  function afterSentence() {
    R.pending = null;
    const qi = R.data.sporsmal.findIndex((q, i) => q.etter === R.idx && !R.asked.has(i));
    if (qi >= 0) { askQuestion(qi); return; }
    if (R.idx >= R.data.setninger.length - 1) { finishTale(); return; }
    $("sent").classList.add("out"); SFX.page();
    R.pending = { at: now() + 200, fn: () => startSentence(R.idx + 1) };
  }

  // «Les for meg»: stemmen leser resten av setningen, og Polka følger ordgrensene stemmen melder.
  // Melder ikke stemmen ordgrenser (noen stemmer gjør ikke det), styrer tidtakeren Polka i samme fart.
  function speakSentenceFrom(from) {
    const words = R.words.slice(from), starts = [];
    let pos = 0;
    words.forEach((w) => { starts.push(pos); pos += clean(w).length + 1; });
    const idx = R.idx;
    let ended = false;
    const finish = () => { if (ended || R.idx !== idx || G.state !== "read" || !R.playing) return; ended = true; goWord(R.words.length - 1); endSentence(); };
    R.ttsHeard = false; R.pending = null;
    say(words.join(" "), {
      rate: ttsRate(),
      onStart: () => {
        if (R.w < from) goWord(from);
        setTimeout(() => { if (!R.ttsHeard && R.idx === idx && G.state === "read" && R.playing && !R.pending) R.pending = { at: now() + wordMs(R.words[R.w] || ""), fn: nextWord }; }, 900);
      },
      onWord: (ci) => {
        R.ttsHeard = true;
        let k = 0; while (k + 1 < starts.length && starts[k + 1] <= ci) k++;
        if (from + k > R.w) goWord(from + k);
        // Siste ord er nådd: noen stemmer melder slutt sent, så vi går videre når ordet er ferdig lest uansett
        if (from + k === R.words.length - 1) {
          const ms = wordMs(R.words[R.words.length - 1]) * (wpm() / 150) / ttsRate() + 250;
          R.pending = { at: now() + ms, fn: finish };
        }
      },
      onEnd: (ok) => {
        if (R.idx !== idx || G.state !== "read" || !R.playing) return;
        if (!ok && !R.ttsHeard) { if (!R.pending) R.pending = { at: now() + 200, fn: nextWord }; return; }
        if (R.ttsHeard || R.w >= R.words.length - 1) finish();
      },
    });
  }

  function tapWord(k) {
    // Trykk på et ord: Polka hopper dit, ordet leses opp, og lesingen tar pause
    if (G.state !== "read") return;
    setPlaying(false);
    goWord(k);
    say(R.words[k], { rate: 0.8 });
  }
  function setPlaying(on) {
    if (R.playing === on) return;
    R.playing = on;
    if (!on) {
      stopSpeech();
      if (R.pending) R.pending.left = Math.max(0, R.pending.at - now());
    } else if (R.pending && R.pending.left != null) {
      R.pending.at = now() + R.pending.left; R.pending.left = null;
    } else if (!R.pending) {
      // Fortsett der Polka står (etter et trykk på et ord eller pause midt i stemmen)
      if (ttsOn() && canSpeak() && !ttsWordByWord() && R.w < R.words.length - 1) speakSentenceFrom(Math.max(0, R.w));
      else R.pending = { at: now() + 300, fn: R.w < 0 ? beginWords : nextWord };
    }
    syncPlay();
  }
  function syncPlay() { $("rPlay").innerHTML = R.playing ? ICON.pause + "Pause" : ICON.play + "Les"; }
  function syncTts() {
    const on = ttsOn(), b = $("rTts");
    b.innerHTML = (on ? ICON.soundOn : ICON.soundOff) + "Les for meg";
    b.classList.toggle("off", !on);
    b.setAttribute("aria-pressed", on);
  }
  // Glideren er logaritmisk: den sakte enden (10–60 ord/min), der elever som trenger mest hjelp ligger,
  // får mesteparten av plassen og kan finjusteres. Den raske enden opp til 200 er der for de som leser godt.
  const WPM_MIN = 10, WPM_MAX = 200;
  const posToWpm = (p) => { const w = WPM_MIN * Math.pow(WPM_MAX / WPM_MIN, p / 100); return w < 30 ? Math.round(w) : Math.round(w / 5) * 5; };
  const wpmToPos = (w) => (100 * Math.log(w / WPM_MIN)) / Math.log(WPM_MAX / WPM_MIN);
  function syncTempo() { $("tempo").value = wpmToPos(wpm()); $("tempoVal").textContent = wpm() + " ord/min"; }

  // ---------- Polka-hoppet ----------
  function wordPos(k) {
    const box = $("sent"), sp = R.spans[Math.max(0, k)];
    if (!sp) return { x: 20, y: 20 };
    const x = box.offsetLeft + sp.offsetLeft + (k < 0 ? -26 : sp.offsetWidth / 2);
    const y = box.offsetTop + sp.offsetTop - 50;
    return { x: x - 27, y };
  }
  let caneX = 20, caneY = 20, face = 1;
  function hopTo(k, dur) {
    const p = wordPos(k);
    const d = dur ?? Math.min(save.calm ? 420 : 320, base() * 0.45);
    if (!d) { caneX = p.x; caneY = p.y; R.hop = null; return; }
    const lineChange = Math.abs(p.y - caneY) > 10;
    if (Math.abs(p.x - caneX) > 2) face = p.x < caneX ? -1 : 1;
    R.hop = { x0: caneX, y0: caneY, x1: p.x, y1: p.y, t0: now(), dur: lineChange ? d * 1.4 : d, h: lineChange ? 46 : 26 };
  }
  function placeCane(snap) {
    if (snap && R.w >= -1 && R.spans.length) { const p = wordPos(Math.max(0, R.w)); caneX = p.x; caneY = p.y; R.hop = null; }
  }
  function drawCane(t) {
    let x = caneX, y = caneY, sx = 1, sy = 1;
    const h = R.hop;
    if (h) {
      const u = Math.min(1, (t - h.t0) / h.dur);
      x = h.x0 + (h.x1 - h.x0) * u;
      y = h.y0 + (h.y1 - h.y0) * u - h.h * 4 * u * (1 - u);
      sx = 0.94; sy = 1.08;
      if (u >= 1) { caneX = h.x1; caneY = h.y1; R.hop = null; R.land = t; }
    } else {
      // Liten «klem» når Polka lander, og et rolig pust mens den står
      const l = (t - (R.land || 0)) / 160;
      if (l < 1) { const k = Math.sin(l * Math.PI) * 0.12; sx = 1 + k; sy = 1 - k; }
      else if (!save.calm) y += Math.sin(t / 380) * 1.5;
    }
    $("cane").style.transform = `translate(${x}px, ${y}px) scale(${sx * face}, ${sy})`;
    $("cane").style.transformOrigin = "50% 100%";
  }

  // ---------- Spørsmål ----------
  let curQ = null;
  // Pepperkaker: riktig svar, forsøk, ferdig kapittel, og en stor bonus for hele boka (per kapittel i boka)
  const CANDY_RIGHT = 10, CANDY_TRY = 3, CANDY_DONE = 25, CANDY_BOOK = 25;
  const qSpeech = (q) => `${q.q} … Er det ${q.valg.slice(0, -1).join(", ")} eller ${q.valg[q.valg.length - 1]}?`;
  function askQuestion(qi) {
    stopSpeech();
    R.asked.add(qi);
    // Svaralternativene blandes hver gang, så riktig svar ikke alltid står på samme plass
    const q = R.data.sporsmal[qi], valg = q.valg.slice();
    for (let i = valg.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [valg[i], valg[j]] = [valg[j], valg[i]]; }
    curQ = { ...q, valg };
    G.state = "question";
    $("qtopic").textContent = `Spørsmål ${[...R.asked].length} av ${R.data.sporsmal.length}`;
    $("qtext").textContent = curQ.q;
    const box = $("answers"); box.innerHTML = "";
    curQ.valg.forEach((c) => {
      const b = document.createElement("button"); b.textContent = c; b.dataset.v = c;
      b.onclick = () => answer(b, c);
      box.appendChild(b);
    });
    $("qfeed").className = ""; $("qfeed").innerHTML = ""; $("qnext").style.display = "none"; $("candyPop").classList.remove("on");
    syncMute(); show("sQuestion");
    if (autoRead()) say(qSpeech(curQ));
  }
  function answer(btn, c) {
    const ok = c === curQ.a;
    R.total++;
    [...$("answers").children].forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === curQ.a) b.classList.add("right");
      else if (b !== btn) b.classList.add("faded");
    });
    const fb = $("qfeed");
    if (ok) {
      R.right++; R.candy += CANDY_RIGHT; save.candy += CANDY_RIGHT;
      SFX.right();
      const word = ["Riktig!", "Helt riktig!", "Godt lest!", "Flott!"][Math.floor(Math.random() * 4)];
      fb.className = "ok"; fb.innerHTML = `<b>${word}</b>${esc(curQ.ex)}`;
      candyPop(CANDY_RIGHT);
      if (autoRead()) say(`${word} ${curQ.ex}`);
    } else {
      btn.classList.add("wrong"); R.candy += CANDY_TRY; save.candy += CANDY_TRY;
      SFX.wrong();
      const head = ["Ikke helt.", "Godt forsøk!", "Ikke denne gangen."][Math.floor(Math.random() * 3)];
      fb.className = "no";
      fb.innerHTML = `<b>${head}</b>Svaret er <b style="display:inline;font-size:inherit">${esc(curQ.a)}</b>.<br>${esc(curQ.ex)}`;
      candyPop(CANDY_TRY);
      if (autoRead()) say(`${head} Svaret er ${curQ.a}. ${curQ.ex}`);
    }
    persist();
    $("qnext").style.display = "inline-flex";
    fitScreen();
  }
  function candyPop(n) {
    const el = $("candyPop");
    el.querySelector("span").textContent = `+${n}`;
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    SFX.coin();
  }
  function syncMute() {
    const on = autoRead(), b = $("qmute");
    b.innerHTML = (on ? ICON.soundOn : ICON.soundOff) + (on ? "Stemme på" : "Stemme av");
    b.classList.toggle("off", !on);
  }
  $("qnext").onclick = () => {
    if (G.state !== "question") return;
    stopSpeech();
    G.state = "read"; show("sRead");
    afterSentence();
  };
  $("speak").onclick = () => curQ && say(qSpeech(curQ));
  $("qmute").onclick = () => { save.read = !autoRead(); persist(); syncMute(); if (!save.read) stopSpeech(); else if (curQ) say(qSpeech(curQ)); };

  // ---------- Ferdig ----------
  function finishTale() {
    stopSpeech();
    G.state = "done";
    const words = [...R.doneSent].reduce((n, i) => n + R.data.setninger[i].split(/\s+/).length, 0);
    // Har eleven hoppet over mer enn halve kapittelet, regnes det ikke som lest og gir ingen fullføringsbonus
    const skippedMuch = R.skipped.size * 2 > R.data.setninger.length;
    if (!skippedMuch) {
      R.candy += CANDY_DONE; save.candy += CANDY_DONE; save.tales++;
      const prev = save.done[key()];
      save.done[key()] = prev && prev.right > R.right ? prev : { right: R.right, total: R.total };
      // Fartshistorikk til diagrammet under Fremgang
      save.hist.push({ t: Date.now(), g: save.grade, w: wpm(), r: R.right, n: R.total });
      if (save.hist.length > 400) save.hist.splice(0, save.hist.length - 400);
    }
    save.words += words;
    delete save.pos[key()];
    // Hele boka lest på dette nivået for første gang: stor bonus
    const b = R.book, bk = b.id + ":" + R.lvl;
    let bonus = 0;
    if (!skippedMuch && !b.short && !save.bookDone[bk] && bookDoneCount(b, R.lvl) === b.kapitler.length) {
      bonus = CANDY_BOOK * b.kapitler.length; save.bookDone[bk] = true;
      R.candy += bonus; save.candy += bonus;
    }
    persist();
    $("rBar").style.width = "100%";
    setHeroImg($("doneHero"), true);
    const last = R.ci >= b.kapitler.length - 1;
    $("doneTitle").textContent = b.short ? (last ? "Eventyret er ferdig!" : `Del ${R.ci + 1} er ferdig!`) : bonus || last ? "Boka er ferdig!" : "Kapittelet er ferdig!";
    $("doneName").textContent = b.short ? `${b.tittel}, del ${R.ci + 1} av ${b.kapitler.length}` : `${b.tittel}, kapittel ${R.ci + 1}`;
    $("doneBonus").style.display = bonus ? "" : "none";
    $("doneBonus").innerHTML = `<img src="assets/stjerne.png" alt=""><span>Du har lest hele boka!<br>Bonus: <b>${bonus}</b> pepperkaker</span>`;
    $("nextTale").textContent = b.short ? (last ? "Nytt eventyr" : `Les del ${R.ci + 2}`) : last ? "Velg ny bok" : "Neste kapittel";
    $("doneWords").textContent = words;
    $("doneRight").textContent = R.right; $("doneTotal").textContent = R.total;
    $("doneCandy").textContent = R.candy;
    $("doneWallet").textContent = `Nå har du ${save.candy} pepperkaker.`;
    // Forslag til ny fart: alt riktig → litt fortere, mange feil → litt saktere
    const tip = $("doneTip");
    if (skippedMuch) {
      tip.textContent = "Du hoppet over mange setninger. Les hele kapittelet for å få stjerne og pepperkaker for å bli ferdig.";
    } else if (R.total && R.right === R.total && wpm() < 200) {
      tip.innerHTML = `Du svarte riktig på alt! Vil du prøve å lese litt fortere?<br><button class="green" id="tipBtn">Fortere (${wpm() + 10} ord/min)</button>`;
      $("tipBtn").onclick = () => { setWpm(wpm() + 10); tip.textContent = `Polka hopper nå ${wpm()} ord i minuttet.`; };
    } else if (R.total >= 2 && R.right * 4 >= R.total * 3 && wpm() < 200) {
      // De fleste riktige: et lite steg opp, så eleven får kjenne at det går fortere
      tip.innerHTML = `Godt lest! Vil du prøve å lese bitte litt fortere?<br><button class="green" id="tipBtn">Litt fortere (${wpm() + 5} ord/min)</button>`;
      $("tipBtn").onclick = () => { setWpm(wpm() + 5); tip.textContent = `Polka hopper nå ${wpm()} ord i minuttet.`; };
    } else if (R.total && R.right * 2 < R.total && wpm() > 20) {
      tip.innerHTML = `Tips: Når Polka hopper litt saktere, er det lettere å huske hva som skjer.<br><button class="green" id="tipBtn">Saktere (${wpm() - 10} ord/min)</button>`;
      $("tipBtn").onclick = () => { setWpm(wpm() - 10); tip.textContent = `Polka hopper nå ${wpm()} ord i minuttet.`; };
    } else tip.textContent = `Polka hoppet ${wpm()} ord i minuttet. Du kan endre farten med glideren nederst når du leser.`;
    show("sDone");
    SFX.done();
    const bg = G.bg; menuMusic(); G.scene = "stue"; G.bg = bg;
  }
  function setWpm(v) { save.wpm[gk()] = Math.max(WPM_MIN, Math.min(WPM_MAX, v < 30 ? Math.round(v) : Math.round(v / 5) * 5)); persist(); syncTempo(); }

  // ---------- Menyer ----------
  function buildGrades() {
    const g = $("grades"); g.innerHTML = "";
    for (let i = 1; i <= 7; i++) {
      const b = document.createElement("button"); b.textContent = i;
      b.classList.toggle("sel", save.grade === i);
      b.onclick = () => { save.grade = i; persist(); buildGrades(); };
      g.appendChild(b);
    }
    $("startCandy").textContent = save.candy;
    const cheapest = SKINS.filter((s) => !save.owned.includes(s.id)).reduce((m, s) => Math.min(m, s.price), Infinity);
    $("shopBtn").classList.toggle("afford", save.candy >= cheapest);
    $("shopLine").textContent = save.candy >= cheapest ? "Du har nok til en ny figur!" : "Kjøp nye figurer for pepperkakene dine";
    $("bestLine").textContent = save.tales ? `Du har lest ${save.tales} kapitler og eventyr, til sammen ${save.words} ord. Lesefart: ${wpm()} ord/min.` : `Lesefart for ${save.grade}. trinn: ${wpm()} ord i minuttet.`;
    setHeroImg($("heroBig"));
  }
  function buildBooks() {
    [...$("levels").children].forEach((b) => {
      b.classList.toggle("sel", b.dataset.l === level());
      b.onclick = () => { save.lvl[gk()] = b.dataset.l; persist(); buildBooks(); };
    });
    $("bookList").innerHTML = ""; $("taleList").innerHTML = "";
    BOOKS.forEach((b) => $(b.short ? "taleList" : "bookList").appendChild(bookCard(b)));
    $("bookHead").style.display = $("bookList").children.length ? "" : "none";
    $("taleHead").style.display = $("taleList").children.length ? "" : "none";
  }
  function bookCard(b) {
    const l = level(), n = b.kapitler.length;
    const el = document.createElement("button"); el.className = "book";
    let badge = "", meta, resume;
    if (b.short) {
      const mins = Math.max(1, Math.round(Math.max(...b.kapitler.map((k) => countWords(k[l]))) / wpm()));
      badge = ["lett", "vanlig"].map((x) => (allDone(b, x) ? '<img src="assets/stjerne.png" alt="Lest">' : "")).join("");
      const done = bookDoneCount(b, l);
      meta = done && done < n ? `Del ${done + 1} av ${n} neste` : `${n} deler, ca. ${mins} min hver`;
      resume = b.kapitler.some((_, i) => save.pos[ckey(b, i, l)]) || (done > 0 && done < n);
    } else {
      const done = bookDoneCount(b, l);
      if (save.bookDone[b.id + ":" + l]) badge = '<img src="assets/stjerne.png" alt="Lest">';
      meta = done ? `${done} av ${n} kapitler lest` : `${n} kapitler`;
      resume = b.kapitler.some((_, i) => save.pos[ckey(b, i, l)]);
    }
    el.innerHTML = `<span class="cover${b.short ? "" : " tall"}" style="background-image:url('${coverOf(b)}'), linear-gradient(160deg, #3c6e5a, #1f3d4a)"></span>${badge ? `<span class="badge">${badge}</span>` : ""}${resume ? '<span class="resume">Fortsett</span>' : ""}<b>${esc(b.tittel)}</b><span class="meta">${meta}</span>`;
    el.onclick = () => (b.short ? openChapter(b, nextPart(b, l)) : openBook(b));
    return el;
  }
  // Kapittellista for én bok. Hvert kapittel tar ca. 2 minutter å lese.
  function openBook(b) {
    const l = level(), n = b.kapitler.length, done = bookDoneCount(b, l);
    $("chTitle").textContent = b.tittel;
    $("chSource").textContent = b.kilde || "";
    $("chBonus").innerHTML = save.bookDone[b.id + ":" + l]
      ? '<img src="assets/stjerne.png" alt="">Du har lest hele boka!'
      : `<img src="assets/pepperkake.png" alt=""><span>Les alle kapitlene og få <b>${CANDY_BOOK * n}</b> ekstra pepperkaker! (${done} av ${n})</span>`;
    const list = $("chList"); list.innerHTML = "";
    const firstOpen = b.kapitler.findIndex((_, i) => !save.done[ckey(b, i, l)]);
    b.kapitler.forEach((k, i) => {
      const words = k[l].setninger.join(" ").split(/\s+/).length;
      const isDone = !!save.done[ckey(b, i, l)], pos = save.pos[ckey(b, i, l)];
      const el = document.createElement("button");
      el.className = "chap" + (isDone ? " done" : "") + (i === firstOpen ? " next" : "");
      el.innerHTML = `<span class="num">${isDone ? '<img src="assets/stjerne.png" alt="Lest">' : i + 1}</span><span class="ct"><b>${esc(k.tittel)}</b><span>${pos ? "Fortsett der du slapp" : `ca. ${Math.max(1, Math.round(words / wpm()))} min`}</span></span>`;
      el.onclick = () => openChapter(b, i);
      list.appendChild(el);
    });
    show("sChapters");
    const nx = list.querySelector(".next");
    if (nx) nx.scrollIntoView({ block: "nearest" });
  }
  function shopStatus(s) {
    if (save.owned.includes(s.id)) return save.skin === s.id ? "Valgt" : "Velg";
    return save.candy >= s.price ? "buy" : "need";
  }
  function buildShop() {
    $("shopCandy").textContent = save.candy;
    const list = $("shopList"); list.innerHTML = "";
    let head = -1;
    SKINS.forEach((s) => {
      const g = s.group || 0;
      if (g !== head) { head = g; const h = document.createElement("div"); h.className = "shopHead"; h.textContent = g ? "Julevenner" : "Polkagriser"; list.appendChild(h); }
      const st = shopStatus(s), owned = save.owned.includes(s.id);
      const d = document.createElement("div");
      d.className = "skin" + (save.skin === s.id ? " sel" : "") + (st === "buy" ? " can" : "") + (st === "need" ? " locked" : "");
      const price = `<span class="price"><img src="assets/pepperkake.png" alt="">${s.price}</span>`;
      d.innerHTML = `<img src="${skinSrc(s)}" style="filter:${skinFilter(s)}" alt=""><div>${esc(s.name)}</div>` +
        (owned ? `<div class="small">${st}</div>` : st === "buy" ? `${price}<div class="buy">Kjøp</div>` : `${price}<div class="need">Mangler ${s.price - save.candy}</div>`);
      d.onclick = () => {
        if (owned) { save.skin = s.id; }
        else if (save.candy >= s.price) { save.candy -= s.price; save.owned.push(s.id); save.skin = s.id; SFX.right(); toast(`Du kjøpte ${s.name}!`); }
        else { toast(`Du trenger ${s.price - save.candy} pepperkaker til`); return; }
        persist(); buildShop();
      };
      list.appendChild(d);
    });
  }
  function buildStats() {
    const list = $("statList");
    let html = speedChart() + `<div class="topic">Kapitler og eventyr lest<span class="meta">${save.tales}</span></div><div class="topic">Ord lest<span class="meta">${save.words}</span></div><div class="topic">Lesefart (${save.grade}. trinn)<span class="meta">${wpm()} ord/min</span></div>`;
    BOOKS.forEach((b) => {
      let meta;
      if (b.short) {
        const f = (l, name) => {
          const d = b.kapitler.map((_, i) => save.done[ckey(b, i, l)]);
          if (d.every(Boolean)) return `${name} ${d.reduce((s, x) => s + x.right, 0)}/${d.reduce((s, x) => s + x.total, 0)}`;
          return d.some(Boolean) ? `${name} del ${d.filter(Boolean).length}/${d.length}` : "";
        };
        meta = [f("lett", "Lett"), f("vanlig", "Vanlig")].filter(Boolean).join(" · ") || "Ikke lest";
      } else {
        const n = b.kapitler.length, a = bookDoneCount(b, "lett"), v = bookDoneCount(b, "vanlig");
        meta = [a ? `Lett ${a}/${n}` : "", v ? `Vanlig ${v}/${n}` : ""].filter(Boolean).join(" · ") || "Ikke lest";
      }
      html += `<div class="topic">${esc(b.tittel)}<span class="meta">${meta}</span></div>`;
    });
    list.innerHTML = html;
  }
  // Fartsdiagram: lesefarten for hvert lest kapittel på dette trinnet, så eleven ser at det går fortere
  function speedChart() {
    const pts = save.hist.filter((h) => h.g === save.grade).slice(-30);
    if (pts.length < 2) return `<div class="speed"><b>Lesefarten din</b><span>Når du har lest noen kapitler, ser du her hvordan farten din vokser.</span></div>`;
    const Wd = 300, Hd = 110, pad = 16;
    const lo = Math.min(...pts.map((p) => p.w)), hi = Math.max(...pts.map((p) => p.w));
    const min = Math.max(0, lo - 10), max = hi + 10;
    const x = (i) => pad + (i * (Wd - 2 * pad)) / (pts.length - 1);
    const y = (w) => Hd - pad - ((w - min) * (Hd - 2 * pad)) / (max - min);
    const line = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.w).toFixed(1)}`).join(" ");
    const dots = pts.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.w).toFixed(1)}" r="4" fill="${p.n && p.r === p.n ? "#e8b730" : "#c0392b"}"/>`).join("");
    const first = pts[0].w, now = pts[pts.length - 1].w, up = now - first;
    const msg = up > 0 ? `Du leser <b>${up}</b> ord i minuttet fortere enn da du startet!` : "Du holder farten jevnt. Prøv litt fortere når det føles lett!";
    return `<div class="speed"><b>Lesefarten din</b><svg viewBox="0 0 ${Wd} ${Hd}" role="img" aria-label="Lesefart fra ${first} til ${now} ord i minuttet">` +
      `<polyline points="${line}" fill="none" stroke="#c0392b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${dots}` +
      `<text x="${pad}" y="12" font-size="11" fill="#9c867b">${max} ord/min</text><text x="${pad}" y="${Hd - 2}" font-size="11" fill="#9c867b">${min}</text></svg>` +
      `<span>${msg} (${first} → ${now} ord/min)</span></div>`;
  }
  let settingsReturn = "sStart";
  function openSettings(from) {
    settingsReturn = from;
    if (from === "sRead") setPlaying(false);
    $("optFire").checked = save.fire; $("volFire").value = save.fireVol;
    $("optMusic").checked = save.music; $("volMusic").value = save.musicVol; $("optReadMusic").checked = save.readMusic;
    $("optSfx").checked = save.sfx; $("volSfx").value = save.sfxVol; $("optHop").checked = save.hop;
    $("textSize").value = save.textSize; $("optRead").checked = autoRead(); $("optCalm").checked = save.calm;
    loadVoices();
    show("sSettings");
  }
  function syncIcons() { soundSettings(); document.body.classList.toggle("calm", save.calm); }

  // ---------- Knapper ----------
  $("playBtn").innerHTML = ICON.book + "Les";
  $("speak").innerHTML = ICON.soundOn + "Les opp";
  $("playBtn").onclick = () => { buildBooks(); show("sBooks"); };
  $("booksBack").onclick = () => { buildGrades(); show("sStart"); };
  $("rBack").onclick = () => { stopSpeech(); R.pending = null; G.state = "menu"; menuMusic(); if (R.book.short) { buildBooks(); show("sBooks"); } else openBook(R.book); };
  $("rPlay").onclick = () => setPlaying(!R.playing);
  $("rPrev").onclick = () => { if (R.idx > 0) { R.playing = true; syncPlay(); startSentence(R.idx - 1); } else { R.playing = true; syncPlay(); startSentence(0); } };
  // Neste setning: går samme vei som når setningen er lest ferdig, så spørsmål etter setningen fortsatt kommer.
  // Setninger man hopper over, teller ikke som lest.
  $("rNext").onclick = () => {
    if (G.state !== "read" || R.idx >= R.data.setninger.length - 1) return;
    if (!R.doneSent.has(R.idx)) R.skipped.add(R.idx);
    stopSpeech(); R.pending = null; R.playing = true; syncPlay();
    afterSentence();
  };
  $("rTts").onclick = () => {
    save.tts[gk()] = !ttsOn(); persist(); syncTts();
    if (!ttsOn()) stopSpeech();
    if (R.playing && G.state === "read") { R.pending = null; stopSpeech(); setPlaying(false); setPlaying(true); }
  };
  $("rSettings").onclick = () => openSettings("sRead");
  // Fartsglideren er alltid synlig. Ny fart gjelder fra neste ord; tiden som er igjen på dette ordet skaleres.
  $("tempo").oninput = (e) => {
    const old = wpm();
    save.wpm[gk()] = posToWpm(+e.target.value); $("tempoVal").textContent = wpm() + " ord/min";
    if (R.pending && R.pending.fn === nextWord && R.pending.left == null) R.pending.at = now() + Math.max(0, R.pending.at - now()) * (old / wpm());
  };
  $("tempo").onchange = () => {
    persist();
    // Med «Les for meg» på hele setninger starter stemmen på nytt fra ordet Polka står på, i ny fart
    if (ttsOn() && R.playing && G.state === "read" && !ttsWordByWord() && R.w >= 0 && R.w < R.words.length - 1) { R.pending = null; speakSentenceFrom(R.w); }
  };
  $("nextTale").onclick = () => {
    const b = R.book;
    if (b.kapitler[R.ci + 1]) { openChapter(b, R.ci + 1, 0); return; }
    if (!b.short) { menuMusic(); buildBooks(); show("sBooks"); return; }
    const shorts = BOOKS.filter((x) => x.short), i = shorts.indexOf(b);
    const free = (x) => !allDone(x, level());
    const next = shorts.find((x, k) => k > i && free(x)) || shorts.find(free);
    if (next) openChapter(next, nextPart(next, level())); else { menuMusic(); buildBooks(); show("sBooks"); }
  };
  $("againBtn2").onclick = () => openChapter(R.book, R.ci, 0);
  $("chBack").onclick = () => { buildBooks(); show("sBooks"); };
  $("menuBtn").onclick = () => { G.state = "menu"; menuMusic(); buildGrades(); show("sStart"); };
  $("shopBtn").onclick = () => { buildShop(); show("sShop"); };
  $("shopBack").onclick = () => { buildGrades(); show("sStart"); };
  $("statsBtn").onclick = () => { buildStats(); show("sStats"); };
  $("statsBack").onclick = () => { buildGrades(); show("sStart"); };
  $("statsReset").onclick = () => { if (confirm("Vil du slette fremgangen (leste eventyr og ord) på denne maskinen? Pepperkaker og figurer beholdes.")) { save.done = {}; save.pos = {}; save.words = 0; save.tales = 0; persist(); buildStats(); } };
  $("infoBtn").onclick = () => show("sInfo");
  $("infoBack").onclick = () => show("sSettings");
  $("settingsBtn").onclick = () => openSettings("sStart");
  $("settingsBack").onclick = () => {
    if (settingsReturn === "sRead") { show("sRead"); fitSentence(); placeCane(true); syncTempo(); }
    else { buildGrades(); show(settingsReturn); }
  };
  const bindVol = (id, k, flag) => {
    $(id).oninput = (e) => { save[k] = +e.target.value; if (save[k] > 0) { save[flag] = true; $("opt" + flag[0].toUpperCase() + flag.slice(1)).checked = true; } soundSettings(); };
    $(id).onchange = () => persist();
  };
  bindVol("volFire", "fireVol", "fire"); bindVol("volMusic", "musicVol", "music"); bindVol("volSfx", "sfxVol", "sfx");
  $("optFire").onchange = (e) => { save.fire = e.target.checked; persist(); syncIcons(); };
  $("optMusic").onchange = (e) => { save.music = e.target.checked; persist(); syncIcons(); };
  $("optReadMusic").onchange = (e) => { save.readMusic = e.target.checked; persist(); };
  $("optSfx").onchange = (e) => { save.sfx = e.target.checked; persist(); syncIcons(); };
  $("optHop").onchange = (e) => { save.hop = e.target.checked; persist(); syncIcons(); };
  $("textSize").onchange = (e) => { save.textSize = +e.target.value; persist(); };
  $("optRead").onchange = (e) => { save.read = e.target.checked; persist(); };
  $("optCalm").onchange = (e) => { save.calm = e.target.checked; persist(); syncIcons(); };
  $("optVoice").onchange = (e) => { save.voice = e.target.value; persist(); };
  $("voiceTest").onclick = () => { save.voice = $("optVoice").value; persist(); say("Hei! Jeg heter Polka. Skal vi lese et juleeventyr?"); };

  // Tastatur på leseskjermen: mellomrom = pause, piler = forrige/neste setning, + og − = fart
  document.addEventListener("keydown", (e) => {
    if (G.state !== "read" || e.target.closest("input, select")) return;
    if (e.key === " ") { e.preventDefault(); setPlaying(!R.playing); }
    else if (e.key === "ArrowLeft") $("rPrev").click();
    else if (e.key === "ArrowRight") $("rNext").click();
    else if (e.key === "+" || e.key === "ArrowUp") { setWpm(wpm() + 5); }
    else if (e.key === "-" || e.key === "ArrowDown") { setWpm(wpm() - 5); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && G.state === "read") { setPlaying(false); } });
  document.addEventListener("click", (e) => { if (e.target.closest("button") && !e.target.closest("#answers")) SFX.click(); });
  // Bokhylla og kapittellista lukkes bare med Tilbake-knappen, så et bomtrykk ved siden av ikke sender barnet ut av menyen
  const outsideBack = { sShop: "shopBack", sStats: "statsBack", sInfo: "infoBack", sSettings: "settingsBack" };
  Object.entries(outsideBack).forEach(([scr, btn]) => $(scr).addEventListener("click", (e) => { if (e.target === e.currentTarget) $(btn).click(); }));
  document.querySelectorAll(".screen").forEach((s) => s.addEventListener("scroll", moreHint, { passive: true }));
  $("moreHint").onclick = () => { const el = document.querySelector(".screen.on"); if (el) el.scrollBy({ top: el.clientHeight * 0.7, behavior: "smooth" }); };

  // Klikk-og-dra for å bla i menyene med mus (samme som Sukkerkick)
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

  // ---------- Hovedløkke ----------
  let last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; G.t += dt;
    if (G.state === "read") {
      if (R.playing && R.pending && R.pending.left == null && t >= R.pending.at) { const f = R.pending.fn; R.pending = null; f(); }
      drawCane(t);
    }
    draw(dt);
    requestAnimationFrame(loop);
  }
  buildGrades(); syncIcons(); fitScreen();
  if (canSpeak()) { loadVoices(); speechSynthesis.addEventListener("voiceschanged", loadVoices); }
  window.addEventListener("load", fitScreen);
  if (document.fonts) document.fonts.ready.then(fitScreen);
  Lyd.song("meny");
  requestAnimationFrame(loop);

  window.Polka = { R, G, save, openChapter, openBook, BOOKS };
})();
