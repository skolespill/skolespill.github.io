/* Polkahopp: lyd. Peisknitring (ambient), spilledåse med gamle julesanger og små lydeffekter.
   Alt lages i nettleseren med Web Audio, men egne filer kan legges inn:
   - assets/lyd/peis.mp3   → brukes i stedet for den genererte peisknitringen (spilles i loop)
   - assets/musikk/musikk.json  {"meny": ["a.mp3"], "les": ["b.mp3"]} → egne sanger i stedet for spilledåsen
   Sangene i spilledåsen er gamle og fri for opphavsrett (Jingle Bells, Stille natt, Deck the Halls,
   We Wish You a Merry Christmas). */
(function () {
  "use strict";
  let ac = null, master, musicBus, sfxBus, fireBus, verb;
  const st = { music: true, sfx: true, fire: true, hop: false, calm: false, musicVol: 30, sfxVol: 40, fireVol: 35, duck: false, paused: false };
  let song = null; // "meny" | "les" | null
  let fileFire = null, files = null, curFile = null;

  function init() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.connect(ac.destination);
    musicBus = ac.createGain(); sfxBus = ac.createGain(); fireBus = ac.createGain();
    // Liten romklang til spilledåsen
    verb = ac.createConvolver(); verb.buffer = impulse(2.2);
    const wet = ac.createGain(); wet.gain.value = 0.35;
    musicBus.connect(master); musicBus.connect(verb); verb.connect(wet); wet.connect(master);
    sfxBus.connect(master); fireBus.connect(master);
    apply(true);
    loadFiles();
    startFire();
    startMusic();
  }

  function impulse(sec) {
    const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    return b;
  }

  const vol = (v) => Math.pow(v / 100, 1.6);
  function apply(now) {
    if (!ac) return;
    const t = ac.currentTime, k = now ? 0.01 : 0.4;
    const calm = st.calm ? 0.75 : 1;
    const duck = st.duck ? 0.35 : 1;
    const music = st.music && song && !st.paused ? vol(st.musicVol) * 0.9 * calm * duck : 0;
    const fire = st.fire && !st.paused ? vol(st.fireVol) * (st.duck ? 0.6 : 1) : 0;
    musicBus.gain.setTargetAtTime(music, t, k);
    fireBus.gain.setTargetAtTime(fire, t, k);
    sfxBus.gain.setTargetAtTime(st.sfx ? vol(st.sfxVol) * calm : 0, t, 0.01);
    if (fileFire) fileFire.volume = Math.min(1, fire * 1.2);
    if (curFile) curFile.volume = Math.min(1, music * 1.3);
  }

  // ---------- Egne filer ----------
  function loadFiles() {
    const a = new Audio("assets/lyd/peis.mp3");
    a.loop = true; a.preload = "auto";
    a.addEventListener("canplaythrough", () => { if (fileFire) return; fileFire = a; stopSynthFire(); apply(true); if (st.fire) a.play().catch(() => {}); }, { once: true });
    a.addEventListener("error", () => {}, { once: true });
    a.load();
    fetch("assets/musikk/musikk.json").then((r) => (r.ok ? r.json() : null)).then((j) => { files = j; syncSong(); }).catch(() => {});
  }

  // ---------- Peisknitring ----------
  let fireNodes = [], crackleTimer = 0;
  function startFire() {
    if (fileFire) return;
    // Lav dur fra flammene: brun støy gjennom et lavpassfilter
    const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
    const g = ac.createGain(); g.gain.value = 0.5;
    // Flammene puster litt: langsom LFO på volumet
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.17; lg.gain.value = 0.18;
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
    src.connect(lp); lp.connect(g); g.connect(fireBus); src.start();
    fireNodes = [src, lfo];
    const crackle = () => {
      if (!ac || fileFire) return;
      if (st.fire && !st.paused && ac.state === "running") {
        const t = ac.currentTime + 0.02;
        const pop = Math.random() < 0.08;
        const k = pop ? 1 : 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < k; i++) click(t + i * (0.01 + Math.random() * 0.03), pop ? 0.5 : 0.08 + Math.random() * 0.18, pop);
      }
      crackleTimer = setTimeout(crackle, 40 + Math.random() * (Math.random() < 0.3 ? 900 : 260));
    };
    crackle();
  }
  function stopSynthFire() { fireNodes.forEach((n) => { try { n.stop(); } catch { /* */ } }); fireNodes = []; clearTimeout(crackleTimer); }
  function click(t, v, pop) {
    const len = pop ? 0.05 : 0.004 + Math.random() * 0.012;
    const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, pop ? 4 : 2);
    const s = ac.createBufferSource(); s.buffer = b;
    const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = pop ? 900 + Math.random() * 600 : 1800 + Math.random() * 4200; f.Q.value = 0.8;
    const g = ac.createGain(); g.gain.value = v;
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    s.connect(f); f.connect(g);
    if (p) { p.pan.value = Math.random() * 0.8 - 0.4; g.connect(p); p.connect(fireBus); } else g.connect(fireBus);
    s.start(t);
  }

  // ---------- Spilledåse ----------
  // [midi, slag]. Alle sangene er gamle og fri for opphavsrett.
  const SONGS = [
    { name: "Jingle Bells", bpm: 112, notes: [
      [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],
      [65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],
      [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],
      [65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]] },
    { name: "Stille natt", bpm: 84, notes: [
      [67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],
      [69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],
      [69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],
      [74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1],[67,1],[64,1],[67,1.5],[65,.5],[62,1],[60,6]] },
    { name: "Deck the Halls", bpm: 120, notes: [
      [67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2],
      [67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2]] },
    { name: "We Wish You a Merry Christmas", bpm: 116, notes: [
      [60,1],[65,1],[65,.5],[67,.5],[65,.5],[64,.5],[62,1],[62,1],[62,1],[67,1],[67,.5],[69,.5],[67,.5],[65,.5],[64,1],[60,1],[60,1],
      [69,1],[69,.5],[70,.5],[69,.5],[67,.5],[65,1],[62,1],[60,.5],[60,.5],[62,1],[67,1],[64,1],[65,3]] },
  ];
  let musicTimer = 0, nextT = 0, queue = [], lastSong = -1;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function box(f, t, dur, v) {
    // Spilledåse: ren sinustone + litt «klokke» i overtonen, rask anslag og lang hale
    [[1, 1], [2.0, 0.25], [3.01, 0.08]].forEach(([mul, amp]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * amp, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, dur * 1.6) / mul);
      o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 3);
    });
  }
  function startMusic() {
    clearInterval(musicTimer);
    musicTimer = setInterval(scheduleMusic, 120);
  }
  function scheduleMusic() {
    if (!ac || ac.state !== "running") return;
    if (!song || curFile || !st.music || st.paused) { queue = []; nextT = 0; return; }
    const now = ac.currentTime;
    if (nextT < now) nextT = now + 0.2;
    while (nextT < now + 0.6) {
      if (!queue.length) {
        let i; do { i = Math.floor(Math.random() * SONGS.length); } while (i === lastSong && SONGS.length > 1);
        lastSong = i;
        const s = SONGS[i], beat = 60 / (s.bpm * (st.calm ? 0.85 : 1));
        queue = s.notes.map(([m, b]) => ({ m: m + 12, d: b * beat }));
        queue.push({ m: 0, d: beat * 4 }); // pause mellom sangene
      }
      const n = queue.shift();
      if (n.m) box(hz(n.m), nextT, n.d, 0.16);
      nextT += n.d;
    }
  }
  function syncSong() {
    const list = files && song && files[song];
    if (list && list.length) {
      if (curFile && curFile.dataset.song === song) return;
      if (curFile) curFile.pause();
      const a = new Audio("assets/musikk/" + list[Math.floor(Math.random() * list.length)]);
      a.dataset.song = song; a.volume = 0;
      a.addEventListener("ended", () => { curFile = null; syncSong(); });
      curFile = a; if (st.music) a.play().catch(() => {});
    } else if (curFile) { curFile.pause(); curFile = null; }
    apply();
  }

  // ---------- Lydeffekter ----------
  function tone(f, t, dur, v, type = "sine", slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function bells(t, v) {
    // Små sledebjeller: korte, høye toner med litt tilfeldig tonehøyde
    for (let i = 0; i < 6; i++) tone(2400 + Math.random() * 900, t + i * 0.05 + Math.random() * 0.02, 0.18, v * (0.5 + Math.random() * 0.5), "triangle");
  }
  const jitter = () => 1 + (Math.random() - 0.5) * 0.06;
  const SFX = {
    click() { const t = ac.currentTime; tone(880 * jitter(), t, 0.06, 0.08, "triangle"); },
    hop() { if (!st.hop) return; const t = ac.currentTime; tone(520 * jitter(), t, 0.12, 0.06, "sine", 780); },
    page() { const t = ac.currentTime; tone(1568, t, 0.5, 0.05); tone(2093, t + 0.06, 0.6, 0.04); },
    right() { const t = ac.currentTime; [72, 76, 79, 84].forEach((m, i) => tone(hz(m), t + i * 0.08, 0.5, 0.12, "triangle")); bells(t + 0.2, 0.05); },
    wrong() { const t = ac.currentTime; tone(hz(67), t, 0.25, 0.1, "triangle"); tone(hz(64), t + 0.16, 0.4, 0.1, "triangle"); },
    coin() { const t = ac.currentTime; tone(hz(88) * jitter(), t, 0.25, 0.07, "triangle"); tone(hz(93), t + 0.07, 0.35, 0.07, "triangle"); },
    done() { const t = ac.currentTime; bells(t, 0.07); [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => tone(hz(m + 12), t + i * 0.09, 0.7, 0.1, "triangle")); bells(t + 0.6, 0.06); },
  };

  window.Lyd = {
    init,
    set(o) {
      const songWas = song;
      Object.assign(st, o);
      if (!ac) return;
      apply();
      if ("fire" in o || "paused" in o) {
        if (fileFire) { if (st.fire && !st.paused) fileFire.play().catch(() => {}); else fileFire.pause(); }
      }
      if (songWas !== song) syncSong();
    },
    song(name) { if (song === name) return; song = name; if (ac) { queue = []; syncSong(); apply(); } },
    sfx(name) { if (ac && st.sfx && SFX[name]) { if (ac.state === "suspended") ac.resume(); SFX[name](); } },
  };
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    if (document.hidden) { ac.suspend(); if (fileFire) fileFire.pause(); if (curFile) curFile.pause(); }
    else { ac.resume(); if (fileFire && st.fire) fileFire.play().catch(() => {}); if (curFile && st.music) curFile.play().catch(() => {}); }
  });
})();
