/* Musikk og lydeffekter for Sukkerkick. Alt lages i nettleseren med Web Audio, ingen lydfiler.

   Musikk: hver sang har et fast hovedtema (samme frø hver gang, så sangen kjennes igjen), og B- og C-deler.
   Formen (intro, A, B, A, C, pause …) settes sammen tilfeldig, og hver gang temaet kommer tilbake, endres
   noen toner, rytmer og hvilke instrumenter som spiller. Sangen blir derfor aldri en fast sløyfe.
   Lydeffekter: tonehøyde og klang varieres litt hver gang, og hoppelyden går oppover i en pentaton skala
   når du hopper flere ganger på rad, slik at den ikke blir lik og masete. */
(function () {
  "use strict";
  let ctx = null, master, musicBus, sfxBus, duckGain, noiseBuf;
  const st = { music: true, sfx: true, calm: false, duck: false, paused: false, musicVol: 33, sfxVol: 33 };
  // Skyveren går fra 0 til 100 (standard 33, i tilfelle enheten står på full lyd). 70 er referansenivået; kurven gjør at endringen høres jevn ut.
  const volK = (v) => Math.pow(Math.max(0, v) / 70, 1.6);
  // Samlet utgangsnivå. Holdes lavt fordi mobiler spiller høyt; skyverne går fra stille opp til dette taket.
  const OUT = 0.35;
  let hidden = false; // siden er skjult (låst skjerm, annen app/fane)
  const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
  const rand = (a, b) => a + Math.random() * (b - a);
  const vary = (f, cents = 40) => f * 2 ** (rand(-cents, cents) / 1200);

  function init() {
    if (ctx) { if (ctx.state === "suspended" && !document.hidden) ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = 0.9;
    const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 4200; warm.Q.value = 0.5;
    const out = ctx.createGain(); out.gain.value = OUT;
    master.connect(warm).connect(comp).connect(out).connect(ctx.destination);
    duckGain = ctx.createGain(); duckGain.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(duckGain);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes(true);
    startScheduler();
    playWorld(want);
  }
  function applyVolumes(now) {
    if (!ctx) return;
    const t = ctx.currentTime, k = 0.4;
    const mv = st.music && !st.paused ? (st.calm ? 0.16 : 0.24) * volK(st.musicVol) : 0;
    const dv = st.duck ? 0.35 : 1;
    const sv = st.sfx ? (st.calm ? 0.5 : 0.75) * volK(st.sfxVol) : 0;
    if (now) {
      // Ved oppstart settes nivået direkte. En GainNode starter på 1 (full styrke), og en glidende overgang
      // derfra gjorde at musikken først var høy og så sank.
      [[musicBus, mv], [duckGain, dv], [sfxBus, sv]].forEach(([b, v]) => { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(v, t); b.gain.value = v; });
    } else {
      musicBus.gain.setTargetAtTime(mv, t, k);
      duckGain.gain.setTargetAtTime(dv, t, k);
      sfxBus.gain.setTargetAtTime(sv, t, 0.01);
    }
    syncFile();
  }

  // ---------- Byggeklosser ----------
  function tone(bus, { type = "triangle", f, t, dur, vol = 0.2, a = 0.005, r = 0.08, slide, slideT, vib = 0, lp, q = 0.7, detune = 0 }) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + (slideT || dur));
    if (vib) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = 5.5; lg.gain.value = f * vib; l.connect(lg).connect(o.frequency); l.start(t + 0.08); l.stop(t + dur + r + 0.05);
    }
    let node = o;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = lp; fl.Q.value = q; o.connect(fl); node = fl; }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + Math.max(a, dur - r));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    node.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + r + 0.05);
  }
  function noise(bus, { t, dur, vol = 0.2, type = "bandpass", f = 1000, f2, q = 1, a = 0.005 }) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(bus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  // ---------- Lydeffekter ----------
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  let combo = 0;
  const SFX = {
    jump() {
      const n = PENTA[Math.min(combo, PENTA.length - 1)]; combo = combo >= 7 ? 2 : combo + 1;
      const f = vary(mtof(55 + n), 15);
      tone(sfxBus, { type: "sine", f, slide: f * 1.35, slideT: 0.09, t: ctx.currentTime, dur: 0.1, vol: 0.2, r: 0.07 });
      tone(sfxBus, { type: "triangle", f: f * 2, t: ctx.currentTime, dur: 0.05, vol: 0.03, lp: 1500 });
    },
    resetCombo() { combo = 0; },
    poof() {
      const t = ctx.currentTime;
      noise(sfxBus, { t, dur: 0.25, vol: 0.16, f: vary(900, 200), f2: 250, q: 0.8 });
      tone(sfxBus, { type: "sine", f: vary(330, 80), slide: 180, t, dur: 0.15, vol: 0.08 });
    },
    spring() {
      const t = ctx.currentTime, f = vary(150, 120);
      tone(sfxBus, { type: "sine", f, slide: f * 3, slideT: 0.3, t, dur: 0.32, vol: 0.22, vib: 0.05 });
      tone(sfxBus, { type: "triangle", f: f * 0.5, slide: f * 1.5, t, dur: 0.2, vol: 0.1, lp: 900 });
    },
    candy() {
      const t = ctx.currentTime, base = 69 + PENTA[Math.floor(rand(0, 5))];
      tone(sfxBus, { type: "triangle", f: vary(mtof(base), 10), t, dur: 0.06, vol: 0.12, lp: 2000 });
      tone(sfxBus, { type: "sine", f: vary(mtof(base + 5), 10), t: t + 0.07, dur: 0.1, vol: 0.12 });
    },
    heart() { arp([60, 64, 67, 72], 0.08, "sine", 0.16); },
    star() {
      const t = ctx.currentTime, key = [0, 2, 5][Math.floor(rand(0, 3))];   // litt ulik toneart hver gang
      [60, 64, 67, 72].forEach((n, i) => tone(sfxBus, { type: "triangle", f: vary(mtof(n + key), 6), t: t + i * 0.07, dur: 0.09, vol: 0.15, lp: 2600 }));
      [64, 67, 72, 76].forEach((n) => tone(sfxBus, { type: "triangle", f: vary(mtof(n + key), 6), t: t + 0.3, dur: 0.45, vol: 0.09, lp: 2600, vib: 0.006, r: 0.25 }));
      tone(sfxBus, { type: "sine", f: mtof(48 + key), t: t + 0.3, dur: 0.4, vol: 0.14, r: 0.2 });
      [84, 88, 91].forEach((n, i) => tone(sfxBus, { type: "sine", f: vary(mtof(n + key), 10), t: t + 0.34 + i * 0.06, dur: 0.06, vol: 0.035 }));
    },
    right() {
      const v = [[60, 64, 67, 72], [62, 66, 69, 74], [59, 62, 67, 71, 74]][Math.floor(rand(0, 3))];
      arp(v, 0.1, "triangle", 0.16, 0.3, 1800);
    },
    wrong() {
      const t = ctx.currentTime, a = vary(mtof(57), 20);
      tone(sfxBus, { type: "sine", f: a, t, dur: 0.18, vol: 0.12 });
      tone(sfxBus, { type: "sine", f: a * 0.84, t: t + 0.18, dur: 0.3, vol: 0.11 });
    },
    rocket() {
      const t = ctx.currentTime, k = rand(0.92, 1.08);
      noise(sfxBus, { t, dur: 1.2, vol: 0.24, f: 200 * k, f2: 1500 * k, q: 1.2, a: 0.15 });       // sus
      noise(sfxBus, { t, dur: 1.1, vol: 0.18, type: "lowpass", f: 180, q: 0.5, a: 0.05 });         // brumming
      tone(sfxBus, { type: "triangle", f: 90 * k, slide: 360 * k, slideT: 1.0, t, dur: 1.0, vol: 0.12, lp: 900, r: 0.2 });
      [0, 4, 7, 12, 16].forEach((n, i) => tone(sfxBus, { type: "sine", f: vary(mtof(60 + n), 8), t: t + 0.15 + i * 0.12, dur: 0.12, vol: 0.1 }));
    },
    zone() { arp([55, 60, 64, 67, 72], 0.13, "triangle", 0.12, 0.45, 1600); },
    hurt() {
      const t = ctx.currentTime;
      noise(sfxBus, { t, dur: 0.22, vol: 0.08, f: 600, f2: 1400, q: 0.7, a: 0.03 });
      tone(sfxBus, { type: "sine", f: vary(mtof(55), 15), slide: vary(mtof(67), 15), slideT: 0.35, t: t + 0.05, dur: 0.35, vol: 0.09, r: 0.15 });
    },
    // Game over: vennlig, rolig melodi nedover som ender på en varm durakkord (ikke trist eller skarp)
    gameOver() {
      const t = ctx.currentTime;
      [67, 64, 60, 62].forEach((n, i) => tone(sfxBus, { type: "triangle", f: mtof(n), t: t + i * 0.18, dur: 0.16, vol: 0.14, lp: 2000 }));
      [55, 60, 64, 67].forEach((n) => tone(sfxBus, { type: "triangle", f: mtof(n), t: t + 0.75, dur: 0.9, vol: 0.07, lp: 1800, r: 0.4 }));
      tone(sfxBus, { type: "sine", f: mtof(43), t: t + 0.75, dur: 0.9, vol: 0.14, r: 0.4 });
    },
    click() { tone(sfxBus, { type: "sine", f: vary(440, 60), t: ctx.currentTime, dur: 0.05, vol: 0.08 }); },
  };
  function arp(notes, gap, type, vol, last = 0.1, lp, delay = 0) {
    const t = ctx.currentTime + delay;
    notes.forEach((n, i) => tone(sfxBus, { type, f: vary(mtof(n), 8), t: t + i * gap, dur: i === notes.length - 1 ? last : gap * 1.2, vol, lp }));
  }


  // ---------- Egne sanger (for eksempel laget med Suno) ----------
  // Står det mp3-filer for en verden i assets/musikk/musikk.json, spilles de i stedet for den genererte musikken.
  // Har en verden flere sanger, velges en ny (ikke den samme) hver gang en sang er ferdig.
  let tracks = null, cur = null, curWorld = "", lastFile = "";
  const viaWebAudio = location.protocol !== "file:"; // file:// gir stille lyd gjennom Web Audio
  // Kaketårnet bruker de samme sangene og setter window.LYD_BASE = "../sukkerkick/" før lyd.js lastes.
  const BASE = window.LYD_BASE || "";
  fetch(BASE + "assets/musikk/musikk.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null))
    .then((j) => { tracks = j; if (ctx) playWorld(want); }).catch(() => {});
  const hasFiles = (name) => !!(tracks && tracks[name] && tracks[name].length);
  function fade(trk, target, sec, done) {
    if (trk.gain) { trk.gain.gain.cancelScheduledValues(ctx.currentTime); trk.gain.gain.setTargetAtTime(target, ctx.currentTime, sec / 4); if (done) setTimeout(done, sec * 1000); return; }
    clearInterval(trk.iv); const start = trk.el.volume, t0 = performance.now();
    trk.iv = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (sec * 1000));
      trk.el.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k >= 1) { clearInterval(trk.iv); if (done) done(); }
    }, 50);
  }
  // Nivå for en sang: med Web Audio styrer musicBus/duckGain lydstyrken, ellers må vi gjøre det selv.
  const fileLevel = () => (viaWebAudio ? 1.8 : st.music && !st.paused ? Math.min(1, OUT * 2 * (st.calm ? 0.3 : 0.45) * (st.duck ? 0.35 : 1) * volK(st.musicVol)) : 0);
  function playWorld(name) {
    if (!hasFiles(name)) { stopFile(); return; }
    if (curWorld === name && cur) return;
    curWorld = name;
    const list = tracks[name];
    let file = list[Math.floor(Math.random() * list.length)];
    for (let i = 0; i < 5 && list.length > 1 && file === lastFile; i++) file = list[Math.floor(Math.random() * list.length)];
    lastFile = file;
    const el = new Audio(BASE + "assets/musikk/" + file);
    el.preload = "auto"; el.crossOrigin = "anonymous";
    const trk = { el };
    if (viaWebAudio) { trk.gain = ctx.createGain(); trk.gain.gain.value = 0; ctx.createMediaElementSource(el).connect(trk.gain).connect(musicBus); }
    else el.volume = 0;
    el.addEventListener("ended", () => { if (cur === trk) { curWorld = ""; playWorld(name); } });
    const old = cur; cur = trk;
    if (old) fade(old, 0, 1.5, () => old.el.pause());
    if (!st.paused && !hidden) el.play().catch(() => {});
    fade(trk, fileLevel(), 1.5);
  }
  function stopFile() { if (cur) { const o = cur; cur = null; curWorld = ""; fade(o, 0, 1, () => o.el.pause()); } }
  function syncFile() {
    if (!cur) return;
    if (st.paused || !st.music || hidden) cur.el.pause(); else if (cur.el.paused) cur.el.play().catch(() => {});
    fade(cur, fileLevel(), 0.4);
  }

  // ---------- Musikk ----------
  const MAJOR = [0, 2, 4, 5, 7, 9, 11], LYDIAN = [0, 2, 4, 6, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], MIXO = [0, 2, 4, 5, 7, 9, 10];
  // prog: én akkord (skalatrinn, 0 = I) per takt. drums: trinn (av 16) for basstromme, skarptromme og hihat.
  const SONGS = {
    meny: { bpm: 96, root: 55, scale: MAJOR, seed: 11, lead: "triangle", arp: true, pad: true,
      prog: { A: [0, 4, 5, 3, 0, 4, 3, 4], B: [3, 0, 3, 4, 5, 3, 1, 4], C: [5, 3, 0, 4, 5, 3, 4, 4] },
      drums: { k: [0, 8], s: [4, 12], h: [2, 6, 10, 14] } },
    kake: { bpm: 120, root: 57, scale: MAJOR, seed: 23, lead: "triangle", arp: true, bounce: true,
      prog: { A: [0, 5, 3, 4, 0, 5, 3, 4], B: [3, 4, 0, 5, 3, 4, 1, 4], C: [5, 4, 3, 4, 5, 4, 3, 4] },
      drums: { k: [0, 6, 8], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] } },
    sky: { bpm: 104, root: 53, scale: LYDIAN, seed: 37, lead: "triangle", arp: true, pad: true,
      prog: { A: [0, 1, 0, 1, 3, 4, 0, 4], B: [5, 3, 0, 4, 5, 3, 1, 4], C: [3, 1, 0, 0, 3, 1, 4, 4] },
      drums: { k: [0, 10], s: [8], h: [4, 12] } },
    regnbue: { bpm: 128, root: 55, scale: MIXO, seed: 41, lead: "triangle", arp: true, bounce: true,
      prog: { A: [0, 6, 3, 0, 0, 6, 3, 4], B: [3, 0, 6, 3, 3, 0, 4, 4], C: [5, 6, 0, 4, 5, 6, 3, 4] },
      drums: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14] } },
    rom: { bpm: 92, root: 52, scale: DORIAN, seed: 53, lead: "sine", arp: true, pad: true, space: true,
      prog: { A: [0, 3, 0, 3, 6, 3, 4, 4], B: [5, 3, 6, 0, 5, 3, 4, 4], C: [0, 6, 5, 3, 0, 6, 4, 4] },
      drums: { k: [0, 11], s: [8], h: [2, 6, 10, 14] } },
  };
  const RHYTHMS = [[0, 4, 8, 12], [0, 4, 6, 8, 12], [0, 3, 6, 8, 12], [0, 2, 4, 8, 10, 12], [0, 6, 8, 12, 14], [0, 4, 8, 10, 12, 14], [0, 8, 10, 12], [0, 2, 4, 6, 8, 12]];

  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const pickR = (r, a) => a[Math.floor(r() * a.length)];
  const degMidi = (song, deg) => { const n = song.scale.length, o = Math.floor(deg / n); return song.root + song.scale[((deg % n) + n) % n] + 12 * o; };

  // En frase på 8 takter: motiv, gjentakelse, svar og avslutning på grunntonen.
  function makePhrase(song, prog, r) {
    const m1 = pickR(r, RHYTHMS), m2 = pickR(r, RHYTHMS), m3 = pickR(r, RHYTHMS);
    const plan = [m1, m2, m1, m2, m3, m1, m2, [0, 4, 8]];
    let deg = 7 + prog[0];
    return plan.map((rhythm, bar) => {
      const chord = prog[bar], tones = [chord, chord + 2, chord + 4].map((d) => d + 7);
      return rhythm.map((step, i) => {
        if (step % 4 === 0) {
          let best = tones[0];
          for (const tt of [...tones, ...tones.map((x) => x + 7)]) if (Math.abs(tt - deg) < Math.abs(best - deg)) best = tt;
          deg = r() < 0.3 ? best + (r() < 0.5 ? 2 : -2) : best;
        } else deg += pickR(r, [-1, 1, 1, -2, 2]);
        deg = Math.max(4, Math.min(13, deg)); // holder melodien i et behagelig, ikke for lyst leie
        if (bar === 7 && i === rhythm.length - 1) deg = 7;
        const len = (rhythm[i + 1] ?? 16) - step;
        return { step, deg, len: bar === 7 && i === rhythm.length - 1 ? 8 : len };
      });
    });
  }
  // Variasjon: noen toner flyttes, noen fjernes, noen ganger en oktav opp.
  function vary8(phrase, amount) {
    const up = 0;
    return phrase.map((bar, b) => bar.filter((n, i) => b === 7 || i === 0 || Math.random() > amount * 0.5)
      .map((n) => ({ ...n, deg: n.deg + up + (Math.random() < amount ? [-1, 1, 2, -2][Math.floor(Math.random() * 4)] : 0) })));
  }

  let song = null, songName = "", want = "meny", state = null;
  function newSongState(name) {
    const s = SONGS[name], r = rng(s.seed);
    const theme = makePhrase(s, s.prog.A, r);
    return { name, s, theme, B: makePhrase(s, s.prog.B, rng(s.seed + Math.floor(Math.random() * 1000))),
      C: makePhrase(s, s.prog.C, rng(s.seed + 7 + Math.floor(Math.random() * 1000))), queue: [], sec: null, bar: 0, step: 0, pass: 0 };
  }
  // Neste del av sangen. Temaet kommer ofte tilbake, men aldri helt likt.
  function nextSection(S) {
    if (!S.queue.length) {
      const forms = [["A", "A", "B", "A", "pause", "C", "B", "A"], ["A", "B", "A", "C", "A", "pause"], ["A", "A", "C", "B", "pause", "A", "B"]];
      S.queue = (S.pass === 0 ? ["intro"] : []).concat(forms[Math.floor(Math.random() * forms.length)]);
      if (S.pass > 0 && Math.random() < 0.5) S.B = makePhrase(S.s, S.s.prog.B, rng(Math.floor(Math.random() * 1e6)));
      S.pass++;
    }
    const kind = S.queue.shift();
    const bars = kind === "intro" || kind === "pause" ? 4 : 8;
    const prog = kind === "B" ? S.s.prog.B : kind === "C" ? S.s.prog.C : S.s.prog.A;
    let melody = null;
    if (kind === "A") melody = S.pass === 1 && !S.usedTheme ? S.theme : vary8(S.theme, 0.18);
    if (kind === "B") melody = vary8(S.B, 0.1);
    if (kind === "C") melody = vary8(S.C, 0.12);
    S.usedTheme = true;
    // Hvilke instrumenter som spiller, varierer fra del til del
    const layers = {
      drums: kind !== "pause" && kind !== "intro" ? Math.random() < 0.85 : false,
      hats: kind === "A" || kind === "C" ? Math.random() < 0.8 : Math.random() < 0.4,
      arp: S.s.arp && (kind !== "A" || Math.random() < 0.6),
      pad: S.s.pad || kind === "pause",
      bass: kind !== "pause" || Math.random() < 0.5,
      lead: !!melody,
      octave: 0,
    };
    S.sec = { kind, bars, prog, melody, layers };
    S.bar = 0;
  }

  let nextT = 0, timer = 0;
  function startScheduler() {
    nextT = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 25);
  }
  function schedule() {
    if (!ctx || st.paused) { if (ctx) nextT = ctx.currentTime + 0.05; return; }
    while (nextT < ctx.currentTime + 0.12) {
      if (!state || (state.step === 0 && state.bar === 0 && want !== state.name)) { state = newSongState(want); nextSection(state); }
      const S = state, s = S.s, sp = 60 / s.bpm / 4;
      if (st.music && !hasFiles(S.name)) playStep(S, nextT, sp);
      nextT += sp;
      S.step++;
      if (S.step >= 16) {
        S.step = 0; S.bar++;
        if (S.bar >= S.sec.bars) nextSection(S);
        else if (want !== S.name && S.bar % 4 === 0) { S.bar = 0; state = null; } // bytt sang på en hel frase
      }
    }
  }
  function playStep(S, t, sp) {
    const s = S.s, sec = S.sec, L = sec.layers, step = S.step, bar = S.bar;
    const chord = sec.prog[bar % sec.prog.length];
    const chordM = (k) => degMidi(s, chord + k);
    // Trommer
    if (L.drums) {
      if (s.drums.k.includes(step)) kick(t);
      if (s.drums.s.includes(step)) snare(t);
    }
    if ((L.drums || L.hats) && s.drums.h.includes(step) && !(sec.kind === "intro")) hat(t, step % 8 === 6 && Math.random() < 0.3);
    if (L.drums && bar === sec.bars - 1 && step >= 12 && Math.random() < 0.5) snare(t, 0.5); // liten overgang
    // Bass
    if (L.bass) {
      const root = chordM(0) - 24;
      if (s.bounce) { if (step % 4 === 0) tone(musicBus, { type: "triangle", f: mtof(step % 8 === 0 ? root : root + 12), t, dur: sp * 1.6, vol: 0.2, r: 0.04 }); }
      else if (step === 0 || step === 8 || (step === 14 && Math.random() < 0.3)) tone(musicBus, { type: "triangle", f: mtof(step === 8 ? chordM(4) - 24 : root), t, dur: sp * 5, vol: 0.2, r: 0.1 });
    }
    // Akkordflak
    if (L.pad && step === 0) [0, 2, 4].forEach((k) => tone(musicBus, { type: s.space ? "sine" : "triangle", f: mtof(chordM(k)), t, dur: sp * 15, vol: 0.035, a: 0.3, r: 0.5, detune: rand(-6, 6) }));
    // Arpeggio
    if (L.arp && step % 2 === 0) {
      const pat = [0, 2, 4, 7, 4, 2, 0, 2][(step / 2) % 8];
      tone(musicBus, { type: "triangle", f: mtof(chordM(pat)), t, dur: sp * 0.9, vol: 0.045, lp: 1400, r: 0.06 });
    }
    // Melodi
    if (L.lead && sec.melody) {
      const n = (sec.melody[bar] || []).find((x) => x.step === step);
      if (n) {
        const f = mtof(degMidi(s, n.deg) + L.octave);
        tone(musicBus, { type: s.lead, f, t, dur: sp * Math.max(1, n.len) * 0.9, vol: 0.1, lp: 2200, a: 0.015, vib: n.len >= 4 ? 0.005 : 0, r: 0.09 });
        if (s.space) tone(musicBus, { type: "sine", f, t: t + sp * 3, dur: sp * 2, vol: 0.025 }); // ekko
      }
    }
  }
  function kick(t) { tone(musicBus, { type: "sine", f: 150, slide: 45, slideT: 0.12, t, dur: 0.16, vol: 0.32, r: 0.05 }); }
  function snare(t, v = 1) { noise(musicBus, { t, dur: 0.12, vol: 0.06 * v, type: "bandpass", f: 1600, q: 0.6 }); tone(musicBus, { type: "triangle", f: 210, t, dur: 0.05, vol: 0.05 * v }); }
  function hat(t, open) { noise(musicBus, { t, dur: open ? 0.1 : 0.03, vol: 0.018, type: "bandpass", f: 5000, q: 0.7 }); }

  // Når siden skjules (skjermen låses, bytter app eller fane), stopper all lyd. Den starter igjen når siden vises.
  function onHide() {
    if (hidden) return; hidden = true;
    if (cur) cur.el.pause();
    if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
  }
  function onShow() {
    if (!hidden) return; hidden = false;
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    syncFile();
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? onHide() : onShow()));
  window.addEventListener("pagehide", onHide);
  window.addEventListener("pageshow", () => { if (!document.hidden) onShow(); });

  window.Lyd = {
    init,
    sfx(name, ...args) { if (!ctx || !st.sfx) return; try { SFX[name](...args); } catch { /* ignorer */ } },
    song(name) { if (!SONGS[name]) return; want = name; if (ctx) playWorld(name); },
    set(opts) { Object.assign(st, opts); applyVolumes(); },
    get state() { return { ...st }; },
    // For feilsøking i konsollen: hvilken sangfil som spilles nå
    get fil() { return cur ? { fil: cur.el.src.split("/").pop(), pause: cur.el.paused, tid: +cur.el.currentTime.toFixed(1) } : null; },
  };
})();
