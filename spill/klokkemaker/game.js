/* Klokkemakerverkstedet: spillet.
   Eleven er klokkemaker. Kundene kommer med en rundklokke og en digital klokke som skal vise det samme.
   Den ene har stoppet, og eleven stiller den etter den andre. Ingen tidtaking og ingen liv.
   Koden skal virke i Safari på eldre iPader: ingen ??, ||=, lookbehind eller nyere API-er uten reserve. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const K = window.Klokke, Lyd = window.Lyd;
  const wrap = $("wrap"), W = 480;
  let H = 800, scale = 1;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const mod = (a, n) => ((a % n) + n) % n;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- Innhold ----------
  const NIVA = [null,
    { navn: "Hele timer", eks: "03:00", step: 60, mode24: false },
    { navn: "Halve timer", eks: "02:30", step: 30, mode24: false },
    { navn: "Kvarter", eks: "04:15", step: 15, mode24: false },
    { navn: "Fem minutter", eks: "07:25", step: 5, mode24: false },
    { navn: "Alle minutter", eks: "08:59", step: 1, mode24: false },
    { navn: "24 timer", eks: "15:20", step: 5, mode24: true },
    { navn: "24 timer, alle minutter", eks: "23:46", step: 1, mode24: true },
  ];
  // Eleven starter ett nivå under det trinnet skal kunne, så de første oppgavene gir mestring.
  const START = { 1: 1, 2: 1, 3: 3, 4: 5, 5: 5, 6: 5, 7: 5 };
  const KUNDER = ["rev", "ugle", "kanin", "bjorn", "pinnsvin", "katt", "elg", "ekorn"];
  // Mål for hvert klokkebilde: rund = midten og radien til skiva i en rute på 1000, digital = skjermen i bildets mål.
  const STILER = window.KLOKKE_STILER;
  const STIL_IDER = Object.keys(STILER).sort((a, b) => STILER[a].pris - STILER[b].pris);
  // Pynt i butikken. «rom» henger eller står i rommet bak disken, «benk» står på disken ved siden av rundklokka.
  // css plasserer bildet (rommet er 480 bredt, og underkanten er diskkanten).
  const PYNT = [
    { id: "pynt_vimpler", navn: "Vimpler", pris: 5, hvor: "rom", css: "left:0;top:112px;width:100%;height:58px;object-fit:fill" },
    { id: "jul_lys", navn: "Lyslenke", pris: 6, jul: true, hvor: "rom", css: "left:0;top:128px;width:100%;height:64px;object-fit:fill" },
    { id: "pynt_plante", navn: "Plante", pris: 8, hvor: "rom", css: "left:438px;bottom:-6px;width:40px" },
    { id: "jul_krans", navn: "Julekrans", pris: 8, jul: true, hvor: "rom", css: "left:24px;top:178px;width:46px" },
    { id: "pynt_lampe", navn: "Lampe", pris: 10, hvor: "rom", css: "left:198px;top:92px;width:46px" },
    { id: "jul_stjerne", navn: "Julestjerne", pris: 10, jul: true, hvor: "rom", css: "left:28px;top:100px;width:38px" },
    { id: "jul_gaver", navn: "Gaver", pris: 12, jul: true, hvor: "benk", css: "right:2px;top:74px;width:62px" },
    { id: "pynt_kattunge", navn: "Kattunge", pris: 15, hvor: "benk", css: "left:0;bottom:4px;width:80px" },
    { id: "jul_nisse", navn: "Nisse", pris: 15, jul: true, hvor: "benk", css: "left:10px;top:66px;width:48px" },
    { id: "pynt_gjokur", navn: "Gjøkur", pris: 20, hvor: "rom", css: "left:86px;top:122px;width:34px" },
    { id: "jul_tre", navn: "Juletre", pris: 20, jul: true, hvor: "rom", css: "left:66px;bottom:-10px;width:60px" },
    { id: "jul_pepperkakehus", navn: "Pepperkakehus", pris: 25, jul: true, hvor: "benk", css: "right:0;bottom:4px;width:80px" },
  ];
  // Utsikten fra vinduet tegnes her: [form, mål, farge om natta, farge om dagen, «natt» = synes bare i mørket].
  const UTSIKT = {
    aser: { navn: "Åser", pris: 0, tegn: [["path", { d: "M0 92 Q22 74 46 88 T100 82 V110 H0Z" }, "#12301f", "#5fb86a"]] },
    vinter: { navn: "Vinter", pris: 8, tegn: [["path", { d: "M0 92 Q22 74 46 88 T100 82 V110 H0Z" }, "#54648c", "#f4f8ff"],
      ["path", { d: "M70 84 l5 -14 l5 14Z M72 76 l3 -10 l3 10Z M73 84 h4 v5 h-4Z" }, "#0e2418", "#2f7d4f"],
      ["path", { d: "M12 20 h2 v2 h-2Z M30 44 h2 v2 h-2Z M48 26 h2 v2 h-2Z M66 50 h2 v2 h-2Z M84 30 h2 v2 h-2Z M22 64 h2 v2 h-2Z M58 70 h2 v2 h-2Z M90 62 h2 v2 h-2Z M40 8 h2 v2 h-2Z M76 10 h2 v2 h-2Z" }, "#dfe6f5", "#ffffff"]] },
    fjell: { navn: "Fjell", pris: 12, tegn: [["path", { d: "M-5 110 L22 52 L40 82 L62 44 L105 110Z" }, "#1c2436", "#7f8fa8"],
      ["path", { d: "M22 52 L14.5 68 L22 63.5 L28.5 66Z M62 44 L53 60 L62 55 L70 58Z" }, "#8f98aa", "#ffffff"],
      ["path", { d: "M0 98 Q50 88 100 98 V110 H0Z" }, "#12301f", "#5fb86a"]] },
    hav: { navn: "Hav", pris: 15, tegn: [["rect", { x: 0, y: 84, width: 100, height: 26 }, "#0d2347", "#3c8fd6"],
      ["path", { d: "M58 82 L58 62 L47 82Z M60 82 L60 58 L74 82Z" }, "#9aa3b5", "#ffffff"],
      ["path", { d: "M44 83 H78 L73 91 H49Z" }, "#3a1f16", "#b55a30"]] },
    by: { navn: "By", pris: 18, tegn: [["path", { d: "M0 110 V80 H14 V66 H28 V84 H40 V58 H56 V78 H70 V70 H84 V86 H100 V110Z" }, "#141c33", "#8a93a8"],
      ["path", { d: "M17 70 h3 v4 h-3Z M22 78 h3 v4 h-3Z M43 63 h3 v4 h-3Z M49 63 h3 v4 h-3Z M43 72 h3 v4 h-3Z M49 82 h3 v4 h-3Z M73 75 h3 v4 h-3Z M78 84 h3 v4 h-3Z M5 86 h3 v4 h-3Z M88 92 h3 v4 h-3Z" }, "#ffd76a", "#ffd76a", "natt"]] },
  };
  const UTSIKT_IDER = Object.keys(UTSIKT);
  const RUNDE = 5;
  const BG_KANT = 0.313; // hvor langt ned i bakgrunnsbildet diskkanten ligger

  // ---------- Lagring ----------
  const SKEY = "klokkemaker_v1";
  const DEFAULTS = () => ({
    grade: 0, sett: false, level: 1, streak: 0, miss: 0, ease: 0, stats: {}, seen: {}, gears: 0, repaired: 0,
    owned: ["tre"], stil: "tre", pynt: [], pyntPa: [], utsikt: "aser", utsiktEid: ["aser"],
    read: null, calm: false, ring: false, voice: "",
    music: true, tick: true, sfx: true, musicVol: 30, tickVol: 30, sfxVol: 45,
  });
  let save = Object.assign(DEFAULTS(), (() => { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { return {}; } })());
  // Første gang: bruk trinnet eleven valgte på forsiden
  if (!save.grade) {
    let t = 0; try { t = +localStorage.getItem("skolespill.trinn") || 0; } catch (e) { /* privat modus */ }
    if (t >= 1 && t <= 7) { save.grade = t; save.level = START[t]; }
  }
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) { /* privat modus */ } };
  const autoRead = () => (save.read === null ? save.grade > 0 && save.grade <= 2 : save.read);
  function stat(L) {
    if (!save.stats[L]) save.stats[L] = { A: [0, 0], B: [0, 0] }; // [riktige uten hjelp, forsøk]
    return save.stats[L];
  }
  const antallRiktige = (L) => stat(L).A[0] + stat(L).B[0];

  function soundSettings() {
    Lyd.set({ music: save.music, tick: save.tick, sfx: save.sfx, calm: save.calm, musicVol: save.musicVol, tickVol: save.tickVol, sfxVol: save.sfxVol });
  }
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => { soundSettings(); Lyd.init(); }, { capture: true }));

  // ---------- Klokkene og vinduet ----------
  const rund = new K.Rund($("rundHost"), STILER[save.stil].rund);
  const digital = new K.Digital($("digHost"), STILER[save.stil].digital);

  // Vinduet: himmelen tegnes bak vindusrammen og følger tiden på døgnet.
  const VINDU = window.KLOKKE_VINDU; // { rute: [x, y, b, h] i prosent av bildet }
  $("vindu").innerHTML = `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMid slice" style="left:${VINDU.rute[0]}%;top:${VINDU.rute[1]}%;width:${VINDU.rute[2]}%;height:${VINDU.rute[3]}%">
    <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop id="h1" offset="0"/><stop id="h2" offset="1"/></linearGradient></defs>
    <rect width="100" height="110" fill="url(#hg)"/>
    <g id="stjerner" fill="#fff"><circle cx="14" cy="16" r="1.3"/><circle cx="33" cy="34" r="1"/><circle cx="52" cy="12" r="1.4"/><circle cx="71" cy="30" r="1"/><circle cx="86" cy="14" r="1.3"/><circle cx="22" cy="50" r="1"/><circle cx="80" cy="52" r="1.1"/><circle cx="60" cy="46" r=".9"/></g>
    <circle id="sol" r="11" fill="#ffd84a" stroke="#ffb52e" stroke-width="2"/>
    <g id="mane"><circle r="9" fill="#fff6d8"/><circle cx="4" cy="-3" r="7.5" id="maneSkygge"/></g>
    <g id="utsikt"></g>
  </svg><img src="assets/vindu.png" alt="">`;
  const SVGNS = "http://www.w3.org/2000/svg";
  let utsiktEl = [], sisteHimmel = 600;
  function byggUtsikt() {
    const gg = $("utsikt"); gg.textContent = ""; utsiktEl = [];
    (UTSIKT[save.utsikt] || UTSIKT.aser).tegn.forEach((t) => {
      const e = document.createElementNS(SVGNS, t[0]);
      for (const k in t[1]) e.setAttribute(k, t[1][k]);
      gg.appendChild(e); utsiktEl.push([e, t]);
    });
    himmel(sisteHimmel);
  }
  // Pynten legges inn én gang og vises eller skjules etter hva eleven har hengt opp
  PYNT.forEach((p) => {
    const html = `<img class="p" id="p_${p.id}" alt="" style="${p.css}" hidden>`;
    if (p.hvor === "rom") $("rom").insertAdjacentHTML("afterbegin", html); else $("rundHost").insertAdjacentHTML("afterbegin", html);
  });
  // Bildet hentes først når pynten er hengt opp, så spillet ikke laster ned alt i butikken ved start
  function visPynt() {
    PYNT.forEach((p) => {
      const e = $("p_" + p.id), pa = save.pyntPa.indexOf(p.id) >= 0;
      if (pa && !e.getAttribute("src")) e.src = "assets/" + p.id + ".png";
      e.hidden = !pa;
    });
  }
  const HIMMEL = [ // [time, farge øverst, farge nederst, lys på åsen]
    [0, "#0b1437", "#1b2a5c", 0.25], [5, "#1b2a5c", "#514a7a", 0.3], [6.5, "#6f7fc0", "#ffb48a", 0.6], [8, "#7cc4f5", "#cfeaff", 1],
    [16.5, "#6db9f0", "#cfeaff", 1], [18.5, "#5a7fc4", "#ffb070", 0.7], [20, "#2b3470", "#b0607a", 0.4], [21.5, "#0f1a44", "#1f2d60", 0.25], [24, "#0b1437", "#1b2a5c", 0.25],
  ];
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.substr(i, 2), 16));
  const bland = (a, b, k) => { const x = hex(a), y = hex(b); return "rgb(" + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",") + ")"; };
  function himmel(t24) {
    sisteHimmel = t24;
    const h = mod(t24, 1440) / 60;
    let i = 0; while (i < HIMMEL.length - 2 && HIMMEL[i + 1][0] <= h) i++;
    const a = HIMMEL[i], b = HIMMEL[i + 1], k = (h - a[0]) / (b[0] - a[0]);
    $("h1").setAttribute("stop-color", bland(a[1], b[1], k)); $("h2").setAttribute("stop-color", bland(a[2], b[2], k));
    const lys = a[3] + (b[3] - a[3]) * k;
    utsiktEl.forEach(([e, t]) => {
      e.setAttribute("fill", bland(t[2], t[3], lys));
      if (t[4] === "natt") e.setAttribute("opacity", Math.max(0, Math.min(1, 1.5 - lys * 2)).toFixed(2));
    });
    $("maneSkygge").setAttribute("fill", bland(a[1], b[1], k));
    $("stjerner").setAttribute("opacity", Math.max(0, 1 - lys * 1.6).toFixed(2));
    // Sola går i en bue fra 6 til 20, månen fra 20 til 6
    const bue = (p) => [8 + p * 84, 84 - Math.sin(p * Math.PI) * 66];
    const dag = h >= 6 && h <= 20, sp = bue((h - 6) / 14), mp = bue(mod(h - 20, 24) / 10);
    $("sol").setAttribute("cx", sp[0]); $("sol").setAttribute("cy", sp[1]); $("sol").setAttribute("opacity", dag ? 1 : 0);
    $("mane").setAttribute("transform", `translate(${mp[0]} ${mp[1]})`); $("mane").setAttribute("opacity", dag ? 0 : 1);
  }

  // Hvilken klokke som skal stilles, vises med gul glød bak klokka (se .glod i CSS).
  // Pekefingeren viser hva eleven kan dra i eller trykke på. Den vises bare de første gangene.
  let pekerTimer = 0;
  function skjulPeker() { clearTimeout(pekerTimer); $("peker").className.baseVal = ""; }
  function visPeker(klokke) {
    skjulPeker();
    if (G.lek || save.repaired >= 4) return;
    pekerTimer = setTimeout(() => {
      const p = $("peker"), w = wrap.getBoundingClientRect();
      let x, y, trykk = false;
      if (klokke === rund) {
        // tuppen av viseren som skal flyttes, og en liten bevegelse med klokka
        const b = rund.svg.getBoundingClientRect(), k = b.width / 1000, st = rund.stil;
        const time = rund.step >= 60, v = ((time ? mod(rund.t, 720) / 2 : mod(rund.t, 60) * 6) * Math.PI) / 180;
        const L = st.r * (time ? 0.5 : rund.ring ? 0.71 : 0.84) * 0.86;
        x = b.left + (st.cx + Math.sin(v) * L) * k; y = b.top + (st.cy - Math.cos(v) * L) * k;
        p.style.setProperty("--px", Math.cos(v) * 34 + "px"); p.style.setProperty("--py", Math.sin(v) * 34 + 8 + "px");
      } else {
        const b = $("digHost").querySelector(".dknapper.time .opp").getBoundingClientRect();
        x = b.left + b.width / 2; y = b.top + b.height / 2; trykk = true;
      }
      p.style.left = (x - w.left) / scale - 20 + "px"; p.style.top = (y - w.top) / scale - 4 + "px";
      p.className.baseVal = trykk ? "on trykk" : "on";
    }, 700);
  }

  // ---------- Skjermstørrelse ----------
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!(vw > 0 && vh > 0)) return;
    const pad = vw > vh ? Math.round(vh * 0.03) : 0, ah = vh - 2 * pad;
    H = Math.round(Math.min(1040, Math.max(700, (W * ah) / vw)));
    scale = Math.min(vw / W, ah / H);
    wrap.style.width = W + "px"; wrap.style.height = H + "px";
    wrap.style.left = (vw - W * scale) / 2 + "px"; wrap.style.top = (vh - H * scale) / 2 + "px";
    wrap.style.transform = `scale(${scale})`;
    plasser();
  }
  // Avstand fra toppen av spillflaten til et element, i spillets egne piksler.
  const yI = (elm, bunn) => { const b = elm.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return ((bunn ? b.bottom : b.top) - w.top) / scale; };
  /** Legger bakgrunnen slik at arbeidsbenken havner under det som skal stå på den. */
  function plasser() {
    const iSpill = $("sGame").classList.contains("on"), rom = $("rom"), romHjemme = rom.parentNode === $("sGame");
    let y; // der benkeplata skal være
    if (iSpill) {
      // På lave skjermer (liggende nettbrett) er rommet og den digitale klokka litt mindre, så rundklokka får plass.
      // Rundklokka er alltid størst, så viserne er lette å treffe med fingrene. Den står på disken og rekker
      // litt opp foran rommet. Snakkebobla ligger øverst i rommet, og kunden står under den.
      const k = Math.max(0, Math.min(1, (H - 700) / 140));
      const romH = Math.round(262 + 44 * k);
      if (romHjemme) rom.style.height = romH + "px";
      $("kunde").style.height = Math.max(96, romH - 60 - $("boble").offsetHeight + 4) + "px";
      $("sGame").style.setProperty("--dig", Math.round(180 + 50 * k) + "px");
      // Størrelsen på rundklokka settes her, så det virker uten aspect-ratio i CSS.
      const host = $("rundHost"), s = Math.max(120, Math.min(430, host.clientHeight, host.clientWidth));
      rund.svg.style.width = s + "px"; rund.svg.style.height = s + "px";
      y = romHjemme ? yI(rom, true) : G.kantY; // diskkanten ligger i underkant av rommet
      G.kantY = y;
    } else {
      y = BG_KANT * Math.max(840, H); // på menyen ligger bildet helt øverst, med rommet bak tittelen
    }
    // Bildet må dekke hele flaten nedenfor diskkanten. Over kanten er det rommet som synes.
    const f = BG_KANT, hB = Math.max(840, y / f, (H - y) / (1 - f)), bg = $("bg");
    bg.style.height = hB + "px"; bg.style.width = (hB * 768) / 1344 + "px"; bg.style.top = y - f * hB + "px";
  }
  const G = { skjerm: "sMenu", bunn: "sMenu", kantY: 200, lek: false, i: 0, opp: null, tilstand: "", fikk: 0, rene: 0, nyttNiva: 0, forrigeKunde: "", sisteTid: -1 };
  function vis(id) {
    G.skjerm = id;
    if (id === "sMenu" || id === "sGame") G.bunn = id;
    // Butikk, innstillinger, innføring og «ferdig» ligger oppå menyen eller spillet
    const under = id === "sDone" ? "sGame" : G.bunn;
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("on", s.id === id || s.id === under));
    // I butikken flyttes rommet inn i kortet, så eleven ser pynten med en gang. Etterpå flyttes det tilbake.
    const rom = $("rom"), holder = $("shopRom");
    if (id === "sShop") {
      holder.appendChild(rom);
      const s = holder.clientWidth / 480;
      // Rommet er like høyt som i spillet (så pynten havner riktig), men den øverste delen skjules.
      const hel = Math.round(BG_KANT * 840), vist = 196;
      rom.style.height = hel + "px"; rom.style.transform = `translateY(${-(hel - vist) * s}px) scale(${s})`;
      holder.style.height = Math.round(vist * s) + "px";
    } else if (rom.parentNode !== $("sGame")) {
      rom.style.transform = ""; $("sGame").insertBefore(rom, $("boble"));
    }
    plasser();
  }
  window.addEventListener("resize", resize);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 200));

  let toastTimer = 0;
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2200); }

  // ---------- Stemme ----------
  let voices = [];
  const canSpeak = () => "speechSynthesis" in window;
  function voiceScore(v) {
    let s = 0;
    if (/^(nb|no|nn)\b/i.test(v.lang) || /norsk|norwegian|bokmål/i.test(v.name)) s += 100;
    if (/natural|online|neural|premium|enhanced|forbedret/i.test(v.name)) s += 20;
    if (/google/i.test(v.name)) s += 8;
    if (/microsoft/i.test(v.name)) s += 3;
    return s;
  }
  function loadVoices() {
    if (!canSpeak()) return;
    voices = speechSynthesis.getVoices().slice().sort((a, b) => voiceScore(b) - voiceScore(a));
    const norsk = voices.filter((v) => voiceScore(v) >= 100), list = norsk.length ? norsk : voices.slice(0, 20), sel = $("optVoice");
    sel.innerHTML = list.map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)}</option>`).join("") || "<option>Ingen stemmer funnet</option>";
    if (save.voice && list.some((v) => v.voiceURI === save.voice)) sel.value = save.voice;
    $("voiceHint").textContent = norsk.length
      ? "Velg den stemmen som høres best ut. Edge på PC har de mest naturlige norske stemmene."
      : "Fant ingen norsk stemme på denne maskinen. Prøv nettleseren Edge, eller legg til norsk tale i systeminnstillingene.";
  }
  const chosenVoice = () => voices.find((v) => v.voiceURI === save.voice) || voices.find((v) => voiceScore(v) >= 100) || null;
  let speechGen = 0;
  function stopSpeech() { speechGen++; if (canSpeak()) speechSynthesis.cancel(); Lyd.set({ duck: false }); }
  function say(text) {
    if (!canSpeak() || !text) return;
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    stopSpeech();
    const gen = speechGen, v = chosenVoice();
    setTimeout(() => {
      if (gen !== speechGen) return;
      const u = new SpeechSynthesisUtterance(String(text).replace(/[«»"]/g, ""));
      if (v) u.voice = v;
      u.lang = v ? v.lang : "nb-NO"; u.rate = 0.85;
      u.onend = u.onerror = () => { if (gen === speechGen) Lyd.set({ duck: false }); };
      Lyd.set({ duck: true });
      speechSynthesis.speak(u);
    }, busy ? 150 : 0);
  }

  // ---------- Snakkeboblen ----------
  function boble(html, type, les) {
    const b = $("boble");
    b.classList.remove("ok", "hint"); if (type) b.classList.add(type);
    $("bobleTekst").innerHTML = html;
    if (les) say($("bobleTekst").textContent);
    if ($("sGame").classList.contains("on")) plasser(); // teksten og hvilken klokke som stilles, kan ha endret plassen
  }
  $("lesBtn").onclick = () => say($("bobleTekst").textContent);

  // ---------- Oppgaver ----------
  function lagTid(L, unnga) {
    const n = NIVA[L];
    for (let forsok = 0; forsok < 30; forsok++) {
      let h = R(1, 12), m = 0;
      if (L === 2) m = Math.random() < 0.75 ? 30 : 0;
      else if (L === 3) m = pick([15, 45, 15, 45, 30, 0]);
      else if (L === 4 || L === 6) m = Math.random() < 0.8 ? pick([5, 10, 20, 25, 35, 40, 50, 55]) : pick([0, 15, 30, 45]);
      else if (L === 5 || L === 7) m = Math.random() < 0.85 ? pick([1, 2, 3, 4, 6, 7, 8, 9]) + 10 * R(0, 5) : 5 * R(0, 11);
      if (n.mode24) h = Math.random() < 0.7 ? R(13, 23) : R(0, 12);
      const t = mod(h, n.mode24 ? 24 : 12) * 60 + m;
      if (t !== unnga) return t;
    }
    return 60;
  }
  /** En typisk feil: timen før eller etter, minuttene forskjøvet, eller 12 timer feil på 24-timersklokka. */
  function feilTid(t, n) {
    const valg = [t + 60, t - 60];
    if (n.step <= 30) valg.push(t + 30, t - 30);
    if (n.step <= 15) valg.push(t + 15, t - 15);
    if (n.step <= 5) valg.push(t + 5, t - 5, t + 10);
    const max = n.mode24 ? 1440 : 720;
    const ok = valg.map((v) => mod(v, max)).filter((v) => mod(v, 720) !== mod(t, 720));
    return pick(ok);
  }
  function svakRetning(L) {
    const s = stat(L), andel = (x) => (x[0] + 1) / (x[1] + 2);
    const a = andel(s.A), b = andel(s.B);
    if (Math.abs(a - b) < 0.08) return Math.random() < 0.5 ? "A" : "B";
    const svak = a < b ? "A" : "B";
    return Math.random() < 0.65 ? svak : svak === "A" ? "B" : "A";
  }
  function nyOppgave(i) {
    let L = save.level, lett = false;
    // De to første kundene er lette, og etter en feil kommer det lettere oppgaver en stund.
    if (L > 1 && (i < 2 || save.ease > 0 || Math.random() < 0.15)) { L--; lett = true; }
    if (save.ease > 0) save.ease--;
    const n = NIVA[L];
    let type;
    if (!save.seen[L]) type = "sammen";
    else { const r = Math.random(); type = r < 0.2 ? "ord" : r < 0.38 ? "feil" : "stille"; }
    let t = lagTid(L, G.sisteTid), retning = svakRetning(L);
    if (G.tving) { // bare for testing: ?test=1 og KM.tving = { L, type, retning, t }
      const tv = G.tving;
      if (tv.L) L = tv.L;
      if (tv.type) type = tv.type;
      if (tv.retning) retning = tv.retning;
      t = tv.t != null ? tv.t : lagTid(L, G.sisteTid);
      return { L, hoved: true, type, retning, t, mode24: NIVA[L].mode24, step: NIVA[L].step, forsok: 0, hjelp: false, hjelpTrinn: 0, valgt: false };
    }
    G.sisteTid = t;
    return { L, hoved: !lett, type, retning, t, mode24: n.mode24, step: n.step, forsok: 0, hjelp: false, hjelpTrinn: 0, valgt: false };
  }

  const TEKST = {
    // Samme korte setning hver gang, så eleven kjenner igjen oppgaven
    A: ["Den <b>runde</b> klokka har stoppet. Still den likt som den andre!"],
    B: ["Den <b>digitale</b> klokka har stoppet. Still den likt som den andre!"],
    takk: ["Tusen takk!", "Så flink du er!", "Nå går den igjen!", "Helt riktig!", "Du er en god klokkemaker!"],
  };
  const DAGSETNING = { "om natta": "Det er natt.", "om morgenen": "Det er morgen.", "om formiddagen": "Det er formiddag.", "om ettermiddagen": "Det er ettermiddag.", "om kvelden": "Det er kveld." };
  const tidTekst = (o) => `<b>${K.tidOrd(o.t)}</b>` + (o.mode24 ? " " + K.dagdel(o.t) : "");
  const malKlokke = (o) => (o.retning === "A" ? rund : digital);

  let koblet = false; // klokkene henger sammen (første oppgave på et nytt nivå og i lekerommet)
  function nullstillKlokker(o, ring) {
    const felles = { mode24: o.mode24, step: o.step, edit: false, urort: false, sover: false };
    rund.config(Object.assign({ ring }, felles)); digital.config(Object.assign({ rundt: false }, felles));
    rund.skygge(null); digital.skygge(null); rund.merk(null); digital.merk(null);
    ["rundHost", "digHost"].forEach((id) => $(id).classList.remove("velg", "gaar"));
  }
  const startTid = (t) => (mod(t, 720) === 0 ? 360 : 0);

  function startOppgave() {
    const o = (G.opp = nyOppgave(G.i)), n = NIVA[o.L];
    const ring = save.ring || (o.L >= 2 && antallRiktige(o.L) < 6);
    koblet = false; G.tilstand = "stiller";
    nullstillKlokker(o, ring);
    himmel(K.dagtid(o.t, o.mode24));
    const dag = o.mode24 ? DAGSETNING[K.dagdel(o.t)] + " " : "";
    let tekst;
    if (o.type === "sammen") {
      koblet = true;
      rund.setTime(startTid(o.t)); digital.setTime(startTid(o.t));
      rund.config({ edit: true, urort: true }); digital.config({ edit: true, urort: true, rundt: true });
      tekst = `Still klokka på ${tidTekst(o)}. Begge klokkene følger med!`; visPeker(rund);
    } else if (o.type === "ord") {
      const mal = malKlokke(o), annen = mal === rund ? digital : rund;
      mal.setTime(startTid(o.t)); mal.config({ edit: true, urort: true });
      annen.setTime(0); annen.config({ sover: true });
      tekst = `Klokka er ${tidTekst(o)}. Still den <b>${mal === rund ? "runde" : "digitale"}</b> klokka!`; visPeker(mal);
    } else if (o.type === "feil") {
      const mal = malKlokke(o), annen = mal === rund ? digital : rund;
      annen.setTime(o.t, true); mal.setTime(feilTid(o.t, n), true);
      G.tilstand = "velg";
      $("rundHost").classList.add("velg"); $("digHost").classList.add("velg");
      tekst = `Klokka er ${tidTekst(o)}. Hvilken klokke går feil? Trykk på den!`; skjulPeker();
    } else if (o.retning === "A") {
      digital.setTime(o.t); rund.setTime(startTid(o.t)); rund.config({ edit: true, urort: true });
      tekst = pick(TEKST.A); visPeker(rund);
    } else {
      rund.setTime(o.t, true); digital.setTime(startTid(o.t)); digital.config({ edit: true, urort: true });
      tekst = dag + pick(TEKST.B); visPeker(digital);
    }
    $("ferdigBtn").textContent = "Ferdig!"; $("ferdigBtn").disabled = true;
    $("hjelpBtn").disabled = false;
    boble(tekst, "", autoRead());
    prikker();
  }
  function prikker() {
    let s = "";
    for (let i = 0; i < RUNDE; i++) s += `<i class="${i < G.i ? "ok" : i === G.i ? "na" : ""}"></i>`;
    $("prikker").innerHTML = s;
    $("gears").textContent = save.gears;
  }
  function nyKunde() {
    let id; do { id = pick(KUNDER); } while (id === G.forrigeKunde);
    G.forrigeKunde = id;
    const k = $("kunde");
    k.src = `assets/kunde_${id}.png`;
    k.className = ""; void k.offsetWidth; k.className = "inn";
    Lyd.sfx("dor");
  }

  // Når eleven flytter på en klokke
  function rort(t, klokke, grep) {
    if (grep !== "slipp") Lyd.sfx("steg");
    skjulPeker();
    if (koblet) {
      const annen = klokke === rund ? digital : rund;
      if (annen.urort) annen.config({ urort: false });
      if (klokke === rund) digital.setTime(t); else rund.setTime(t, grep === "time");
      if (G.lek || !save.calm || grep === "slipp") himmel(K.dagtid(t, klokke.mode24));
    }
    if (!G.lek && G.tilstand === "stiller") {
      $("ferdigBtn").disabled = false;
      const o = G.opp;
      if (o && o.hintTid && Date.now() - o.hintTid > 2500) { o.hintTid = 0; boble(kortOppgave(o), "", false); }
    }
  }
  rund.onChange(rort); digital.onChange(rort);

  // «Finn feilen»: eleven trykker på klokka som går feil
  function velg(klokke) {
    const o = G.opp;
    if (G.lek || !o || G.tilstand !== "velg") return;
    const mal = malKlokke(o);
    if (klokke !== mal) {
      o.hjelp = true; Lyd.sfx("prov");
      boble(`Den går riktig. Klokka er ${tidTekst(o)}. Se på den andre!`, "hint", autoRead());
      return;
    }
    Lyd.sfx("trykk");
    G.tilstand = "stiller";
    $("rundHost").classList.remove("velg"); $("digHost").classList.remove("velg");
    mal.config({ edit: true, urort: true }); visPeker(mal);
    boble(`Ja, den går feil! Still den på ${tidTekst(o)}.`, "", autoRead());
  }
  $("rundHost").addEventListener("click", () => velg(rund));
  $("digHost").addEventListener("click", () => velg(digital));

  // Oppgaven sagt kort. Brukes når eleven har svart feil, så det alltid står hva som skal gjøres.
  function kortOppgave(o) {
    if (o.type === "sammen") return `Still klokka på ${tidTekst(o)}.`;
    const hvilken = malKlokke(o) === rund ? "runde" : "digitale";
    if (o.type === "ord" || o.type === "feil") return `Still den <b>${hvilken}</b> klokka på ${tidTekst(o)}.`;
    return `Still den <b>${hvilken}</b> klokka likt som den andre.`;
  }
  function sjekk() {
    const o = G.opp, mal = o.type === "sammen" ? digital : malKlokke(o);
    const svar = mal.t;
    const ok = mal === rund ? mod(svar, 720) === mod(o.t, 720) : svar === mod(o.t, mal.max);
    if (ok) return riktig();
    o.forsok++; o.hjelp = true;
    Lyd.sfx("prov");
    const timeDel = (t) => (mal === rund ? Math.floor(mod(t, 720) / 60) : Math.floor(mod(t, mal.max) / 60));
    const timeOk = timeDel(svar) === timeDel(o.t), minOk = mod(svar, 60) === mod(o.t, 60);
    const merke = { time: timeOk, min: o.step >= 60 ? null : minOk };
    mal.merk(merke); if (o.type === "sammen") rund.merk(merke);
    const m = mod(o.t, 60), neste = K.tidOrd((Math.floor(o.t / 60) + 1) * 60);
    let tekst;
    if (o.forsok >= 2) { visSkygge(); return; }
    if (minOk && mal === digital && o.mode24 && mod(svar - o.t, 1440) === 720) tekst = `Nesten! ${DAGSETNING[K.dagdel(o.t)]} Se ut av vinduet og prøv timen en gang til.`;
    else if (minOk && m === 30 && timeDel(svar) === mod(timeDel(o.t) + 1, mal === rund ? 12 : mal.max / 60)) tekst = `Nesten! Halv ${neste} er en halv time <b>før</b> ${neste}.`;
    else if (minOk && m > 15 && timeDel(svar) === mod(timeDel(o.t) + 1, mal === rund ? 12 : mal.max / 60)) tekst = `Nesten! Klokka har ikke blitt ${neste} ennå.`;
    else if (o.step >= 60) tekst = o.type === "stille"
      ? (mal === rund ? `Ikke helt. Se på de <span class="farge-t">blå tallene</span> på den andre klokka.` : `Ikke helt. Se hvor den <span class="farge-t">korte blå</span> viseren peker.`)
      : `Ikke helt. Timen skal være <b>${K.tidOrd(o.t)}</b>.`;
    else if (timeOk && !minOk) tekst = `<span class="farge-t">Timen er riktig!</span> Se på <span class="farge-m">minuttene</span> en gang til.`;
    else if (minOk && !timeOk) tekst = `<span class="farge-m">Minuttene er riktige!</span> Se på <span class="farge-t">timen</span> en gang til.`;
    else tekst = "Ikke helt. " + kortOppgave(o);
    boble(tekst, "hint", autoRead());
    o.hintTid = Date.now(); // når eleven stiller videre, kommer oppgaven tilbake i bobla
  }
  function visSkygge() {
    const o = G.opp, mal = o.type === "sammen" ? rund : malKlokke(o);
    o.hjelp = true; o.hjelpTrinn = 2;
    if (mal === rund && !rund.ring && o.step < 60) rund.config({ ring: true });
    mal.skygge(o.t);
    o.hintTid = 0;
    boble(mal === rund ? "Se på skyggen. Legg viserne oppå den." : "Se på de svake tallene. Still klokka helt likt.", "hint", autoRead());
    $("hjelpBtn").disabled = true;
  }
  function hjelp() {
    const o = G.opp;
    if (G.lek || !o || G.tilstand === "neste") return;
    Lyd.sfx("trykk");
    o.hjelp = true;
    if (G.tilstand === "velg") { // peker ut klokka som går feil
      const mal = malKlokke(o);
      G.tilstand = "stiller";
      $("rundHost").classList.remove("velg"); $("digHost").classList.remove("velg");
      mal.config({ edit: true, urort: true });
      boble(`Den ${mal === rund ? "runde" : "digitale"} klokka går feil. Still den på ${tidTekst(o)}.`, "hint", autoRead());
      return;
    }
    o.hjelpTrinn++;
    if (o.hjelpTrinn === 1) {
      if (!rund.ring && o.step < 60) rund.config({ ring: true });
      boble(o.step >= 60
        ? `Den <span class="farge-t">korte blå</span> viseren peker på timen. De <span class="farge-t">blå tallene</span> er timen.`
        : `<span class="farge-t">Blått er timer.</span> <span class="farge-m">Oransje er minutter.</span> Den lange viseren viser minuttene.`, "hint", autoRead());
    } else visSkygge();
  }

  function riktig() {
    const o = G.opp;
    G.tilstand = "neste"; koblet = false;
    stopSpeech(); skjulPeker();
    rund.config({ edit: false, urort: false, sover: false }); digital.config({ edit: false, urort: false, sover: false });
    rund.skygge(null); digital.skygge(null); rund.merk(null); digital.merk(null);
    rund.setTime(o.t, true); digital.setTime(o.t);
    $("rundHost").classList.add("gaar"); $("digHost").classList.add("gaar");
    himmel(K.dagtid(o.t, o.mode24));
    // Statistikk og nivå
    const ren = !o.hjelp;
    if (o.type !== "sammen") { const s = stat(o.L)[o.retning]; s[1]++; if (ren) s[0]++; }
    save.seen[o.L] = true;
    let opp = false;
    if (ren) G.rene++;
    if (!ren) save.ease = 2;
    if (o.hoved && o.type !== "sammen") {
      if (ren) {
        save.streak++; save.miss = 0;
        if (save.streak >= 3 && save.level < NIVA.length - 1) { save.level++; save.streak = 0; opp = true; G.nyttNiva = save.level; }
      } else {
        save.streak = 0; save.miss++;
        if (save.miss >= 3 && save.level > 1) { save.level--; save.miss = 0; }
      }
    }
    save.gears++; save.repaired++; G.fikk++; G.i++;
    persist();
    Lyd.sfx("riktig");
    const k = $("kunde"); k.className = ""; void k.offsetWidth; k.className = "glad";
    flyTannhjul();
    boble(`${pick(TEKST.takk)} Klokka er ${tidTekst(o)}.`, "ok", autoRead());
    prikker();
    $("ferdigBtn").textContent = G.i >= RUNDE ? "Se hva du fikk" : "Neste kunde";
    $("ferdigBtn").disabled = false; $("hjelpBtn").disabled = true;
    if (opp) setTimeout(() => { toast("Nytt nivå: " + NIVA[save.level].navn + "!"); Lyd.sfx("niva"); }, 900);
  }
  function flyTannhjul() {
    if (save.calm) { Lyd.sfx("tannhjul"); return; }
    const f = $("fly"), w = wrap.getBoundingClientRect(), a = rund.svg.getBoundingClientRect(), b = $("gears").getBoundingClientRect();
    const x0 = (a.left + a.width / 2 - w.left) / scale - 27, y0 = (a.top + a.height / 2 - w.top) / scale - 27;
    f.style.left = x0 + "px"; f.style.top = y0 + "px";
    f.style.setProperty("--dx", (b.left - w.left) / scale - 40 - x0 + "px"); f.style.setProperty("--dy", (b.top - w.top) / scale - 14 - y0 + "px");
    f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
    setTimeout(() => { Lyd.sfx("tannhjul"); f.classList.remove("on"); }, 800);
  }

  function neste() {
    if (G.i >= RUNDE) return rundeFerdig();
    const k = $("kunde"); k.className = "ut";
    $("ferdigBtn").disabled = true;
    setTimeout(() => { nyKunde(); startOppgave(); }, save.calm ? 60 : 340);
  }
  function rundeFerdig() {
    const bonus = 2;
    save.gears += bonus; persist();
    stopSpeech();
    $("doneTittel").textContent = G.rene >= RUNDE ? "Helt perfekt!" : G.rene >= 3 ? "Bra jobbet!" : "Godt jobbet!";
    $("doneRad").innerHTML = Array(RUNDE).fill(0).map((_, i) => `<img src="assets/tannhjul.png" alt="" style="animation-delay:${i * 0.12}s">`).join("");
    $("doneTekst").textContent = `Du reparerte ${RUNDE} klokker.`;
    $("doneGears").textContent = `+${G.fikk + bonus} tannhjul`;
    $("doneNiva").innerHTML = G.nyttNiva ? `Nytt nivå: <b>${NIVA[G.nyttNiva].navn}</b>` : `Du øver på: <b>${NIVA[save.level].navn}</b>`;
    Lyd.sfx("ferdig");
    vis("sDone");
  }
  $("ferdigBtn").onclick = () => {
    if (G.lek) return siTiden();
    Lyd.sfx("trykk");
    if (G.tilstand === "neste") neste(); else if (G.tilstand === "stiller") sjekk();
  };
  $("hjelpBtn").onclick = hjelp;

  function startRunde() {
    if (!save.grade) { toast("Velg trinn først"); return; }
    if (!save.sett) { G.etterHow = startRunde; vis("sHow"); return; }
    G.lek = false; G.i = 0; G.fikk = 0; G.rene = 0; G.nyttNiva = 0;
    $("sGame").classList.remove("lek");
    vis("sGame");
    nyKunde(); startOppgave();
    plasser();
  }

  // ---------- Lekerommet: klokkene henger sammen, ingen oppgaver ----------
  const LEK = { ring: true, mode24: false, steg: 5 };
  function lekOppsett(t) {
    const felles = { mode24: LEK.mode24, step: LEK.steg, edit: true, urort: false, sover: false };
    rund.config(Object.assign({ ring: LEK.ring }, felles)); digital.config(Object.assign({ rundt: true }, felles));
    const tid = LEK.steg >= 60 ? Math.floor(t / 60) * 60 : Math.round(t / LEK.steg) * LEK.steg;
    rund.setTime(tid); digital.setTime(tid);
    himmel(K.dagtid(rund.t, LEK.mode24));
    $("lekRing").classList.toggle("pa", LEK.ring); $("lek24").classList.toggle("pa", LEK.mode24);
    $("lekSteg").textContent = "Steg: " + (LEK.steg === 60 ? "1 time" : LEK.steg + " min");
  }
  function startLek() {
    G.lek = true; G.opp = null; G.tilstand = "lek"; koblet = true;
    $("sGame").classList.add("lek");
    vis("sGame");
    $("kunde").src = "assets/maskot.png"; $("kunde").className = "inn";
    ["rundHost", "digHost"].forEach((id) => $(id).classList.remove("velg", "gaar"));
    rund.skygge(null); digital.skygge(null); rund.merk(null); digital.merk(null); skjulPeker();
    lekOppsett(600);
    $("ferdigBtn").textContent = "Si tiden"; $("ferdigBtn").disabled = false;
    $("gears").textContent = save.gears;
    boble("Dra i viserne eller trykk på pilene. Se hva som skjer!", "", autoRead());
    plasser();
  }
  function siTiden() {
    Lyd.sfx("trykk");
    const t = digital.t;
    boble(`Klokka er <b>${K.tidOrd(t)}</b>${LEK.mode24 ? " " + K.dagdel(t) : ""}.`, "ok", true);
  }
  $("lekRing").onclick = () => { LEK.ring = !LEK.ring; Lyd.sfx("trykk"); lekOppsett(digital.t); };
  $("lek24").onclick = () => {
    LEK.mode24 = !LEK.mode24; Lyd.sfx("trykk");
    lekOppsett(LEK.mode24 ? K.dagtid(digital.t, false) : mod(digital.t, 720));
  };
  $("lekSteg").onclick = () => { const s = [60, 30, 15, 5, 1]; LEK.steg = s[(s.indexOf(LEK.steg) + 1) % s.length]; Lyd.sfx("trykk"); lekOppsett(digital.t); };

  // ---------- Meny ----------
  function meny() {
    stopSpeech(); skjulPeker();
    $("grades").innerHTML = [1, 2, 3, 4, 5, 6, 7].map((g) => `<button data-g="${g}" class="${save.grade === g ? "sel" : ""}">${g}</button>`).join("");
    $("ovePa").textContent = save.grade ? `${save.grade}. trinn: du øver på ${NIVA[save.level].navn.toLowerCase()}.` : "";
    // Butikkbanneret sier hva eleven snart har råd til
    const varer = STIL_IDER.filter((id) => save.owned.indexOf(id) < 0).map((id) => STILER[id]).concat(PYNT.filter((p) => save.pynt.indexOf(p.id) < 0))
      .concat(UTSIKT_IDER.filter((id) => save.utsiktEid.indexOf(id) < 0).map((id) => UTSIKT[id])).sort((a, b) => a.pris - b.pris);
    const rad = varer.filter((v) => v.pris <= save.gears).pop(), nesteVare = varer.filter((v) => v.pris > save.gears)[0];
    $("shopLine").textContent = rad ? `Du har råd til ${rad.navn}!` : nesteVare ? `${nesteVare.pris - save.gears} tannhjul til, så kan du kjøpe ${nesteVare.navn}` : "Du har kjøpt alt!";
    $("shopBtn").classList.toggle("afford", !!rad);
    $("menuGears").textContent = save.gears;
    vis("sMenu");
  }
  $("grades").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const g = +b.dataset.g;
    if (g !== save.grade) { save.grade = g; save.level = START[g]; save.streak = 0; save.miss = 0; save.ease = 0; persist(); }
    Lyd.sfx("trykk"); meny();
  };
  $("playBtn").onclick = () => { Lyd.sfx("trykk"); startRunde(); };
  $("lekBtn").onclick = () => { Lyd.sfx("trykk"); startLek(); };
  $("homeBtn").onclick = () => { Lyd.sfx("trykk"); meny(); };
  $("againBtn").onclick = () => { Lyd.sfx("trykk"); startRunde(); };
  $("doneHome").onclick = () => { Lyd.sfx("trykk"); meny(); };
  $("shopBtn").onclick = $("doneShop").onclick = () => { Lyd.sfx("trykk"); butikk(); vis("sShop"); };
  $("setBtn").onclick = () => { Lyd.sfx("trykk"); innstillinger(); vis("sSettings"); };
  $("infoBtn").onclick = () => { Lyd.sfx("trykk"); vis("sInfo"); };
  $("howBtn").onclick = () => { Lyd.sfx("trykk"); stopSpeech(); G.etterHow = () => vis("sGame"); vis("sHow"); };
  $("howBtn2").onclick = () => { Lyd.sfx("trykk"); G.etterHow = meny; vis("sHow"); };
  $("howOk").onclick = () => { Lyd.sfx("trykk"); save.sett = true; persist(); const f = G.etterHow || meny; G.etterHow = null; f(); };
  document.querySelectorAll("button.back").forEach((b) => (b.onclick = () => { Lyd.sfx("trykk"); meny(); }));

  // ---------- Butikk ----------
  const pris = (n, eid, pa) => (eid ? `<span class="pris eid">${pa ? "I bruk" : "Bruk"}</span>` : `<span class="pris"><img src="assets/tannhjul.png" alt="">${n}</span>`);
  const utsiktIkon = (id) => `<svg class="b" viewBox="0 0 100 110"><rect width="100" height="110" rx="14" fill="#9fd4f7"/><circle cx="76" cy="26" r="11" fill="#ffd84a"/>${
    UTSIKT[id].tegn.map((t) => `<${t[0]} ${Object.keys(t[1]).map((k) => `${k}="${t[1][k]}"`).join(" ")} fill="${t[3]}"${t[4] === "natt" ? ' opacity="0"' : ""}/>`).join("")}</svg>`;
  function butikk() {
    $("shopGears").textContent = save.gears;
    const dyr = (eid, n) => (!eid && save.gears < n ? "dyr" : "");
    $("shopKlokker").innerHTML = STIL_IDER.map((id) => {
      const s = STILER[id], eid = save.owned.indexOf(id) >= 0, pa = save.stil === id;
      return `<div class="vare ${pa ? "pa" : ""} ${dyr(eid, s.pris)}" data-stil="${id}"><img class="b" src="${s.rund.bilde}" alt=""><b>${s.navn}</b>${pris(s.pris, eid, pa)}</div>`;
    }).join("");
    const pynt = (jul) => PYNT.filter((p) => !!p.jul === jul).map((p) => {
      const eid = save.pynt.indexOf(p.id) >= 0, pa = save.pyntPa.indexOf(p.id) >= 0;
      return `<div class="vare ${pa ? "pa" : ""} ${dyr(eid, p.pris)}" data-pynt="${p.id}"><img class="b" src="assets/${p.id}.png" alt=""><b>${p.navn}</b>${eid ? `<span class="pris eid">${pa ? "Framme" : "Ta fram"}</span>` : pris(p.pris)}</div>`;
    }).join("");
    $("shopJul").innerHTML = pynt(true); $("shopPynt").innerHTML = pynt(false);
    $("shopUtsikt").innerHTML = UTSIKT_IDER.map((id) => {
      const u = UTSIKT[id], eid = save.utsiktEid.indexOf(id) >= 0, pa = save.utsikt === id;
      return `<div class="vare ${pa ? "pa" : ""} ${dyr(eid, u.pris)}" data-utsikt="${id}">${utsiktIkon(id)}<b>${u.navn}</b>${pris(u.pris, eid, pa)}</div>`;
    }).join("");
    visPynt();
  }
  function kjop(n) {
    if (save.gears < n) { toast(`Du trenger ${n - save.gears} tannhjul til`); Lyd.sfx("prov"); return false; }
    save.gears -= n; Lyd.sfx("kjop"); return true;
  }
  $("sShop").addEventListener("click", (e) => {
    const v = e.target.closest(".vare"); if (!v) return;
    if (v.dataset.stil) {
      const id = v.dataset.stil;
      if (save.owned.indexOf(id) < 0) { if (!kjop(STILER[id].pris)) return; save.owned.push(id); } else Lyd.sfx("trykk");
      save.stil = id;
      rund.setStil(STILER[id].rund); digital.setStil(STILER[id].digital);
    } else if (v.dataset.utsikt) {
      const id = v.dataset.utsikt;
      if (save.utsiktEid.indexOf(id) < 0) { if (!kjop(UTSIKT[id].pris)) return; save.utsiktEid.push(id); } else Lyd.sfx("trykk");
      save.utsikt = id; byggUtsikt();
    } else {
      const id = v.dataset.pynt, p = PYNT.filter((x) => x.id === id)[0];
      if (save.pynt.indexOf(id) < 0) { if (!kjop(p.pris)) return; save.pynt.push(id); save.pyntPa.push(id); }
      else { Lyd.sfx("trykk"); const i = save.pyntPa.indexOf(id); if (i >= 0) save.pyntPa.splice(i, 1); else save.pyntPa.push(id); }
    }
    persist(); butikk();
  });

  // ---------- Innstillinger ----------
  function innstillinger() {
    $("optRead").checked = autoRead(); $("optCalm").checked = save.calm; $("optRing").checked = save.ring;
    $("optMusic").checked = save.music; $("optTick").checked = save.tick; $("optSfx").checked = save.sfx;
    $("volMusic").value = save.musicVol; $("volTick").value = save.tickVol; $("volSfx").value = save.sfxVol;
    $("nivaer").innerHTML = NIVA.slice(1).map((n, i) => `<button data-l="${i + 1}" class="${save.level === i + 1 ? "sel" : ""}"><span class="nr">${i + 1}</span>${n.navn}<span class="small" style="margin-left:auto">${n.eks}</span></button>`).join("");
  }
  const sync = () => { persist(); soundSettings(); document.body.classList.toggle("calm", save.calm); };
  $("optRead").onchange = (e) => { save.read = e.target.checked; sync(); if (!save.read) stopSpeech(); };
  $("optCalm").onchange = (e) => { save.calm = e.target.checked; sync(); };
  $("optRing").onchange = (e) => { save.ring = e.target.checked; sync(); };
  $("optVoice").onchange = (e) => { save.voice = e.target.value; sync(); say("Klokka er halv tre."); };
  [["optMusic", "music"], ["optTick", "tick"], ["optSfx", "sfx"]].forEach(([id, k]) => ($(id).onchange = (e) => { save[k] = e.target.checked; sync(); }));
  [["volMusic", "musicVol"], ["volTick", "tickVol"], ["volSfx", "sfxVol"]].forEach(([id, k]) => ($(id).oninput = (e) => { save[k] = +e.target.value; sync(); }));
  $("nivaer").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    save.level = +b.dataset.l; save.streak = 0; save.miss = 0; save.ease = 0; persist(); Lyd.sfx("trykk"); innstillinger();
  };
  $("resetBtn").onclick = () => {
    if (!window.confirm("Vil du starte helt på nytt? Tannhjul, pynt og nivå blir borte.")) return;
    save = DEFAULTS(); persist(); sync();
    rund.setStil(STILER.tre.rund); digital.setStil(STILER.tre.digital); byggUtsikt(); visPynt();
    meny();
  };

  if (/[?&]test=1/.test(location.search)) window.KM = { G, rund, digital, save: () => save, neste: () => { nyKunde(); startOppgave(); } };

  // ---------- Start ----------
  if (canSpeak()) { loadVoices(); speechSynthesis.addEventListener("voiceschanged", loadVoices); }
  window.addEventListener("pagehide", persist);
  document.body.classList.toggle("calm", save.calm);
  if (!STILER[save.stil]) save.stil = "tre";
  byggUtsikt(); visPynt();
  resize();
  meny();
  // Bildene lastes litt etter første visning; legg alt på plass en gang til når de er klare.
  window.addEventListener("load", resize);
})();
