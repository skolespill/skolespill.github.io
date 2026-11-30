/* Matteoppgaver for 1.–7. trinn, etter kompetansemålene i LK20 (matematikk).
   Hvert tema har gen(nivå) med nivå 1–3. Nivået justeres etter hvordan eleven svarer.
   Et svar er en tekst. Brøker skrives som {f:3/4} og vises som ekte brøk.
   Norsk skrivemåte: desimalkomma, · for gange og : for deling. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  // Tall på norsk: komma som desimaltegn, ekte minustegn, mellomrom i store tall.
  const fmt = (v) => {
    v = round(v, 3);
    const neg = v < 0; v = Math.abs(v);
    let [i, d] = String(v).split(".");
    if (i.length > 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (neg ? "−" : "") + i + (d ? "," + d : "");
  };
  const NAVN = ["Emma", "Noah", "Ella", "Oliver", "Nora", "Jakob", "Sara", "Filip", "Ingrid", "Aksel", "Leah", "Isak", "Maja", "Lukas", "Selma", "Theo"];
  const TING = ["klistremerker", "kuler", "godterier", "perler", "kort", "steiner", "blyanter"];

  // Fire svaralternativer: riktig svar + typiske feil + tall i nærheten.
  function numChoices(ans, wrongs = [], { min = 0, step = 1, allowNeg = false } = {}) {
    const set = [round(ans, 3)];
    const ok = (v) => Number.isFinite(v) && (allowNeg || v >= min) && !set.some((s) => Math.abs(s - v) < 1e-9);
    for (const w of shuffle(wrongs)) { const v = round(w, 3); if (set.length < 4 && ok(v)) set.push(v); }
    let guard = 0;
    while (set.length < 4 && guard++ < 200) {
      const v = round(ans + pick([1, 2, 3, 4, 5, 10]) * step * pick([-1, 1]), 3);
      if (ok(v)) set.push(v);
    }
    return shuffle(set).map(fmt);
  }
  function textChoices(ans, wrongs) {
    const set = [ans];
    for (const w of shuffle(wrongs)) if (set.length < 4 && !set.includes(w)) set.push(w);
    return shuffle(set);
  }
  const Q = (q, ans, choices, ex, vis) => ({ q, a: typeof ans === "number" ? fmt(ans) : ans, choices, ex, vis });

  // ---------- Hjelpere for forklaringer ----------
  function makeTenEx(a, b) {
    const s = a + b;
    if (a < 10 && s > 10) {
      const fill = 10 - a;
      return `${a} + ${b}: Ta ${fill} fra ${b} så du kommer til 10. Da er det ${b - fill} igjen. 10 + ${b - fill} = ${s}.`;
    }
    return `Start på ${a} og tell ${b} videre. Du kommer til ${s}.`;
  }
  function subEx(a, b) {
    const d = a - b;
    const ones = a % 10;
    if (a > 10 && a < 20 && b > ones) {
      return `${a} − ${b}: Først ${a} − ${ones} = 10. Så 10 − ${b - ones} = ${d}.`;
    }
    return `Start på ${a} og tell ${b} bakover. Du kommer til ${d}. Sjekk: ${d} + ${b} = ${a}.`;
  }
  function mulEx(a, b) {
    if (a <= 5) return `${a} · ${b} betyr ${a} grupper med ${b}: ${Array(a).fill(b).join(" + ")} = ${a * b}.`;
    if (b <= 5) return `${a} · ${b} er det samme som ${b} · ${a}: ${Array(b).fill(a).join(" + ")} = ${a * b}.`;
    return `${a} · ${b}: Tenk ${a} · ${b - 1} = ${a * (b - 1)}, og legg til én ${a} til: ${a * (b - 1)} + ${a} = ${a * b}.`;
  }
  const groupsVis = (g, e) => (g <= 6 && e <= 10 ? { t: "groups", g, e } : null);

  // ---------- Klokke (norsk: «halv tre» = 2.30) ----------
  const TIME_ORD = ["tolv", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve", "tolv"];
  function clockText(h, m) {
    const nxt = TIME_ORD[(h % 12) + 1];
    if (m === 0) return `${TIME_ORD[h % 12 || 12]}`;
    if (m === 30) return `halv ${nxt}`;
    if (m === 15) return `kvart over ${TIME_ORD[h % 12 || 12]}`;
    if (m === 45) return `kvart på ${nxt}`;
    return `${h}.${m}`;
  }
  function clockQ(mins) {
    const h = R(1, 12), m = pick(mins);
    const ans = clockText(h, m);
    const wrong = [];
    for (const mm of [0, 15, 30, 45]) for (const hh of [h, (h % 12) + 1, h === 1 ? 12 : h - 1]) {
      const t = clockText(hh, mm); if (t !== ans) wrong.push(t);
    }
    const ex = m === 30
      ? `Den lange viseren peker på 6, det er halv. «Halv» sier vi om timen som kommer: halv ${TIME_ORD[(h % 12) + 1]}.`
      : m === 0 ? `Den lange viseren peker rett opp på 12. Da er klokka hel: ${ans}.`
        : m === 15 ? `Den lange viseren peker på 3. Det er et kvarter etter hel: ${ans}.`
          : `Den lange viseren peker på 9. Det er et kvarter igjen til neste hele time: ${ans}.`;
    return Q("Hva er klokka?", "klokka " + ans, textChoices("klokka " + ans, wrong.map((w) => "klokka " + w)), ex, { t: "clock", h, m });
  }

  // ---------- Pluss og minus med «vanlige» tall (34 + 13, 52 − 27) ----------
  // Deler tallet i hundrere, tiere og enere: 285 -> [200, 80, 5]
  function partsOf(b) { const out = []; let m = 1; while (b > 0) { const d = b % 10; if (d) out.unshift(d * m); b = Math.floor(b / 10); m *= 10; } return out; }
  // Vanlig feil: trekker minste siffer fra største i hver kolonne (52 − 27 blir 35)
  function digitSubErr(a, b) { let r = 0, m = 1; while (a > 0 || b > 0) { r += Math.abs((a % 10) - (b % 10)) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; }
  // Vanlig feil: glemmer mentet (47 + 28 blir 65)
  function noCarry(a, b) { let r = 0, m = 1; while (a > 0 || b > 0) { r += (((a % 10) + (b % 10)) % 10) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return r; }
  function addSubEx(a, b, minus) {
    const op = minus ? "−" : "+", res = minus ? a - b : a + b;
    if (b < 10) {
      const e = a % 10, ten = a - e;
      if (minus && b > e) return `${fmt(a)} − ${b}: Først ned til ${fmt(ten)}: ${fmt(a)} − ${e} = ${fmt(ten)}. Så ${fmt(ten)} − ${b - e} = ${fmt(res)}.`;
      if (!minus && e + b >= 10) { const fill = 10 - e; return `${fmt(a)} + ${b}: Først opp til ${fmt(ten + 10)}: ${fmt(a)} + ${fill} = ${fmt(ten + 10)}. Så ${fmt(ten + 10)} + ${b - fill} = ${fmt(res)}.`; }
      return `Se på enerne: ${e} ${op} ${b} = ${minus ? e - b : e + b}. Da blir ${fmt(a)} ${op} ${b} = ${fmt(res)}.`;
    }
    let cur = a; const steps = [];
    for (const p of partsOf(b)) { const nx = minus ? cur - p : cur + p; steps.push(`${fmt(cur)} ${op} ${fmt(p)} = ${fmt(nx)}`); cur = nx; }
    const ps = partsOf(b).map(fmt);
    return `Del opp ${fmt(b)} i ${ps.slice(0, -1).join(", ")} og ${ps[ps.length - 1]}. ${steps.join(". ")}.` + (minus ? ` Sjekk: ${fmt(res)} + ${fmt(b)} = ${fmt(a)}.` : "");
  }
  function addSubQ(a, b, minus) {
    if (minus) { const d = a - b; return Q(`${fmt(a)} − ${fmt(b)} = ?`, d, numChoices(d, [digitSubErr(a, b), d + 10, d - 10, d + 1, d - 1]), addSubEx(a, b, true)); }
    const s = a + b;
    return Q(`${fmt(a)} + ${fmt(b)} = ?`, s, numChoices(s, [noCarry(a, b), s + 10, s - 10, s + 1, s - 1]), addSubEx(a, b, false));
  }

  // ---------- Temaer ----------
  const T = [];
  // extra: temaet er med bare når det er krysset av under Temaer (ikke i den vanlige blandingen).
  const add = (grade, id, name, gen, opts = {}) => T.push({ grade, id, name, gen, ...opts });

  // ===== 1. trinn =====
  add(1, "telle", "Telle", (lv) => {
    const n = lv === 1 ? R(1, 5) : lv === 2 ? R(4, 10) : R(8, 15);
    return Q("Hvor mange godterier?", n, numChoices(n, [n - 1, n + 1, n + 2], { min: 1 }),
      `Pek på ett og ett godteri og tell: 1, 2, 3 … Det er ${n}.`, { t: "count", n });
  });
  add(1, "pluss10", "Pluss til 10", (lv) => {
    const s = lv === 1 ? R(2, 5) : R(5, 10); const a = R(1, s - 1); const b = s - a;
    return Q(`${a} + ${b} = ?`, s, numChoices(s, [s - 1, s + 1, Math.abs(a - b)], { min: 0 }), makeTenEx(a, b), { t: "two", a, b });
  });
  add(1, "minus10", "Minus til 10", (lv) => {
    const a = lv === 1 ? R(2, 5) : R(5, 10); const b = R(1, a - 1); const d = a - b;
    return Q(`${a} − ${b} = ?`, d, numChoices(d, [d + 1, d - 1, a + b]), subEx(a, b), { t: "take", a, b });
  });
  add(1, "tiervenner", "Tiervenner", () => {
    const a = R(1, 9);
    return Q(`${a} + ? = 10`, 10 - a, numChoices(10 - a, [a, 11 - a, 9 - a]),
      `Tiervenner er to tall som blir 10 sammen. ${a} + ${10 - a} = 10.`, { t: "ten", a });
  });
  add(1, "storst", "Størst og minst", (lv) => {
    const max = lv === 1 ? 10 : lv === 2 ? 20 : 50;
    const nums = shuffle([...Array(max + 1).keys()]).slice(0, 4);
    const big = Math.random() < 0.6;
    const ans = big ? Math.max(...nums) : Math.min(...nums);
    return Q(big ? "Hvilket tall er størst?" : "Hvilket tall er minst?", ans, nums.map(fmt),
      big ? `${ans} er størst. Det kommer sist når vi teller.` : `${ans} er minst. Det kommer først når vi teller.`);
  });
  add(1, "tallrekke", "Tallrekker", (lv) => {
    const down = lv === 3 && Math.random() < 0.5;
    const start = lv === 1 ? R(0, 6) : R(3, 16);
    const seq = [0, 1, 2, 3].map((i) => (down ? start + 4 - i : start + i));
    const hole = R(1, 3); const ans = seq[hole];
    const shown = seq.map((v, i) => (i === hole ? "?" : v)).join(", ");
    return Q(`Hvilket tall mangler? ${shown}`, ans, numChoices(ans, [ans + 1, ans - 1, ans + 2]),
      down ? `Rekka teller nedover med 1. Tallet som mangler er ${ans}.` : `Rekka teller oppover med 1. Tallet som mangler er ${ans}.`);
  });

  // ===== 2. trinn =====
  add(2, "pluss20", "Pluss til 20", (lv) => {
    const a = lv === 1 ? R(5, 9) : R(6, 9); const b = lv === 1 ? R(2, 5) : R(3, 9); const s = a + b;
    return Q(`${a} + ${b} = ?`, s, numChoices(s, [s - 1, s + 1, s - 10, s + 10]), makeTenEx(a, b), { t: "two", a, b });
  });
  add(2, "minus20", "Minus til 20", () => {
    const a = R(11, 18); const b = R((a % 10) + 1, 9); const d = a - b;
    return Q(`${a} − ${b} = ?`, d, numChoices(d, [d + 1, d - 1, d + 10, b - (a % 10)]), subEx(a, b));
  });
  add(2, "pluss100", "Pluss og minus til 100", (lv) => {
    const minus = Math.random() < 0.45;
    // Nivå 1: 34 + 5 uten tierovergang. Nivå 2: 34 + 8 og 21 − 7 med tierovergang. Nivå 3: 34 + 13 og 52 − 27.
    for (;;) {
      const a = R(11, 89), b = lv === 3 ? R(11, 59) : R(2, 9);
      if (b % 10 === 0) continue;
      const cross = minus ? a % 10 < b % 10 : (a % 10) + (b % 10) >= 10;
      if (lv === 1 && cross) continue;
      if (lv === 2 && !cross) continue;
      if (minus ? a - b < 1 : a + b > 100) continue;
      return addSubQ(a, b, minus);
    }
  });
  add(2, "hopp", "Telle med 2, 5 og 10", () => {
    const step = pick([2, 5, 10]); const start = step * R(0, 5);
    const seq = [0, 1, 2, 3].map((i) => start + i * step); const ans = seq[3] + step;
    return Q(`Hva kommer etter? ${seq.join(", ")}, ?`, ans, numChoices(ans, [ans + 1, ans - 1, seq[3] + 1, ans + step]),
      `Tallene øker med ${step} hver gang. ${seq[3]} + ${step} = ${ans}.`);
  });
  add(2, "dobbel", "Dobbelt og halvparten", (lv) => {
    const n = lv === 1 ? R(1, 5) : lv === 2 ? R(4, 10) : R(10, 25);
    if (Math.random() < 0.5) return Q(`Hva er det dobbelte av ${n}?`, n * 2, numChoices(n * 2, [n + 2, n * 2 + 1, n * 2 - 2]), `Det dobbelte er to like mye: ${n} + ${n} = ${n * 2}.`);
    return Q(`Hva er halvparten av ${n * 2}?`, n, numChoices(n, [n * 4, n + 1, n - 1]), `Del ${n * 2} i to like deler. ${n} + ${n} = ${n * 2}, så halvparten er ${n}.`);
  });
  add(2, "partall", "Partall og oddetall", (lv) => {
    const max = lv === 1 ? 20 : 100;
    const even = Math.random() < 0.5;
    const pool = shuffle([...Array(max).keys()].map((i) => i + 1));
    const ans = pool.find((v) => (v % 2 === 0) === even);
    const others = pool.filter((v) => (v % 2 === 0) !== even).slice(0, 3);
    return Q(even ? "Hvilket tall er et partall?" : "Hvilket tall er et oddetall?", ans, shuffle([ans, ...others]).map(fmt),
      even ? `Partall slutter på 0, 2, 4, 6 eller 8. ${ans} er et partall.` : `Oddetall slutter på 1, 3, 5, 7 eller 9. ${ans} er et oddetall.`);
  });
  add(2, "klokke1", "Klokka: hel og halv", () => clockQ([0, 30]));

  // ===== 3. trinn =====
  // 3. trinn holder seg under 100, så elevene får mestring. Tresifrede tall kommer på 4. trinn.
  add(3, "pm100", "Pluss og minus under 100", (lv) => {
    const minus = Math.random() < 0.45;
    // Nivå 1: 34 + 8 og 21 − 7 (tierovergang). Nivå 2: 34 + 13 og 58 − 23 (uten tierovergang).
    // Nivå 3: 47 + 28 og 63 − 27 (med tierovergang).
    for (;;) {
      const a = R(lv === 1 ? 11 : 21, 98), b = lv === 1 ? R(3, 9) : R(11, 69);
      if (a % 10 === 0 || b % 10 === 0) continue;
      if (minus ? a - b < 1 : a + b > 99) continue;
      const cross = minus ? a % 10 < b % 10 : (a % 10) + (b % 10) >= 10;
      if ((lv === 2 && cross) || (lv !== 2 && !cross)) continue;
      return addSubQ(a, b, minus);
    }
  });
  add(3, "gange2510", "Gangetabellen 2, 5 og 10", (lv) => {
    const a = pick([2, 5, 10]); const b = lv === 1 ? R(1, 5) : R(1, 10);
    const [x, y] = Math.random() < 0.5 ? [b, a] : [a, b];
    return Q(`${x} · ${y} = ?`, x * y, numChoices(x * y, [x + y, x * y + a, x * y - a, x * (y + 1)]), mulEx(x, y), groupsVis(x, y));
  });
  add(3, "gange34", "Gangetabellen 3 og 4", (lv) => {
    const a = lv === 3 ? pick([2, 3, 4, 5, 10]) : pick([3, 4]); const b = lv === 1 ? R(1, 5) : R(1, 10);
    const [x, y] = Math.random() < 0.5 ? [b, a] : [a, b];
    return Q(`${x} · ${y} = ?`, x * y, numChoices(x * y, [x + y, x * y + a, x * y - a, x * (y + 1)]), mulEx(x, y), groupsVis(x, y));
  });
  add(3, "dele3", "Deling (fordeling)", (lv) => {
    // 3. trinn begynner så vidt med deling: svaret er alltid 1–5, og det er alltid et bilde å telle på.
    // Nivå 1: dele på 2 (halvparten). Nivå 2: dele på 2, 5 eller 10. Nivå 3: dele på 2, 3, 4, 5 eller 10.
    const d = lv === 1 ? 2 : lv === 2 ? pick([2, 5, 10]) : pick([2, 3, 4, 5, 10]);
    const q = R(1, 5), n = d * q;
    const ex = d === 2 ? `Del ${n} i to like store deler. Halvparten av ${n} er ${q}, fordi ${q} + ${q} = ${n}.`
      : `Del ${n} likt på ${d}. Hver får ${q}, fordi ${d} · ${q} = ${n}.`;
    if (Math.random() < 0.65) {
      const name = pick(NAVN), ting = pick(TING);
      return Q(`${name} har ${n} ${ting} og deler dem likt på ${d} venner. Hvor mange får hver?`, q, numChoices(q, [q + 1, q - 1, d, q + 2]), ex, groupsVis(d, q));
    }
    return Q(`${n} : ${d} = ?`, q, numChoices(q, [q + 1, q - 1, d, q + 2]), ex, groupsVis(d, q));
  });
  add(3, "plass", "Plassverdi", (lv) => {
    const h = R(1, 9), t = R(0, 9), e = R(0, 9); const n = h * 100 + t * 10 + e;
    const k = lv === 1 ? 0 : R(0, 2);
    if (k === 0) return Q(`${h} hundrere, ${t} tiere og ${e} enere. Hvilket tall er det?`, n, numChoices(n, [e * 100 + t * 10 + h, h * 100 + e * 10 + t, h + t + e]),
      `${h} hundrere = ${h * 100}. ${t} tiere = ${t * 10}. ${e} enere = ${e}. ${h * 100} + ${t * 10} + ${e} = ${n}.`);
    if (k === 1) return Q(`Hvilket siffer står på tierplassen i ${n}?`, t, numChoices(t, [h, e, t + 1]), `I ${n} står ${h} på hundrerplassen, ${t} på tierplassen og ${e} på enerplassen.`);
    return Q(`Hva er verdien av sifferet ${h} i ${n}?`, h * 100, numChoices(h * 100, [h, h * 10, h * 1000]), `${h} står på hundrerplassen, så det betyr ${h} hundrere = ${h * 100}.`);
  });
  add(3, "tekst3", "Tekstoppgaver", (lv) => {
    const name = pick(NAVN), ting = pick(TING);
    const k = R(0, lv === 1 ? 1 : 3);
    if (k === 0) { const a = R(12, 60), b = R(5, 30); return Q(`${name} har ${a} ${ting}. ${name} får ${b} til. Hvor mange har ${name} nå?`, a + b, numChoices(a + b, [a - b, a + b + 10, a + b - 1]), `Får til betyr pluss: ${a} + ${b} = ${a + b}.`); }
    if (k === 1) { const a = R(30, 80), b = R(5, 25); return Q(`${name} har ${a} ${ting} og gir bort ${b}. Hvor mange er igjen?`, a - b, numChoices(a - b, [a + b, a - b + 10, a - b - 1]), `Gir bort betyr minus: ${a} − ${b} = ${a - b}.`); }
    if (k === 2) { const g = R(2, 5), e = pick([2, 3, 4, 5, 10]); return Q(`Det er ${g} poser med ${e} ${ting} i hver. Hvor mange ${ting} er det til sammen?`, g * e, numChoices(g * e, [g + e, g * e + e, g * e - e]), mulEx(g, e), groupsVis(g, e)); }
    const d = pick([2, 5]), q = R(2, 5); return Q(`${d * q} barn skal stå i ${d} like lange rekker. Hvor mange barn står i hver rekke?`, q, numChoices(q, [q + 1, d * q - d, q - 1]), `${d * q} : ${d} = ${q}, fordi ${d} · ${q} = ${d * q}.`, groupsVis(d, q));
  });

  add(3, "gange110", "Hele gangetabellen 1–10 (ekstra)", (lv) => {
    // Nivå 1: ganger med 1, 2, 5 og 10. Nivå 2: ganger med 1–5. Nivå 3: hele tabellen 1–10.
    const a = R(1, 10), b = lv === 1 ? pick([1, 2, 5, 10]) : lv === 2 ? R(1, 5) : R(1, 10);
    const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
    return Q(`${x} · ${y} = ?`, x * y, numChoices(x * y, [x + y, x * y + x, x * y - y, x * (y + 1)], { min: 0 }), mulEx(x, y), groupsVis(x, y));
  }, { extra: true });

  // ===== 4. trinn =====
  add(4, "gangetabell", "Hele gangetabellen 1–10", (lv) => {
    // Nivå 1: 1–10 ganger 1–5. Nivå 2: hele tabellen 1–10. Nivå 3: de vanskelige (6–9 ganger 6–9).
    const a = lv === 3 ? R(6, 9) : R(1, 10), b = lv === 1 ? R(1, 5) : lv === 2 ? R(1, 10) : R(6, 9);
    return Q(`${a} · ${b} = ?`, a * b, numChoices(a * b, [a * b + a, a * b - b, a + b, (a - 1) * b, a * (b + 1)]), mulEx(a, b), groupsVis(a, b));
  });
  add(4, "dele4", "Deling i gangetabellen", (lv) => {
    const d = lv === 1 ? R(2, 5) : R(2, 9); const q = lv === 3 ? R(6, 10) : R(2, 10); const n = d * q;
    return Q(`${n} : ${d} = ?`, q, numChoices(q, [q + 1, q - 1, n - d, q + 2]), `Tenk gange baklengs: ${d} · ? = ${n}. ${d} · ${q} = ${n}, så ${n} : ${d} = ${q}.`, groupsVis(d, q));
  });
  add(4, "brokdel", "Brøkdel av en mengde", (lv) => {
    const b = lv === 1 ? 2 : pick([2, 3, 4, 5]); const a = lv === 3 && b > 2 ? R(2, b - 1) : 1; const per = R(2, 8); const n = b * per; const ans = a * per;
    return Q(`Hva er {f:${a}/${b}} av ${n}?`, ans, numChoices(ans, [per, n - ans, n / 2, ans + 1].filter((v) => v !== ans || a === 1)),
      a === 1 ? `Del ${n} i ${b} like deler: ${n} : ${b} = ${per}.` : `Én ${b}-del av ${n} er ${n} : ${b} = ${per}. ${a} slike deler er ${a} · ${per} = ${ans}.`, { t: "frac", a, b });
  });
  add(4, "pm1000", "Pluss og minus til 1000 og 10 000", (lv) => {
    const minus = Math.random() < 0.45;
    // Nivå 1: 245 + 38 og 312 − 47. Nivå 2: 467 + 285 og 803 − 356. Nivå 3: 2350 + 475 og 5003 − 1278.
    for (;;) {
      let a, b;
      if (lv === 1) { a = R(101, 899); b = R(11, 99); }
      else if (lv === 2) { a = R(201, 899); b = R(101, 499); }
      else { a = Math.random() < 0.3 ? R(2, 9) * 1000 + pick([0, R(1, 9) * 100]) + R(1, 9) : R(1001, 8999); b = R(101, 2999); }
      if (a % 10 === 0 || b % 10 === 0) continue;
      if (minus ? a - b < 1 : a + b > (lv === 3 ? 9999 : 999)) continue;
      return addSubQ(a, b, minus);
    }
  });
  add(4, "klokke2", "Klokka: kvart over og kvart på", () => clockQ([0, 15, 30, 45]));
  add(4, "maling", "Måling: m, cm, kg, liter", (lv) => {
    const k = R(0, 3); const n = lv === 1 ? R(1, 5) : R(2, 9);
    if (k === 0) return Q(`${n} meter = ? centimeter`, n * 100, numChoices(n * 100, [n * 10, n * 1000, n * 100 + 10]), `1 meter = 100 centimeter. ${n} meter = ${n} · 100 = ${n * 100} cm.`);
    if (k === 1) return Q(`${n} liter = ? desiliter`, n * 10, numChoices(n * 10, [n * 100, n, n * 10 + 1]), `1 liter = 10 desiliter. ${n} liter = ${n * 10} dl.`);
    if (k === 2) return Q(`${n} kilo = ? gram`, n * 1000, numChoices(n * 1000, [n * 100, n * 10, n * 1000 + 100]), `1 kilo = 1000 gram. ${n} kg = ${n * 1000} g.`);
    const c = R(1, 9) * 10; return Q(`${n} m og ${c} cm = ? cm`, n * 100 + c, numChoices(n * 100 + c, [n + c, n * 10 + c, n * 100 + c + 10]), `${n} m = ${n * 100} cm. ${n * 100} + ${c} = ${n * 100 + c} cm.`);
  });
  add(4, "gangetiere", "Gange med tiere", (lv) => {
    const a = R(2, 9), b = R(2, lv === 1 ? 5 : 9) * 10;
    return Q(`${a} · ${b} = ?`, a * b, numChoices(a * b, [a * b / 10, a * b * 10, a + b, a * b + 10]), `${a} · ${b / 10} = ${a * b / 10}. ${b} er 10 ganger så mye som ${b / 10}, så svaret er ${a * b}.`);
  });

  // ===== 5. trinn =====
  add(5, "desimalpluss", "Desimaltall: pluss og minus", (lv) => {
    const a = lv === 1 ? R(1, 6) / 10 : R(11, 49) / 10; const b = lv === 1 ? R(1, 3) / 10 : R(11, 39) / 10;
    if (lv > 1 && Math.random() < 0.4) { const s = round(a + b, 1); return Q(`${fmt(s)} − ${fmt(b)} = ?`, a, numChoices(a, [a + 1, a - 0.1, a + 0.1, round(s - b * 10, 1)], { step: 0.1 }), `Tideler for seg og hele for seg. ${fmt(s)} − ${fmt(b)} = ${fmt(a)}.`); }
    const s = round(a + b, 1);
    return Q(`${fmt(a)} + ${fmt(b)} = ?`, s, numChoices(s, [s + 1, s - 0.1, round(s * 10) / 100, s + 0.1], { step: 0.1 }),
      `Pass på at kommaet står under kommaet. Tideler + tideler, hele + hele: ${fmt(a)} + ${fmt(b)} = ${fmt(s)}.`);
  });
  add(5, "desimalstorst", "Hvilket desimaltall er størst?", () => {
    const base = R(1, 8) / 10;
    const opts = shuffle([base + 0.05, base + 0.1, base - 0.05 + 0.005, base + 0.009].map((v) => round(v, 3)));
    const ans = Math.max(...opts);
    return Q("Hvilket tall er størst?", ans, opts.map(fmt), `Sammenlign tidelene først, så hundredelene. Et tall med flere siffer er ikke alltid størst. ${fmt(ans)} er størst.`);
  });
  add(5, "gangestor", "Gange flersifret med ensifret", (lv) => {
    const a = lv === 1 ? R(11, 30) : lv === 2 ? R(21, 99) : R(101, 350); const b = R(2, lv === 1 ? 5 : 9);
    const t = Math.floor(a / 10) * 10, e = a % 10;
    return Q(`${a} · ${b} = ?`, a * b, numChoices(a * b, [t * b + e, a * b + 10, a * b - b, a + b]), `Del opp tallet: ${t} · ${b} = ${t * b} og ${e} · ${b} = ${e * b}. ${t * b} + ${e * b} = ${a * b}.`);
  });
  add(5, "rest", "Deling med rest", () => {
    const d = R(3, 9), q = R(2, 9), r = R(1, d - 1); const n = d * q + r;
    const ans = `${q} rest ${r}`;
    return Q(`${n} : ${d} = ?`, ans, textChoices(ans, [`${q + 1} rest ${r}`, `${q} rest ${r + 1 < d ? r + 1 : r - 1}`, `${q - 1} rest ${r + d}`, `${q}`]),
      `${d} · ${q} = ${d * q}. Det er ${n} − ${d * q} = ${r} igjen. Svaret er ${q} rest ${r}.`);
  });
  add(5, "likebrok", "Like store brøker", (lv) => {
    const b = pick([2, 3, 4, 5]); const a = R(1, b - 1); const k = lv === 1 ? 2 : R(2, 4);
    return Q(`{f:${a}/${b}} = {f:?/${b * k}}`, a * k, numChoices(a * k, [a + k, a, a * k + 1, b * k - a * k]),
      `Nevneren ble ganget med ${k} (${b} · ${k} = ${b * k}). Da må telleren også ganges med ${k}: ${a} · ${k} = ${a * k}.`, { t: "frac", a, b });
  });
  add(5, "areal", "Areal og omkrets", (lv) => {
    const w = R(2, lv === 1 ? 6 : 12), h = R(2, lv === 1 ? 5 : 9);
    if (Math.random() < 0.5) return Q(`Hva er arealet av rektangelet? (${w} cm og ${h} cm)`, w * h, numChoices(w * h, [2 * (w + h), w + h, w * h + w]),
      `Areal = lengde · bredde = ${w} · ${h} = ${w * h} kvadratcentimeter.`, { t: "rect", w, h });
    return Q(`Hva er omkretsen av rektangelet? (${w} cm og ${h} cm)`, 2 * (w + h), numChoices(2 * (w + h), [w * h, w + h, 2 * w + h]),
      `Omkrets = alle sidene lagt sammen: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} cm.`, { t: "rect", w, h });
  });
  add(5, "minusgrader", "Negative tall (temperatur)", () => {
    const from = R(-3, 6), ch = R(2, 9); const down = Math.random() < 0.6; const to = down ? from - ch : from + ch;
    return Q(`Det er ${fmt(from)} grader. Temperaturen ${down ? "synker" : "stiger"} ${ch} grader. Hvor mange grader er det nå?`, to,
      numChoices(to, [-to, down ? from + ch : from - ch, to + 1], { allowNeg: true }),
      `Start på ${fmt(from)} på tallinja og gå ${ch} ${down ? "ned" : "opp"}. Du kommer til ${fmt(to)}.`, { t: "line", from, to });
  });

  // ===== 6. trinn =====
  add(6, "brokpluss", "Brøk: pluss og minus", (lv) => {
    const b = pick([4, 5, 6, 7, 8, 9, 10]); const a = R(1, b - 2); const c = R(1, b - a - (lv === 1 ? 1 : 0));
    const minus = lv > 1 && Math.random() < 0.4;
    if (minus) {
      const s = a + c;
      return Q(`{f:${s}/${b}} − {f:${c}/${b}} = ?`, `{f:${a}/${b}}`, textChoices(`{f:${a}/${b}}`, [`{f:${a}/0}`, `{f:${a + 1}/${b}}`, `{f:${a}/${b * 2}}`, `{f:${Math.max(1, a - 1)}/${b}}`].filter((x) => !x.includes("/0"))),
        `Når nevnerne er like, trekker vi bare fra tellerne: ${s} − ${c} = ${a}. Nevneren blir ${b}.`);
    }
    const s = a + c;
    return Q(`{f:${a}/${b}} + {f:${c}/${b}} = ?`, `{f:${s}/${b}}`, textChoices(`{f:${s}/${b}}`, [`{f:${s}/${b * 2}}`, `{f:${s + 1}/${b}}`, `{f:${a * c}/${b}}`, `{f:${s - 1}/${b}}`]),
      `Når nevnerne er like, legger vi bare sammen tellerne: ${a} + ${c} = ${s}. Nevneren er fortsatt ${b}. Vi legger ikke sammen nevnerne!`, { t: "frac", a: s, b });
  });
  add(6, "tidel", "Gange og dele med 10 og 100", (lv) => {
    const n = lv === 1 ? R(2, 99) / 10 : R(101, 999) / 100; const f = lv === 1 ? 10 : pick([10, 100]);
    if (Math.random() < 0.5) return Q(`${fmt(n)} · ${f} = ?`, n * f, numChoices(n * f, [n * f / 10, n * f * 10, n + f], { step: 0.1 }), `Ganger vi med ${f}, flytter sifrene seg ${f === 10 ? "én plass" : "to plasser"} til venstre (kommaet flyttes mot høyre). ${fmt(n)} · ${f} = ${fmt(n * f)}.`);
    const m = round(n * 10, 2);
    return Q(`${fmt(m)} : 10 = ?`, n, numChoices(n, [m, n / 10, n * 100], { step: 0.1 }), `Deler vi med 10, flytter kommaet seg én plass mot venstre. ${fmt(m)} : 10 = ${fmt(n)}.`);
  });
  add(6, "prosent6", "Prosent: 50 %, 25 % og 10 %", (lv) => {
    const p = lv === 1 ? pick([50, 10]) : pick([50, 25, 10, 20]); const div = 100 / p; const n = div * R(2, 20) * (p === 10 ? 1 : 2);
    return Q(`Hva er ${p} % av ${n}?`, n / div, numChoices(n / div, [n - n / div, n / 10, n / 2, n * p / 10]),
      p === 50 ? `50 % er halvparten: ${n} : 2 = ${n / 2}.` : p === 25 ? `25 % er en firedel: ${n} : 4 = ${n / 4}.` : p === 10 ? `10 % er en tidel: ${n} : 10 = ${n / 10}.` : `20 % er en femtedel: ${n} : 5 = ${n / 5}.`);
  });
  add(6, "rekkefolge", "Regnerekkefølge", (lv) => {
    const a = R(2, 9), b = R(2, 6), c = R(2, 6);
    const k = R(0, lv === 1 ? 1 : 2);
    if (k === 0) return Q(`${a} + ${b} · ${c} = ?`, a + b * c, numChoices(a + b * c, [(a + b) * c, a + b + c, a * b + c]), `Gange før pluss: ${b} · ${c} = ${b * c}. Så ${a} + ${b * c} = ${a + b * c}.`);
    if (k === 1) return Q(`(${a} + ${b}) · ${c} = ?`, (a + b) * c, numChoices((a + b) * c, [a + b * c, a * c + b, a + b + c]), `Parentes først: ${a} + ${b} = ${a + b}. Så ${a + b} · ${c} = ${(a + b) * c}.`);
    const big = b * c * R(2, 4); return Q(`${big} − ${b * c} : ${c} = ?`, big - b, numChoices(big - b, [(big - b * c) / c, big - b * c, big + b]), `Deling før minus: ${b * c} : ${c} = ${b}. Så ${big} − ${b} = ${big - b}.`);
  });
  add(6, "snitt", "Gjennomsnitt", (lv) => {
    const n = lv === 1 ? 3 : 4; const mean = R(3, 15);
    let vals = Array.from({ length: n - 1 }, () => mean + R(-3, 3)); vals.push(mean * n - vals.reduce((s, v) => s + v, 0));
    if (vals[n - 1] < 0) vals = Array(n).fill(mean);
    const sum = vals.reduce((s, v) => s + v, 0);
    return Q(`Hva er gjennomsnittet av ${vals.join(", ")}?`, mean, numChoices(mean, [sum, Math.max(...vals), mean + 1, Math.round(sum / (n + 1))]),
      `Legg sammen alle: ${vals.join(" + ")} = ${sum}. Del på antallet (${n}): ${sum} : ${n} = ${mean}.`);
  });
  add(6, "negative6", "Negative tall", (lv) => {
    const a = R(-9, 9), b = R(2, 9); const minus = Math.random() < 0.5; const ans = minus ? a - b : a + b;
    const A = a < 0 ? `(${fmt(a)})` : fmt(a);
    return Q(`${A} ${minus ? "−" : "+"} ${b} = ?`, ans, numChoices(ans, [-ans, minus ? a + b : a - b, ans + 1], { allowNeg: true }),
      `Start på ${fmt(a)} på tallinja og gå ${b} ${minus ? "til venstre" : "til høyre"}. Du kommer til ${fmt(ans)}.`, { t: "line", from: a, to: ans });
  });

  // ===== 7. trinn =====
  add(7, "prosent7", "Prosent og rabatt", (lv) => {
    const p = pick([10, 20, 25, 30, 40, 75, 15]); const n = pick([200, 300, 400, 500, 600, 800, 120, 240, 160]);
    const part = (n * p) / 100;
    if (lv > 1 && Math.random() < 0.5) return Q(`En genser koster ${n} kr. Den er satt ned ${p} %. Hva koster den nå?`, n - part, numChoices(n - part, [part, n - p, n + part]),
      `${p} % av ${n} = ${part} kr. Ny pris: ${n} − ${part} = ${n - part} kr.`);
    return Q(`Hva er ${p} % av ${n}?`, part, numChoices(part, [n - part, n / p, part * 10, part + 10]), `1 % av ${n} er ${fmt(n / 100)}. ${p} % er ${p} · ${fmt(n / 100)} = ${fmt(part)}.`);
  });
  add(7, "omregne", "Brøk, desimaltall og prosent", () => {
    const pairs = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 20]];
    const [a, b] = pick(pairs); const dec = a / b; const pct = round(dec * 100, 1);
    const k = R(0, 2);
    if (k === 0) return Q(`{f:${a}/${b}} = ? %`, pct, numChoices(pct, [a * 10, b * 10, pct / 10, 100 - pct]), `{f:${a}/${b}} = ${a} : ${b} = ${fmt(dec)}. Ganger vi med 100 får vi ${fmt(pct)} %.`, { t: "frac", a, b });
    if (k === 1) return Q(`{f:${a}/${b}} som desimaltall = ?`, dec, numChoices(dec, [a + b / 10, dec * 10, dec / 10, 1 - dec], { step: 0.1 }), `${a} : ${b} = ${fmt(dec)}.`, { t: "frac", a, b });
    return Q(`${fmt(pct)} % som desimaltall = ?`, dec, numChoices(dec, [pct, dec * 10, dec / 10], { step: 0.1 }), `Prosent betyr hundredeler. ${fmt(pct)} % = ${fmt(pct)} : 100 = ${fmt(dec)}.`);
  });
  add(7, "likning", "Enkle likninger", (lv) => {
    const x = R(2, 12); const k = R(0, lv === 1 ? 1 : 3);
    if (k === 0) { const b = R(3, 20); return Q(`x + ${b} = ${x + b}. Hva er x?`, x, numChoices(x, [x + 2 * b, x + b, x - 1]), `Trekk fra ${b} på begge sider: x = ${x + b} − ${b} = ${x}.`); }
    if (k === 1) { const a = R(2, 9); return Q(`${a}x = ${a * x}. Hva er x?`, x, numChoices(x, [a * x - a, a * x * a, x + 1]), `${a}x betyr ${a} · x. Del på ${a} på begge sider: x = ${a * x} : ${a} = ${x}.`); }
    if (k === 2) { const a = R(2, 5), b = R(1, 9); return Q(`${a}x + ${b} = ${a * x + b}. Hva er x?`, x, numChoices(x, [(a * x + b) / a, a * x, x + 1, x - 1]), `Først − ${b}: ${a}x = ${a * x}. Så : ${a}: x = ${x}.`); }
    const d = R(2, 5); return Q(`x : ${d} = ${x}. Hva er x?`, x * d, numChoices(x * d, [x, x + d, x * d + d]), `Gang med ${d} på begge sider: x = ${x} · ${d} = ${x * d}.`);
  });
  add(7, "negative7", "Regne med negative tall", () => {
    const a = R(2, 9), b = R(2, 9); const k = R(0, 2);
    if (k === 0) return Q(`(−${a}) · ${b} = ?`, -a * b, numChoices(-a * b, [a * b, -a - b, -a * b + 1], { allowNeg: true }), `Minus ganger pluss blir minus. ${a} · ${b} = ${a * b}, så svaret er −${a * b}.`);
    if (k === 1) return Q(`−${a * b} : ${b} = ?`, -a, numChoices(-a, [a, -a * b, -a - 1], { allowNeg: true }), `Minus delt på pluss blir minus. ${a * b} : ${b} = ${a}, så svaret er −${a}.`);
    return Q(`−${a} − (−${b}) = ?`, -a + b, numChoices(-a + b, [-a - b, a + b, a - b], { allowNeg: true }), `Å trekke fra et negativt tall er det samme som å legge til: −${a} − (−${b}) = −${a} + ${b} = ${fmt(b - a)}.`, { t: "line", from: -a, to: b - a });
  });
  add(7, "trekant", "Areal av trekant", (lv) => {
    const g = R(2, 12) * (lv === 1 ? 2 : 1), h = R(2, 10) * (lv === 1 ? 1 : 2);
    const A = (g * h) / 2;
    return Q(`En trekant har grunnlinje ${g} cm og høyde ${h} cm. Hva er arealet?`, A, numChoices(A, [g * h, g + h, A + g]), `Areal av trekant = grunnlinje · høyde : 2 = ${g} · ${h} : 2 = ${fmt(A)} cm².`, { t: "tri", g, h });
  });
  add(7, "malestokk", "Målestokk", () => {
    const s = pick([100, 1000, 10000]); const cm = R(2, 9); const real = (cm * s) / 100;
    const unit = real >= 1000 ? "km" : "m"; const val = unit === "km" ? real / 1000 : real;
    return Q(`Målestokk 1 : ${fmt(s)}. ${cm} cm på kartet er hvor mange ${unit} i virkeligheten?`, val, numChoices(val, [val * 10, val / 10, cm, val * 100], { step: 1 }),
      `1 cm på kartet er ${fmt(s)} cm i virkeligheten. ${cm} · ${fmt(s)} = ${fmt(cm * s)} cm = ${fmt(val)} ${unit}.`);
  });
  add(7, "median", "Median og typetall", () => {
    const vals = Array.from({ length: 5 }, () => R(1, 20)); if (Math.random() < 0.5) vals[4] = vals[1];
    const sorted = vals.slice().sort((a, b) => a - b);
    const counts = {}; vals.forEach((v) => (counts[v] = (counts[v] || 0) + 1));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top[1] > 1 && Math.random() < 0.5) {
      const t = Number(top[0]);
      return Q(`Hva er typetallet i ${vals.join(", ")}?`, t, numChoices(t, [sorted[2], Math.max(...vals), sorted[0]]), `Typetallet er tallet som kommer flest ganger. ${t} kommer ${top[1]} ganger.`);
    }
    return Q(`Hva er medianen i ${vals.join(", ")}?`, sorted[2], numChoices(sorted[2], [vals[2], Math.round(vals.reduce((s, v) => s + v, 0) / 5), sorted[3], sorted[1]]),
      `Sorter tallene: ${sorted.join(", ")}. Medianen er tallet i midten: ${sorted[2]}.`);
  });

  // ---------- Elevens fremgang og adaptivt nivå ----------
  const KEY = "squishyjump.fremgang.v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const prog = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch { /* privat modus */ } };
  const stat = (id) => (prog[id] ||= { c: 0, t: 0, lv: 1, streak: 0, miss: 0 });

  function topicsFor(grade) { return T.filter((t) => t.grade === grade); }

  // Velger tema: valgte temaer fra eget trinn, litt repetisjon fra trinnet under, og oftere temaer eleven bommer på.
  function next(grade, chosen) {
    let pool = T.filter((t) => chosen.includes(t.id));
    if (!pool.length) pool = topicsFor(grade).filter((t) => !t.extra);
    const below = topicsFor(grade - 1).filter((t) => !t.extra);
    let topic;
    if (below.length && Math.random() < 0.15) topic = pick(below);
    else {
      const weights = pool.map((t) => { const s = stat(t.id); return 1 + s.miss * 0.6 + (s.t < 3 ? 0.5 : 0); });
      let r = Math.random() * weights.reduce((a, b) => a + b, 0);
      topic = pool[pool.length - 1];
      for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) { topic = pool[i]; break; } }
    }
    const s = stat(topic.id);
    let q, tries = 0;
    do { q = topic.gen(s.lv); } while (tries++ < 20 && (!q.choices.includes(q.a) || new Set(q.choices).size < Math.min(4, q.choices.length)));
    q.topic = topic.id; q.topicName = topic.name; q.level = s.lv;
    return q;
  }

  function record(topicId, correct) {
    const s = stat(topicId);
    s.t++;
    if (correct) { s.c++; s.streak = Math.max(1, s.streak + 1); s.miss = Math.max(0, s.miss - 0.5); if (s.streak >= 3 && s.lv < 3) { s.lv++; s.streak = 0; } }
    else { s.streak = Math.min(-1, s.streak - 1); s.miss++; if (s.streak <= -2 && s.lv > 1) { s.lv--; s.streak = 0; } }
    save();
  }

  // Leser oppgaven høyt på norsk.
  const BROK = { 2: "del", 3: "tredel", 4: "firedel", 5: "femtedel", 6: "sjettedel", 7: "sjudel", 8: "åttendedel", 9: "niendedel", 10: "tidel", 12: "tolvdel", 20: "tjuendedel" };
  // Gjør oppgaveteksten om til naturlig talespråk, så stemmen ikke leser tegn rart.
  function speakText(s) {
    return s
      .replace(/\{f:(\?|\d+)\/(\?|\d+)\}/g, (_, a, b) => (b === "2" && a === "1" ? "en halv" : `${a === "?" ? "hvor mange" : a === "1" ? "en" : a} ${BROK[b] || b + "-del"}${a !== "1" && BROK[b] ? "er" : ""}`))
      .replace(/(\d) (\d{3})/g, "$1$2")                 // 10 000 -> 10000
      .replace(/(\d+) rest (\d+)/g, "$1 med $2 i rest")
      .replace(/Målestokk 1 : ([\d ]+)/g, "Målestokk 1 til $1")
      .replace(/=\s*\?\s*(%|[a-zæøå]+)/gi, (_, u) => ` er hvor mange ${u === "%" ? "prosent" : u}?`)
      .replace(/cm²/g, "kvadratcentimeter").replace(/\bcm\b/g, "centimeter").replace(/\bkr\b/g, "kroner")
      .replace(/\bkm\b/g, "kilometer").replace(/\bm\b/g, "meter").replace(/\bdl\b/g, "desiliter")
      .replace(/\s*\+\s*/g, " pluss ")
      .replace(/(\d)x\b/g, "$1 x").replace(/\bx\b/g, "x")
      .replace(/\s*·\s*/g, " ganger ").replace(/ : /g, " delt på ").replace(/−\s*\(−/g, "minus minus ")
      .replace(/\(−/g, "minus ").replace(/−/g, " minus ")
      .replace(/=\s*\?/g, " er lik hva?").replace(/\?\s*=/g, "hva er lik").replace(/=/g, " er lik ")
      .replace(/%/g, " prosent").replace(/[()]/g, " ")
      .replace(/, \?/g, ", hva")
      .replace(/(^|\s)én(?=[\s.,!?]|$)/g, "$1en").replace(/(^|\s)Én(?=[\s.,!?]|$)/g, "$1En") // aksent-é får stemmen til å snuble
      .replace(/…/g, ".")
      .replace(/\s+/g, " ").trim();
  }

  window.Matte = {
    TOPICS: T, topicsFor, next, record, progress: prog, speakText, fmt,
    reset() { Object.keys(prog).forEach((k) => delete prog[k]); save(); },
  };
})();
