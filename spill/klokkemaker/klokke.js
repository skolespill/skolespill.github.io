/* Klokkemakerverkstedet: de to klokkene.
   Tiden er et antall minutter. Med 12-timers visning er den 0–719 (0–59 vises som 12), med 24-timers 0–1439.
   Timeviseren og timetallene er blå, minuttviseren og minuttallene er oransje, på begge klokkene.
   Bildene er tomme urskiver og tomme skjermer. Tall, visere og sifre tegnes her, så de alltid er riktige. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const TIME_FARGE = "#2f6fd0", TIME_MORK = "#1b4491", MIN_FARGE = "#f08a24", MIN_MORK = "#b55c08", BLEKK = "#3a2622";
  const el = (name, attrs, parent) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const mod = (a, n) => ((a % n) + n) % n;

  // ---------- Tid med ord ----------
  const TALL = ["null", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve", "tolv", "tretten", "fjorten",
    "femten", "seksten", "sytten", "atten", "nitten", "tjue", "tjueen", "tjueto", "tjuetre", "tjuefire", "tjuefem", "tjueseks",
    "tjuesju", "tjueåtte", "tjueni"];
  const timeNavn = (h) => TALL[mod(h, 12) || 12];
  const minutter = (n) => (n === 1 ? "ett minutt" : TALL[n] + " minutter");
  /** «kvart over to», «fem på halv fire», «sju». Settes inn etter «Klokka er …». */
  function tidOrd(t) {
    const h = Math.floor(t / 60), m = mod(t, 60), H = timeNavn(h), N = timeNavn(h + 1);
    if (m === 0) return H;
    if (m === 15) return "kvart over " + H;
    if (m === 30) return "halv " + N;
    if (m === 45) return "kvart på " + N;
    if (m < 15) return (m === 5 ? "fem" : m === 10 ? "ti" : minutter(m)) + " over " + H;
    if (m < 30) return (m === 20 ? "ti" : m === 25 ? "fem" : minutter(30 - m)) + " på halv " + N;
    if (m < 45) return (m === 35 ? "fem" : m === 40 ? "ti" : minutter(m - 30)) + " over halv " + N;
    return (m === 50 ? "ti" : m === 55 ? "fem" : minutter(60 - m)) + " på " + N;
  }
  function dagdel(t24) {
    if (t24 < 360) return "om natta";
    if (t24 < 600) return "om morgenen";
    if (t24 < 720) return "om formiddagen";
    if (t24 < 1080) return "om ettermiddagen";
    return "om kvelden";
  }
  const to = (n) => String(n).padStart(2, "0");
  /** 08:59 eller 23:46. Med 12-timers visning blir time 0 til 12. */
  function digitalt(t, mode24) {
    let h = Math.floor(t / 60);
    if (!mode24) h = mod(h, 12) || 12;
    return to(h) + ":" + to(mod(t, 60));
  }
  /** Tiden slik vinduet skal vise den. Uten 24-timers klokke regner vi 7–11 som morgen og 12–6 som ettermiddag. */
  function dagtid(t, mode24) {
    if (mode24) return mod(t, 1440);
    t = mod(t, 720);
    return t < 420 ? t + 720 : t;
  }

  // ---------- Felles ----------
  class Base {
    constructor() { this.t = 0; this.mode24 = false; this.step = 60; this.edit = false; this.cb = null; this.urort = false; }
    get max() { return this.mode24 ? 1440 : 720; }
    onChange(cb) { this.cb = cb; }
    _fire(grep) { if (this.cb) this.cb(this.t, this, grep); }
  }

  // ---------- Rundklokka ----------
  class Rund extends Base {
    /** stil: { bilde, cx, cy, r } i en 1000 × 1000-rute, der r er radien til selve skiva. */
    constructor(host, stil) {
      super();
      this.host = host; this.ring = false; this.vist = 0; this.anim = 0;
      const svg = this.svg = el("svg", { viewBox: "0 0 1000 1000", class: "rund" }, host);
      // Gløden bak klokka som skal stilles. Fargen kommer fra CSS (color på .glod).
      const gr = el("radialGradient", { id: "glodRund" }, el("defs", {}, svg));
      el("stop", { offset: 0.79, "stop-color": "currentColor", "stop-opacity": 1 }, gr);
      el("stop", { offset: 1, "stop-color": "currentColor", "stop-opacity": 0 }, gr);
      this.glod = el("circle", { class: "glod", fill: "url(#glodRund)" }, svg);
      this.img = el("image", { x: 0, y: 0, width: 1000, height: 1000 }, svg);
      this.skive = el("g", {}, svg);
      this.gSkygge = el("g", { class: "skygge", opacity: 0 }, svg);
      this.gVisere = el("g", { class: "visere" }, svg);
      this.setStil(stil);
      svg.addEventListener("pointerdown", (e) => this._ned(e));
      svg.addEventListener("pointermove", (e) => this._flytt(e));
      const slipp = (e) => this._slipp(e);
      svg.addEventListener("pointerup", slipp); svg.addEventListener("pointercancel", slipp);
    }
    setStil(stil) {
      this.stil = stil;
      this.img.setAttribute("href", stil.bilde);
      this.img.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", stil.bilde); // eldre Safari
      this.glod.setAttribute("cx", stil.cx); this.glod.setAttribute("cy", stil.cy); this.glod.setAttribute("r", stil.r * 1.66);
      this._tegnSkive(); this._tegnVisere(); this._vis(this.vist);
    }
    _tegnSkive() {
      const { cx, cy, r } = this.stil, g = this.skive;
      g.textContent = "";
      for (let i = 0; i < 60; i++) {
        const a = (i * 6 * Math.PI) / 180, stor = i % 5 === 0;
        const r1 = r * (stor ? 0.9 : 0.94), r2 = r * 0.985;
        el("line", { x1: cx + Math.sin(a) * r1, y1: cy - Math.cos(a) * r1, x2: cx + Math.sin(a) * r2, y2: cy - Math.cos(a) * r2,
          stroke: BLEKK, "stroke-width": stor ? r * 0.022 : r * 0.009, "stroke-linecap": "round", opacity: stor ? 0.85 : 0.45 }, g);
      }
      const rt = r * (this.ring ? 0.6 : 0.73), fs = r * (this.ring ? 0.19 : 0.21);
      for (let h = 1; h <= 12; h++) {
        const a = (h * 30 * Math.PI) / 180;
        const tx = el("text", { x: cx + Math.sin(a) * rt, y: cy - Math.cos(a) * rt, "font-size": fs, fill: TIME_MORK, class: "tall" }, g);
        tx.textContent = h;
      }
      if (this.ring) {
        for (let i = 0; i < 12; i++) {
          const a = (i * 30 * Math.PI) / 180, rr = r * 0.8;
          const x = cx + Math.sin(a) * rr, y = cy - Math.cos(a) * rr;
          el("circle", { cx: x, cy: y, r: r * 0.075, fill: "#fff3df", stroke: MIN_FARGE, "stroke-width": r * 0.012 }, g);
          const tx = el("text", { x, y, "font-size": r * 0.085, fill: MIN_MORK, class: "tall" }, g);
          tx.textContent = to(i * 5);
        }
      }
    }
    _viser(parent, lengde, bredde, farge, kant, knott) {
      const { cx, cy, r } = this.stil, L = r * lengde, w = r * bredde, hale = r * 0.1;
      const g = el("g", {}, parent);
      el("path", { d: `M${cx - w} ${cy + hale} L${cx - w * 0.75} ${cy - L + w} Q${cx} ${cy - L - w * 0.9} ${cx + w * 0.75} ${cy - L + w} L${cx + w} ${cy + hale} Q${cx} ${cy + hale + w} ${cx - w} ${cy + hale}Z`,
        fill: farge, stroke: kant, "stroke-width": r * 0.012, "stroke-linejoin": "round" }, g);
      if (knott) el("circle", { cx, cy: cy - L * 0.86, r: r * 0.1, fill: "#fff", stroke: farge, "stroke-width": r * 0.034, class: "knott" }, g);
      return g;
    }
    _tegnVisere() {
      const { cx, cy, r } = this.stil;
      this.gVisere.textContent = ""; this.gSkygge.textContent = "";
      this.sTime = this._viser(this.gSkygge, 0.5, 0.045, TIME_FARGE, TIME_MORK);
      this.sMin = this._viser(this.gSkygge, this.ring ? 0.71 : 0.84, 0.028, MIN_FARGE, MIN_MORK);
      // Timeviseren ligger øverst, så den synes når begge peker samme vei
      // Med minuttallene framme stopper minuttviseren rett innenfor dem, så den ikke dekker tallet den peker på
      this.vMin = this._viser(this.gVisere, this.ring ? 0.71 : 0.84, 0.028, MIN_FARGE, MIN_MORK, true);
      this.vTime = this._viser(this.gVisere, 0.5, 0.045, TIME_FARGE, TIME_MORK, true);
      this.vTime.classList.add("vtime"); this.vMin.classList.add("vmin");
      el("circle", { cx, cy, r: r * 0.055, fill: BLEKK }, this.gVisere);
      el("circle", { cx, cy, r: r * 0.022, fill: "#f2c36b" }, this.gVisere);
    }
    _roter(g, grader) { g.setAttribute("transform", `rotate(${grader} ${this.stil.cx} ${this.stil.cy})`); }
    _vis(v) {
      this.vist = v;
      this._roter(this.vTime, mod(v, 720) / 2);
      this._roter(this.vMin, mod(v, 60) * 6);
    }
    config(o) {
      const ringFor = this.ring;
      Object.assign(this, o);
      this.t = mod(this.t, this.max);
      if (ringFor !== this.ring) { this._tegnSkive(); this._tegnVisere(); this._vis(this.vist); }
      this.host.classList.toggle("kanstilles", !!this.edit);
      this.host.classList.toggle("baretime", !!this.edit && this.step >= 60);
      this.host.classList.toggle("urort", !!this.urort);
      this.host.classList.toggle("sover", !!this.sover);
    }
    /** Setter tiden. Med anim snurrer viserne korteste vei dit. */
    setTime(t, anim) {
      this.t = mod(t, this.max);
      cancelAnimationFrame(this.anim);
      const fra = this.vist, mal = mod(this.t, 720);
      let d = mod(mal - mod(fra, 720), 720); if (d > 360) d -= 720;
      if (!anim || !d) { this._vis(mal); return; }
      const t0 = performance.now(), dur = Math.min(900, 250 + Math.abs(d) * 2.2);
      const steg = (nu) => {
        const k = Math.min(1, (nu - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        this._vis(fra + d * e);
        if (k < 1) this.anim = requestAnimationFrame(steg); else this._vis(mal);
      };
      this.anim = requestAnimationFrame(steg);
    }
    /** Viser skyggevisere på riktig tid (hjelp), eller skjuler dem med null. */
    skygge(t) {
      if (t == null) { this.gSkygge.setAttribute("opacity", 0); return; }
      this._roter(this.sTime, mod(t, 720) / 2); this._roter(this.sMin, mod(t, 60) * 6);
      this.gSkygge.setAttribute("opacity", 0.3);
    }
    /** Markerer hva som er riktig: { time: true/false/null, min: true/false/null }. */
    merk(o) {
      [[this.vTime, o && o.time], [this.vMin, o && o.min]].forEach(([g, v]) => {
        g.classList.remove("ok", "feil");
        if (v === true) g.classList.add("ok");
        if (v === false) { void g.getBoundingClientRect(); g.classList.add("feil"); }
      });
    }
    _punkt(e) {
      const b = this.svg.getBoundingClientRect(), s = 1000 / b.width;
      const x = (e.clientX - b.left) * s - this.stil.cx, y = (e.clientY - b.top) * s - this.stil.cy;
      return { vinkel: mod((Math.atan2(x, -y) * 180) / Math.PI, 360), avstand: Math.hypot(x, y) / this.stil.r };
    }
    _ned(e) {
      if (!this.edit) return;
      const p = this._punkt(e);
      if (p.avstand > 1.25) return;
      const diff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
      const dT = diff(p.vinkel, mod(this.t, 720) / 2), dM = diff(p.vinkel, mod(this.t, 60) * 6);
      let hvem = "min";
      if (this.step >= 60) hvem = "time";
      else if (Math.abs(dT - dM) < 14) hvem = p.avstand < 0.52 ? "time" : "min";
      else if (dT < dM) hvem = "time";
      this.drar = hvem;
      this.host.classList.add("drar", "drar-" + hvem);
      try { this.svg.setPointerCapture(e.pointerId); } catch { /* ikke støttet */ }
      this._flytt(e, true);
      e.preventDefault();
    }
    _flytt(e) {
      if (!this.drar) return;
      const p = this._punkt(e), for_ = this.t;
      let h = Math.floor(this.t / 60), m = mod(this.t, 60);
      if (this.drar === "min") {
        const ny = mod(Math.round(p.vinkel / 6 / this.step) * this.step, 60);
        if (m > 44 && ny < 15) h++; else if (m < 15 && ny > 44) h--;
        m = ny;
      } else {
        const h12 = mod(Math.round(p.vinkel / 30 - m / 60), 12), gammel = mod(h, 12);
        let d = h12 - gammel; if (d > 6) d -= 12; if (d < -6) d += 12;
        h += d;
      }
      this.t = mod(h * 60 + m, this.max);
      if (this.t !== for_ || this.urort) {
        this.urort = false; this.host.classList.remove("urort");
        cancelAnimationFrame(this.anim);
        this._vis(mod(this.t, 720));
        this.merk(null);
        this._fire(this.drar);
      }
    }
    _slipp() {
      if (!this.drar) return;
      this.host.classList.remove("drar", "drar-time", "drar-min");
      this.drar = null;
      this._fire("slipp");
    }
  }

  // ---------- Den digitale klokka ----------
  // Sjusegment-sifre i en rute på 100 × 180.
  const SEG = (() => {
    const t = 17, k = 3;
    const h = (x, y, l) => `M${x + k} ${y} l${t / 2} ${-t / 2} h${l - t - 2 * k} l${t / 2} ${t / 2} l${-t / 2} ${t / 2} h${-(l - t - 2 * k)}Z`;
    const v = (x, y, l) => `M${x} ${y + k} l${t / 2} ${t / 2} v${l - t - 2 * k} l${-t / 2} ${t / 2} l${-t / 2} ${-t / 2} v${-(l - t - 2 * k)}Z`;
    return { a: h(12, 12, 76), g: h(12, 90, 76), d: h(12, 168, 76), f: v(12, 12, 78), b: v(88, 12, 78), e: v(12, 90, 78), c: v(88, 90, 78) };
  })();
  const SIFFER = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
  const LYS_TIME = "#7cc0ff", LYS_MIN = "#ffb155";

  class Digital extends Base {
    /** stil: { bilde, w, h, skjerm: [x, y, bredde, høyde] } i bildets egne mål. */
    constructor(host, stil) {
      super();
      this.host = host;
      host.innerHTML = `<div class="dknapper time"><button type="button" class="opp" aria-label="Én time opp"></button><button type="button" class="ned" aria-label="Én time ned"></button></div>
        <div class="dklokke"></div>
        <div class="dknapper min"><button type="button" class="opp" aria-label="Minutter opp"></button><button type="button" class="ned" aria-label="Minutter ned"></button></div>`;
      const pil = (opp) => `<svg viewBox="0 0 24 24"><path d="${opp ? "M4 16 L12 7 L20 16" : "M4 8 L12 17 L20 8"}" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      host.querySelectorAll(".opp").forEach((b) => (b.innerHTML = pil(true)));
      host.querySelectorAll(".ned").forEach((b) => (b.innerHTML = pil(false)));
      this.boks = host.querySelector(".dklokke");
      this.svg = el("svg", { class: "digital" }, this.boks);
      this.glod = el("g", { class: "glod", fill: "none", stroke: "currentColor", "stroke-linejoin": "round" }, this.svg);
      this.img = el("image", { x: 0, y: 0 }, this.svg);
      this.gSifre = el("g", {}, this.svg);
      this.setStil(stil);
      [["time", ".opp", 1], ["time", ".ned", -1], ["min", ".opp", 1], ["min", ".ned", -1]].forEach(([del, sel, retning]) => {
        const b = host.querySelector(`.dknapper.${del} ${sel}`);
        let vent = 0, gjenta = 0;
        const stopp = () => { clearTimeout(vent); clearInterval(gjenta); };
        b.addEventListener("pointerdown", (e) => {
          if (!this.edit) return;
          e.preventDefault(); stopp();
          this._endre(del, retning);
          vent = setTimeout(() => { gjenta = setInterval(() => this._endre(del, retning), 110); }, 450);
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, stopp));
      });
    }
    setStil(stil) {
      this.stil = stil;
      this.svg.setAttribute("viewBox", `0 0 ${stil.w} ${stil.h}`);
      this.img.setAttribute("href", stil.bilde); this.img.setAttribute("width", stil.w); this.img.setAttribute("height", stil.h);
      this.img.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", stil.bilde); // eldre Safari
      // Gløden er tre rammer rundt skjermen, svakere jo lenger ut
      const [gx, gy, gw, gh] = stil.skjerm;
      this.glod.textContent = "";
      // Rammene følger kassa rundt skjermen: halve streken stikker ut bak bildet
      const x0 = stil.w * 0.01, y0 = Math.max(stil.h * 0.02, gy - stil.h * 0.15), y1 = Math.min(stil.h * 0.92, gy + gh + stil.h * 0.15);
      [[150, 0.22], [104, 0.45], [60, 1]].forEach(([b, o]) => {
        el("rect", { x: x0, y: y0, width: stil.w - 2 * x0, height: y1 - y0, rx: stil.h * 0.2, "stroke-width": b, opacity: o }, this.glod);
      });
      this._bygg(); this._vis();
    }
    _bygg() {
      const [sx, sy, sw, sh] = this.stil.skjerm, g = this.gSifre;
      g.textContent = "";
      // fire sifre og kolon: 100 + 24 + 100 + 56 + 100 + 24 + 100 = 504 bred, 180 høy
      const s = Math.min((sw * 0.86) / 504, (sh * 0.7) / 180);
      const x0 = sx + (sw - 504 * s) / 2, y0 = sy + (sh - 180 * s) / 2;
      const rot = el("g", { transform: `translate(${x0} ${y0}) scale(${s})` }, g);
      this.sifre = [0, 124, 280, 404].map((x, i) => {
        const gg = el("g", { transform: `translate(${x} 0) skewX(-4)`, class: i < 2 ? "dtime" : "dmin" }, rot), seg = {};
        for (const k in SEG) seg[k] = el("path", { d: SEG[k] }, gg);
        return seg;
      });
      this.kolon = el("g", { class: "kolon" }, rot);
      el("circle", { cx: 250, cy: 58, r: 11 }, this.kolon); el("circle", { cx: 246, cy: 126, r: 11 }, this.kolon);
      this.spokelse = null;
    }
    _vis() {
      const tekst = this.sover ? "----" : digitalt(this.t, this.mode24).replace(":", "");
      const hjelp = this.spokelse != null ? digitalt(this.spokelse, this.mode24).replace(":", "") : null;
      this.sifre.forEach((seg, i) => {
        const lys = i < 2 ? LYS_TIME : LYS_MIN;
        const pa = tekst[i] === "-" ? "g" : SIFFER[+tekst[i]];
        const svak = hjelp ? SIFFER[+hjelp[i]] : "";
        for (const k in seg) {
          const on = pa.includes(k);
          seg[k].setAttribute("fill", on ? lys : svak.includes(k) ? lys : "#ffffff");
          seg[k].setAttribute("opacity", on ? 1 : svak.includes(k) ? 0.3 : 0.045);
        }
      });
    }
    config(o) {
      Object.assign(this, o);
      this.t = mod(this.t, this.max);
      this.host.classList.toggle("kanstilles", !!this.edit);
      this.host.classList.toggle("baretime", !!this.edit && this.step >= 60);
      this.host.classList.toggle("urort", !!this.urort);
      this.host.classList.toggle("sover", !!this.sover);
      this._vis();
    }
    setTime(t) { this.t = mod(t, this.max); this._vis(); }
    skygge(t) { this.spokelse = t; this._vis(); }
    merk(o) {
      [["dtime", o && o.time], ["dmin", o && o.min]].forEach(([kl, v]) => {
        this.svg.querySelectorAll("." + kl).forEach((g) => {
          g.classList.remove("ok", "feil");
          if (v === true) g.classList.add("ok");
          if (v === false) { void g.getBoundingClientRect(); g.classList.add("feil"); }
        });
      });
    }
    _endre(del, retning) {
      let h = Math.floor(this.t / 60), m = mod(this.t, 60);
      if (del === "time") h = mod(h + retning, this.mode24 ? 24 : 12);
      else {
        if (this.step >= 60) return;
        const ny = retning > 0 ? Math.floor(m / this.step) * this.step + this.step : Math.ceil(m / this.step) * this.step - this.step;
        m = mod(ny, 60);
        // Når klokkene henger sammen, går timen videre når minuttene går rundt, akkurat som på rundklokka.
        if (this.rundt) { if (ny >= 60) h = mod(h + 1, this.mode24 ? 24 : 12); else if (ny < 0) h = mod(h - 1, this.mode24 ? 24 : 12); }
      }
      this.t = h * 60 + m;
      this.urort = false; this.host.classList.remove("urort");
      this.merk(null);
      this._vis();
      this._fire(del);
    }
  }

  window.Klokke = { Rund, Digital, tidOrd, dagdel, digitalt, dagtid, TIME_FARGE, MIN_FARGE };
})();
