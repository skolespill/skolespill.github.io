/* Klokkemakerverkstedet: lyd. Alt lages i nettleseren med Web Audio, ingen lydfiler.
   - Tikking: en rolig veggklokke i bakgrunnen.
   - Musikk: en spilledåse som lager en ny, rolig melodi hele tiden over fire faste akkorder.
   - Lydeffekter: klikk når viserne flyttes, dørklokke, riktig, prøv igjen, tannhjul og ferdig runde. */
(function () {
  "use strict";
  let ac = null, master, musicBus, sfxBus, tickBus, verb;
  const st = { music: true, sfx: true, tick: true, calm: false, musicVol: 30, sfxVol: 45, tickVol: 30, duck: false };

  function init() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.connect(ac.destination);
    musicBus = ac.createGain(); sfxBus = ac.createGain(); tickBus = ac.createGain();
    verb = ac.createConvolver(); verb.buffer = impulse(2.4);
    const wet = ac.createGain(); wet.gain.value = 0.4;
    musicBus.connect(master); musicBus.connect(verb); verb.connect(wet); wet.connect(master);
    sfxBus.connect(master); tickBus.connect(master);
    apply(true);
    setInterval(pump, 120);
  }
  function impulse(sec) {
    const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    return b;
  }
  const vol = (v) => Math.pow(v / 100, 1.6);
  function apply(now) {
    if (!ac) return;
    const t = ac.currentTime, k = now ? 0.01 : 0.4, calm = st.calm ? 0.75 : 1, duck = st.duck ? 0.35 : 1;
    musicBus.gain.setTargetAtTime(st.music ? vol(st.musicVol) * calm * duck : 0, t, k);
    tickBus.gain.setTargetAtTime(st.tick ? vol(st.tickVol) * (st.duck ? 0.5 : 1) : 0, t, k);
    sfxBus.gain.setTargetAtTime(st.sfx ? vol(st.sfxVol) * calm : 0, t, 0.01);
  }

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function tone(f, t, dur, v, type, bus) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  // Spilledåsetone: grunntone pluss en svak overtone, rask start og lang klang
  function chime(m, t, v, bus) { tone(hz(m), t, 1.6, v, "sine", bus); tone(hz(m) * 3.01, t, 0.5, v * 0.18, "sine", bus); }
  function klikk(t, f, v, bus) {
    const len = 0.03, b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = ac.createBufferSource(); s.buffer = b;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = 3;
    const g = ac.createGain(); g.gain.value = v;
    s.connect(bp); bp.connect(g); g.connect(bus || sfxBus); s.start(t);
  }

  // ---------- Tikking og spilledåse ----------
  // Fire akkorder i C-dur (C, Am, F, G). Melodien velges fra den pentatoniske skalaen, så alt klinger sammen.
  const AKKORDER = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
  const SKALA = [72, 74, 76, 79, 81, 84, 86, 88];
  let neste = 0, slag = 0, sisteTone = 3, tikk = 0, tikkNr = 0;
  function pump() {
    if (!ac || ac.state !== "running") return;
    const naa = ac.currentTime;
    // Tikk-takk hvert sekund
    if (tikk < naa) tikk = naa + 0.1;
    while (tikk < naa + 0.3) { klikk(tikk, tikkNr % 2 ? 1500 : 2100, 0.5, tickBus); tikkNr++; tikk += st.calm ? 1.2 : 1; }
    // Spilledåsen: åtte slag per akkord
    const beat = st.calm ? 0.62 : 0.5;
    if (neste < naa) neste = naa + 0.2;
    while (neste < naa + 0.4) {
      const ak = AKKORDER[Math.floor(slag / 8) % 4], i = slag % 8;
      if (i === 0) chime(ak[0], neste, 0.11, musicBus);
      if (i === 2 || i === 6) chime(ak[1] + 12, neste, 0.05, musicBus);
      if (i === 4) chime(ak[2], neste, 0.06, musicBus);
      if (i % 2 === 0 ? Math.random() < 0.8 : Math.random() < 0.25) {
        sisteTone = Math.max(0, Math.min(SKALA.length - 1, sisteTone + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        chime(SKALA[sisteTone], neste, 0.085, musicBus);
      }
      slag++; neste += beat;
    }
  }

  const jitter = () => 1 + (Math.random() - 0.5) * 0.04;
  const SFX = {
    // Et lite klikk for hvert steg viserne eller sifrene flyttes
    steg() { klikk(ac.currentTime, 2600 * jitter(), 0.55); },
    trykk() { const t = ac.currentTime; tone(hz(76), t, 0.09, 0.06, "triangle"); },
    // Dørklokka når en kunde kommer inn
    dor() { const t = ac.currentTime; chime(88, t, 0.1); chime(84, t + 0.16, 0.09); },
    riktig() { const t = ac.currentTime; [72, 76, 79, 84].forEach((m, i) => chime(m, t + i * 0.09, 0.12)); },
    // Vennlig «ikke helt»: to myke toner nedover, ingen skarp feillyd
    prov() { const t = ac.currentTime; tone(hz(67), t, 0.22, 0.08, "sine"); tone(hz(64), t + 0.14, 0.32, 0.08, "sine"); },
    tannhjul() { const t = ac.currentTime; [0, 0.05, 0.1].forEach((d, i) => klikk(t + d, 3200 + i * 500, 0.7)); tone(hz(91) * jitter(), t + 0.12, 0.3, 0.07, "triangle"); },
    kjop() { const t = ac.currentTime; [79, 84, 88].forEach((m, i) => chime(m, t + i * 0.07, 0.1)); },
    niva() { const t = ac.currentTime; [72, 76, 79, 84, 88].forEach((m, i) => chime(m, t + i * 0.1, 0.12)); },
    ferdig() { const t = ac.currentTime; [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => chime(m + 12, t + i * 0.1, 0.11)); [84, 88, 91].forEach((m) => chime(m, t + 0.85, 0.08)); },
  };

  window.Lyd = {
    init,
    set(o) { Object.assign(st, o); apply(); },
    sfx(name) { if (ac && st.sfx && SFX[name]) { if (ac.state === "suspended") ac.resume(); SFX[name](); } },
  };
  document.addEventListener("visibilitychange", () => { if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
})();
