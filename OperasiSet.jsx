import React, { useEffect, useId, useMemo, useRef, useState } from "react";

/* =========================================================================
   SET QUEST — Operasi Set · Tingkatan 4  (Matematik Tingkatan 4, Bab 4)
   Retro / arcade restyle. LOGIC UNCHANGED from the original Operasi Set app:
   4.1 Persilangan (∩), 4.2 Kesatuan (∪), 4.3 Gabungan Operasi.
   Single self-contained React component, default export, no required props.
   useState only (no localStorage). Inline SVG. Tailwind core + a <style> block
   for arcade keyframes / glow utilities.
   ========================================================================= */

/* ----------------------------- neon palette ----------------------------- */
const NEON = { cyan: "#22d3ee", magenta: "#e879f9", lime: "#a3e635", purple: "#818cf8" };
const TINT = { A: NEON.cyan, B: NEON.magenta, C: NEON.lime };

/* ----------------------------- i18n ------------------------------------- */
const T = {
  bm: {
    appTitle: "SET QUEST",
    subtitle: "Operasi Set · Tingkatan 4",
    belajar: "Latihan",
    gabungan: "Kombo",
    cabaran: "Bos Lawan",
    teacher: "Mod Guru",
    sound: "Bunyi",
    music: "Muzik",
    universeSet: "Set Semesta (ξ)",
    setA: "Set A",
    setB: "Set B",
    setC: "Set C",
    editHint: "Pisahkan unsur dengan koma, cth: 1, 2, 3",
    twoC: "2 Bulatan",
    threeC: "3 Bulatan",
    ops: "Pilih operasi",
    showSets: "Tunjuk Set",
    result: "Keputusan",
    inter: "Unsur yang ada dalam KEDUA-DUA set.",
    union: "Semua unsur dalam mana-mana set, tanpa ulangan.",
    compA: "Semua unsur dalam ξ KECUALI yang ada dalam A.",
    compB: "Semua unsur dalam ξ KECUALI yang ada dalam B.",
    interABC: "Unsur yang ada dalam KETIGA-TIGA set.",
    unionABC: "Semua unsur dalam mana-mana set, tanpa ulangan.",
    mixNote: "Petua warna: A sian, B magenta, C limau — kawasan bertindih bercahaya.",
    expression: "Ungkapan Kombo",
    choose: "Pilih ungkapan",
    nextStep: "Langkah seterusnya",
    reset: "Set semula",
    step: "Langkah",
    of: "drpd",
    done: "KOMBO LENGKAP! Inilah kawasan akhir.",
    question: "Soalan",
    yourAnswer: "Jawapan",
    submit: "TEMBAK!",
    correct: "BETUL! +10 XP",
    wrong: "Tersasar!",
    hint: "Petua",
    next: "Seterusnya",
    score: "SKOR",
    boss: "BOS",
    bossHp: "NYAWA BOS",
    bossDefeated: "BOS TUMPAS!",
    stageClear: "TAHAP SELESAI!",
    clickRegion: "Klik kawasan yang betul untuk menyerang!",
    restart: "Main semula",
    finalScore: "Skor akhir",
    teacherPanel: "Panel Guru (mod demo)",
    demoNote: "Skor & kesan dilembutkan untuk paparan kelas.",
    labels: "Label set",
    preshade: "Pra-warna kawasan",
  },
  en: {
    appTitle: "SET QUEST",
    subtitle: "Operasi Set · Form 4",
    belajar: "Training",
    gabungan: "Combo",
    cabaran: "Boss Fight",
    teacher: "Teacher Mode",
    sound: "Sound",
    music: "Music",
    universeSet: "Universal Set (ξ)",
    setA: "Set A",
    setB: "Set B",
    setC: "Set C",
    editHint: "Separate elements with commas, e.g. 1, 2, 3",
    twoC: "2 Circles",
    threeC: "3 Circles",
    ops: "Choose an operation",
    showSets: "Show Sets",
    result: "Result",
    inter: "Elements that are in BOTH sets.",
    union: "All elements in any set, with no repeats.",
    compA: "All elements in ξ EXCEPT those in A.",
    compB: "All elements in ξ EXCEPT those in B.",
    interABC: "Elements that are in ALL THREE sets.",
    unionABC: "All elements in any set, with no repeats.",
    mixNote: "Colour tip: A cyan, B magenta, C lime — overlaps glow brighter.",
    expression: "Combo Expression",
    choose: "Choose an expression",
    nextStep: "Next step",
    reset: "Reset",
    step: "Step",
    of: "of",
    done: "COMBO COMPLETE! This is the final region.",
    question: "Question",
    yourAnswer: "Answer",
    submit: "FIRE!",
    correct: "CORRECT! +10 XP",
    wrong: "Missed!",
    hint: "Hint",
    next: "Next",
    score: "SCORE",
    boss: "BOSS",
    bossHp: "BOSS HP",
    bossDefeated: "BOSS DEFEATED!",
    stageClear: "STAGE CLEAR!",
    clickRegion: "Click the correct region to attack!",
    restart: "Play again",
    finalScore: "Final score",
    teacherPanel: "Teacher panel (demo mode)",
    demoNote: "Score & effects toned down for class projection.",
    labels: "Set labels",
    preshade: "Pre-shade regions",
  },
};

/* --------------------------- geometry ----------------------------------- */
const GEO2 = {
  vb: [0, 0, 420, 300],
  rect: { x: 6, y: 6, w: 408, h: 288 },
  circles: { A: { cx: 165, cy: 155, r: 95 }, B: { cx: 255, cy: 155, r: 95 } },
  labels: { A: [120, 42], B: [300, 42], xi: [24, 30] },
};
const GEO3 = {
  vb: [0, 0, 420, 336],
  rect: { x: 6, y: 6, w: 408, h: 324 },
  circles: {
    A: { cx: 160, cy: 138, r: 92 },
    B: { cx: 260, cy: 138, r: 92 },
    C: { cx: 210, cy: 218, r: 92 },
  },
  labels: { A: [84, 50], B: [336, 50], C: [210, 324], xi: [24, 30] },
};

const REGIONS2 = {
  neither: { inside: [], subtract: ["A", "B"], anchor: [40, 40] },
  onlyA: { inside: ["A"], subtract: ["B"], anchor: [108, 158] },
  onlyB: { inside: ["B"], subtract: ["A"], anchor: [312, 158] },
  AB: { inside: ["A", "B"], subtract: [], anchor: [210, 158] },
};
const REGIONS3 = {
  neither: { inside: [], subtract: ["A", "B", "C"], anchor: [42, 40] },
  onlyA: { inside: ["A"], subtract: ["B", "C"], anchor: [105, 110] },
  onlyB: { inside: ["B"], subtract: ["A", "C"], anchor: [315, 110] },
  onlyC: { inside: ["C"], subtract: ["A", "B"], anchor: [210, 272] },
  AB: { inside: ["A", "B"], subtract: ["C"], anchor: [210, 92] },
  AC: { inside: ["A", "C"], subtract: ["B"], anchor: [132, 190] },
  BC: { inside: ["B", "C"], subtract: ["A"], anchor: [288, 190] },
  ABC: { inside: ["A", "B", "C"], subtract: [], anchor: [210, 165] },
};
const HIT2 = ["neither", "onlyA", "onlyB", "AB"];
const HIT3 = ["neither", "onlyA", "onlyB", "onlyC", "AB", "AC", "BC", "ABC"];

/* --------------------------- set helpers (UNCHANGED) -------------------- */
function parseSet(str) {
  const arr = String(str).split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
  return [...new Set(arr)];
}
function sortEls(a) {
  const allNum = a.length > 0 && a.every((x) => /^-?\d+$/.test(x));
  return allNum ? a.slice().sort((x, y) => Number(x) - Number(y)) : a.slice().sort();
}
function fmtSet(a) {
  return "{" + sortEls(a).join(", ") + "}";
}
function regionKey(e, A, B, C, three) {
  const a = A.includes(e);
  const b = B.includes(e);
  const c = three && C.includes(e);
  if (three) {
    if (a && b && c) return "ABC";
    if (a && b) return "AB";
    if (a && c) return "AC";
    if (b && c) return "BC";
    if (a) return "onlyA";
    if (b) return "onlyB";
    if (c) return "onlyC";
    return "neither";
  }
  if (a && b) return "AB";
  if (a) return "onlyA";
  if (b) return "onlyB";
  return "neither";
}
const REGION_SIG = {
  neither: { a: 0, b: 0, c: 0 },
  onlyA: { a: 1, b: 0, c: 0 },
  onlyB: { a: 0, b: 1, c: 0 },
  onlyC: { a: 0, b: 0, c: 1 },
  AB: { a: 1, b: 1, c: 0 },
  AC: { a: 1, b: 0, c: 1 },
  BC: { a: 0, b: 1, c: 1 },
  ABC: { a: 1, b: 1, c: 1 },
};
function regionsFromPred(pred, three) {
  const keys = three ? Object.keys(REGIONS3) : Object.keys(REGIONS2);
  const out = new Set();
  keys.forEach((k) => pred(REGION_SIG[k]) && out.add(k));
  return out;
}
function elementsFromPred(pred, U, A, B, C, three) {
  return U.filter((e) =>
    pred({ a: A.includes(e), b: B.includes(e), c: three ? C.includes(e) : false })
  );
}
function layout(anchor, n) {
  const per = 2, sp = 28, rows = Math.ceil(n / per), res = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / per), c = i % per, rowCount = Math.min(per, n - r * per);
    res.push([anchor[0] + (c - (rowCount - 1) / 2) * sp, anchor[1] + (r - (rows - 1) / 2) * sp]);
  }
  return res;
}

/* --------------------------- audio + motion ----------------------------- */
let _ac = null;
function beep(kind, on) {
  if (!on) return;
  try {
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    if (_ac.state === "suspended") _ac.resume();
    const play = (freq, type, dur, delay = 0) => {
      const o = _ac.createOscillator(), g = _ac.createGain();
      o.connect(g); g.connect(_ac.destination);
      o.type = type; o.frequency.value = freq;
      const t = _ac.currentTime + delay;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    };
    if (kind === "correct") { play(660, "square", 0.12); play(990, "square", 0.14, 0.1); }
    else if (kind === "wrong") { play(130, "sawtooth", 0.28); }
    else if (kind === "win") { [523, 659, 784, 1047].forEach((f, i) => play(f, "square", 0.16, i * 0.12)); }
    else { play(440, "triangle", 0.06); }
  } catch (e) { /* never block gameplay */ }
}
function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setR(m.matches);
    f();
    m.addEventListener ? m.addEventListener("change", f) : m.addListener(f);
    return () => (m.removeEventListener ? m.removeEventListener("change", f) : m.removeListener(f));
  }, []);
  return r;
}
function useCountUp(value) {
  const [disp, setDisp] = useState(value);
  const ref = useRef(value);
  useEffect(() => {
    const start = ref.current, end = value;
    if (start === end) return;
    let raf; const t0 = performance.now(), dur = 400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      setDisp(Math.round(start + (end - start) * k));
      if (k < 1) raf = requestAnimationFrame(step);
      else ref.current = end;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return disp;
}

/* ========================= VennDiagram engine =========================== */
function VennDiagram({
  three = false,
  sets = { A: [], B: [], C: [], U: [] },
  labels = { A: "A", B: "B", C: "C" },
  highlight = new Set(),
  highlightColor = NEON.purple,
  flash = null,
  showChips = true,
  showTint = true,
  interactive = false,
  onRegionClick = () => {},
  notation = null,
  heavy = true,
}) {
  const uid = useId().replace(/:/g, "");
  const geo = three ? GEO3 : GEO2;
  const regions = three ? REGIONS3 : REGIONS2;
  const circleKeys = three ? ["A", "B", "C"] : ["A", "B"];
  const hitOrder = three ? HIT3 : HIT2;
  const entries = Object.entries(regions);
  const maskCombos = useMemo(
    () => [...new Set(entries.map(([, d]) => d.subtract.join("")).filter(Boolean))],
    [three]
  );
  const { A = [], B = [], C = [], U = [] } = sets;
  const rect = geo.rect;

  const clipWrap = (insideSets, child, k) => {
    let el = child;
    insideSets.forEach((s) => { el = <g key={s + k} clipPath={`url(#${uid}clip${s})`}>{el}</g>; });
    return el;
  };
  const regionShape = (key, color, opacity, onClick, mode) => {
    const def = regions[key];
    const sub = def.subtract.join("");
    const inner = (
      <rect
        x={rect.x} y={rect.y} width={rect.w} height={rect.h}
        fill={color} fillOpacity={opacity}
        mask={sub && mode !== "hit" ? `url(#${uid}mask${sub})` : undefined}
        pointerEvents={mode === "hit" ? "all" : "none"}
        onClick={onClick}
        style={{
          transition: mode === "fill" ? "fill-opacity 0.4s ease" : undefined,
          cursor: mode === "hit" ? "pointer" : undefined,
        }}
      />
    );
    return clipWrap(def.inside, inner, key + mode);
  };

  const chipNodes = [];
  if (showChips) {
    const byRegion = {};
    U.forEach((e) => { const k = regionKey(e, A, B, C, three); (byRegion[k] = byRegion[k] || []).push(e); });
    Object.entries(byRegion).forEach(([k, els]) => {
      const pts = layout(regions[k].anchor, els.length);
      sortEls(els).forEach((e, i) => {
        const [x, y] = pts[i];
        chipNodes.push(
          <g key={k + e}>
            <circle cx={x} cy={y} r={13} fill="#1e2a4a" stroke="#cbd5e1" strokeWidth={1.6} />
            <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight="800" fill="#ffffff">{e}</text>
          </g>
        );
      });
    });
  }

  const hlKey = "hl" + [...highlight].sort().join(",");

  return (
    <div className="w-full">
      <svg viewBox={geo.vb.join(" ")} className="w-full h-auto select-none" style={{ maxHeight: 360 }} role="img">
        <defs>
          {circleKeys.map((k) => (
            <clipPath id={`${uid}clip${k}`} key={k}>
              <circle cx={geo.circles[k].cx} cy={geo.circles[k].cy} r={geo.circles[k].r} />
            </clipPath>
          ))}
          {maskCombos.map((combo) => (
            <mask id={`${uid}mask${combo}`} key={combo} maskUnits="userSpaceOnUse">
              <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill="white" />
              {combo.split("").map((k) => (
                <circle key={k} cx={geo.circles[k].cx} cy={geo.circles[k].cy} r={geo.circles[k].r} fill="black" />
              ))}
            </mask>
          ))}
        </defs>

        {/* arcade screen border (ξ) */}
        <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={12}
          fill="#070b22" stroke={NEON.cyan} strokeWidth={2}
          style={{ filter: `drop-shadow(0 0 5px ${NEON.cyan}aa)` }} />
        <text x={geo.labels.xi[0]} y={geo.labels.xi[1]} fontSize={20} fontStyle="italic"
          fill={NEON.cyan} style={{ filter: `drop-shadow(0 0 4px ${NEON.cyan})` }}>ξ</text>

        {/* base neon tint */}
        {showTint && circleKeys.map((k) => (
          <circle key={"t" + k} cx={geo.circles[k].cx} cy={geo.circles[k].cy} r={geo.circles[k].r}
            fill={TINT[k]} fillOpacity={0.12} />
        ))}

        {/* highlight fills — pulse glow once on change */}
        <g key={hlKey} style={heavy && highlight.size ? { ["--c"]: highlightColor, animation: "sq-pulse .55s ease" } : undefined}>
          {entries.map(([key]) => (
            <g key={"f" + key}>{regionShape(key, highlightColor, highlight.has(key) ? 0.38 : 0, undefined, "fill")}</g>
          ))}
        </g>

        {/* flash feedback */}
        {flash && (
          <g key={"flash" + flash.region + flash.ok} style={heavy ? { ["--c"]: flash.ok ? NEON.lime : NEON.magenta, animation: "sq-pulse .5s ease" } : undefined}>
            {regionShape(flash.region, flash.ok ? NEON.lime : NEON.magenta, 0.55, undefined, "fill")}
          </g>
        )}

        {/* neon light-tube outlines */}
        {circleKeys.map((k) => (
          <circle key={"o" + k} cx={geo.circles[k].cx} cy={geo.circles[k].cy} r={geo.circles[k].r}
            fill="none" stroke={TINT[k]} strokeWidth={2.6}
            style={{ filter: `drop-shadow(0 0 6px ${TINT[k]})` }} />
        ))}

        {/* set labels (outside circles), neon glow */}
        {circleKeys.map((k) => (
          <text key={"l" + k} x={geo.labels[k][0]} y={geo.labels[k][1]} textAnchor="middle"
            fontSize={20} fontWeight="900" fill={TINT[k]}
            style={{ filter: `drop-shadow(0 0 3px ${TINT[k]})`, letterSpacing: "1px" }}>{labels[k]}</text>
        ))}

        {chipNodes}

        {interactive && hitOrder.map((key) => (
          <g key={"h" + key}>{regionShape(key, "#000000", 0, () => onRegionClick(key), "hit")}</g>
        ))}
      </svg>

      {notation != null && (
        <div className="mt-2 rounded-lg border px-4 py-2 font-mono text-sm font-semibold sm:text-base"
          style={{ background: "#04060f", borderColor: NEON.lime + "55", color: "#f1f5f9", boxShadow: `inset 0 0 10px #000000` }}>
          {notation}
        </div>
      )}
    </div>
  );
}

/* ============================ shared UI ================================= */
function Btn({ active, onClick, children, tone = "cyan", className = "" }) {
  const c = NEON[tone];
  const style = active
    ? { background: c + "22", borderColor: c, color: c, boxShadow: `0 0 12px ${c}66, inset 0 0 10px ${c}22`, textShadow: `0 0 8px ${c}` }
    : { background: "rgba(255,255,255,0.04)", borderColor: "#334155", color: "#cbd5e1" };
  return (
    <button onClick={onClick}
      className={`sq-btn px-3 py-2 rounded-lg text-sm font-bold border transition active:translate-y-px ${className}`}
      style={style}>
      {children}
    </button>
  );
}
function Panel({ children, tone = "cyan", className = "" }) {
  const c = NEON[tone];
  return (
    <div className={`rounded-2xl border p-4 ${className}`}
      style={{ background: "rgba(255,255,255,0.05)", borderColor: c + "55", boxShadow: `0 0 18px ${c}22, inset 0 0 20px #00000040` }}>
      {children}
    </div>
  );
}

/* ============================ Mode: Latihan ============================= */
function ModeBelajar({ t, teacher, heavy, sound }) {
  const [three, setThree] = useState(false);
  const [aStr, setAStr] = useState("1, 2, 3, 4");
  const [bStr, setBStr] = useState("3, 4, 5, 6");
  const [cStr, setCStr] = useState("4, 6, 7, 8");
  const [uStr, setUStr] = useState("1, 2, 3, 4, 5, 6, 7, 8, 9");
  const [op, setOp] = useState(null);
  const [labels, setLabels] = useState({ A: "A", B: "B", C: "C" });
  const [preshade, setPreshade] = useState({});

  const A = parseSet(aStr), B = parseSet(bStr), C = parseSet(cStr);
  const U = [...new Set([...parseSet(uStr), ...A, ...B, ...(three ? C : [])])];

  const ops = three
    ? [
        { key: "AnB", label: "A ∩ B", pred: (s) => s.a && s.b, expl: t.inter, note: "A ∩ B" },
        { key: "AuB", label: "A ∪ B", pred: (s) => s.a || s.b, expl: t.union, note: "A ∪ B" },
        { key: "AnBnC", label: "A ∩ B ∩ C", pred: (s) => s.a && s.b && s.c, expl: t.interABC, note: "A ∩ B ∩ C" },
        { key: "AuBuC", label: "A ∪ B ∪ C", pred: (s) => s.a || s.b || s.c, expl: t.unionABC, note: "A ∪ B ∪ C" },
        { key: "Ac", label: "A′", pred: (s) => !s.a, expl: t.compA, note: "A′" },
      ]
    : [
        { key: "AnB", label: "A ∩ B", pred: (s) => s.a && s.b, expl: t.inter, note: "A ∩ B" },
        { key: "AuB", label: "A ∪ B", pred: (s) => s.a || s.b, expl: t.union, note: "A ∪ B" },
        { key: "Ac", label: "A′", pred: (s) => !s.a, expl: t.compA, note: "A′" },
        { key: "Bc", label: "B′", pred: (s) => !s.b, expl: t.compB, note: "B′" },
      ];

  const active = ops.find((o) => o.key === op) || null;
  let highlight = new Set(), notation;
  if (active) {
    highlight = regionsFromPred(active.pred, three);
    notation = `${active.note} = ${fmtSet(elementsFromPred(active.pred, U, A, B, C, three))}`;
  } else if (teacher && Object.values(preshade).some(Boolean)) {
    highlight = new Set(Object.keys(preshade).filter((k) => preshade[k]));
    notation = `ξ = ${fmtSet(U)}`;
  } else {
    notation = `A = ${fmtSet(A)}    B = ${fmtSet(B)}${three ? `    C = ${fmtSet(C)}` : ""}`;
  }
  const regionKeys = three ? Object.keys(REGIONS3) : Object.keys(REGIONS2);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <div className="mb-3 flex gap-2">
          <Btn tone="cyan" active={!three} onClick={() => { setThree(false); setOp(null); setPreshade({}); beep("tick", sound); }}>{t.twoC}</Btn>
          <Btn tone="cyan" active={three} onClick={() => { setThree(true); setOp(null); setPreshade({}); beep("tick", sound); }}>{t.threeC}</Btn>
        </div>
        <VennDiagram three={three} sets={{ A, B, C, U }} labels={labels} highlight={highlight} notation={notation} heavy={heavy} />
        <p className="mt-2 text-xs text-slate-300">{t.mixNote}</p>
      </div>

      <div className="space-y-4">
        <Panel tone="purple" className="space-y-2">
          <Field label={`${t.setA}${labels.A !== "A" ? ` (${labels.A})` : ""}`} value={aStr} onChange={setAStr} />
          <Field label={`${t.setB}${labels.B !== "B" ? ` (${labels.B})` : ""}`} value={bStr} onChange={setBStr} />
          {three && <Field label={t.setC} value={cStr} onChange={setCStr} />}
          <Field label={t.universeSet} value={uStr} onChange={setUStr} />
          <p className="text-xs text-slate-400">{t.editHint}</p>
        </Panel>

        <div>
          <div className="mb-2 text-sm font-bold tracking-wide text-slate-300">{t.ops}</div>
          <div className="flex flex-wrap gap-2">
            <Btn tone="lime" active={!op} onClick={() => { setOp(null); beep("tick", sound); }}>{t.showSets}</Btn>
            {ops.map((o) => (
              <Btn key={o.key} tone="magenta" active={op === o.key} onClick={() => { setOp(o.key); beep("tick", sound); }}>{o.label}</Btn>
            ))}
          </div>
        </div>

        {active && (
          <Panel tone="magenta">
            <div className="font-mono text-lg font-semibold" style={{ color: "#f1f5f9" }}>{notation}</div>
            <p className="mt-1 text-sm text-slate-200">{active.expl}</p>
          </Panel>
        )}

        {teacher && (
          <Panel tone="lime">
            <div className="mb-2 text-sm font-bold" style={{ color: NEON.lime }}>{t.teacherPanel}</div>
            <div className="mb-3">
              <div className="mb-1 text-xs font-semibold text-slate-300">{t.labels}</div>
              <div className="flex gap-2">
                {["A", "B", ...(three ? ["C"] : [])].map((k) => (
                  <input key={k} value={labels[k]} onChange={(e) => setLabels((p) => ({ ...p, [k]: e.target.value || k }))}
                    className="w-20 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-sm text-slate-100" />
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-slate-300">{t.preshade}</div>
              <div className="flex flex-wrap gap-2">
                {regionKeys.map((k) => (
                  <label key={k} className="flex items-center gap-1 text-xs text-slate-300">
                    <input type="checkbox" checked={!!preshade[k]} onChange={(e) => { setOp(null); setPreshade((p) => ({ ...p, [k]: e.target.checked })); }} />
                    {k}
                  </label>
                ))}
              </div>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none" />
    </label>
  );
}

/* ============================ Mode: Kombo =============================== */
const EX_SETS = {
  A: ["1", "2", "3", "4"], B: ["3", "4", "5", "6"], C: ["4", "6", "7", "8"],
  U: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
};
const EXPRESSIONS = [
  { label: "A ∩ B", stages: [{ note: "A ∩ B", pred: (s) => s.a && s.b }] },
  { label: "(A ∩ B) ∪ C", stages: [
    { note: "A ∩ B", pred: (s) => s.a && s.b },
    { note: "(A ∩ B) ∪ C", pred: (s) => (s.a && s.b) || s.c }] },
  { label: "A ∩ (B ∪ C)", stages: [
    { note: "B ∪ C", pred: (s) => s.b || s.c },
    { note: "A ∩ (B ∪ C)", pred: (s) => s.a && (s.b || s.c) }] },
  { label: "(A ∪ B) ∩ C", stages: [
    { note: "A ∪ B", pred: (s) => s.a || s.b },
    { note: "(A ∪ B) ∩ C", pred: (s) => (s.a || s.b) && s.c }] },
  { label: "(A ∩ B) ∪ (A ∩ C)", stages: [
    { note: "A ∩ B", pred: (s) => s.a && s.b },
    { note: "A ∩ C", pred: (s) => s.a && s.c },
    { note: "(A ∩ B) ∪ (A ∩ C)", pred: (s) => (s.a && s.b) || (s.a && s.c) }] },
  { label: "(A ∪ B ∪ C)′", stages: [
    { note: "A ∪ B ∪ C", pred: (s) => s.a || s.b || s.c },
    { note: "(A ∪ B ∪ C)′", pred: (s) => !(s.a || s.b || s.c) }] },
];

function ModeGabungan({ t, heavy, sound }) {
  const [exIdx, setExIdx] = useState(0);
  const [stage, setStage] = useState(0);
  const ex = EXPRESSIONS[exIdx];
  const cur = ex.stages[stage];
  const { A, B, C, U } = EX_SETS;
  const highlight = regionsFromPred(cur.pred, true);
  const res = elementsFromPred(cur.pred, U, A, B, C, true);
  const last = stage === ex.stages.length - 1;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <VennDiagram three sets={{ A, B, C, U }} highlight={highlight} highlightColor={NEON.purple}
          notation={`${cur.note} = ${fmtSet(res)}`} heavy={heavy} />
      </div>
      <div className="space-y-4">
        <div>
          <div className="mb-2 text-sm font-bold tracking-wide text-slate-300">{t.choose}</div>
          <div className="flex flex-wrap gap-2">
            {EXPRESSIONS.map((e, i) => (
              <Btn key={i} tone="purple" active={exIdx === i} onClick={() => { setExIdx(i); setStage(0); beep("tick", sound); }}>{e.label}</Btn>
            ))}
          </div>
        </div>

        <Panel tone="cyan">
          <div className="text-xs font-bold uppercase tracking-widest" style={{ color: NEON.cyan }}>{t.expression}</div>
          <div className="font-mono text-2xl font-extrabold" style={{ color: "#f1f5f9" }}>{ex.label}</div>
          <div className="mt-3 text-sm text-slate-200">{t.step} {stage + 1} {t.of} {ex.stages.length}</div>
          <div className="mt-1 font-mono text-lg font-semibold" style={{ color: "#f1f5f9" }}>{cur.note} = {fmtSet(res)}</div>
          {last && <p className="mt-2 text-sm font-bold" style={{ color: NEON.lime }}>{t.done}</p>}
        </Panel>

        <div className="flex gap-2">
          <Btn tone="lime" active onClick={() => { if (!last) { setStage((s) => s + 1); beep("tick", sound); } }}
            className={last ? "opacity-40 pointer-events-none" : ""}>{t.nextStep} →</Btn>
          <Btn tone="cyan" active={false} onClick={() => setStage(0)}>{t.reset}</Btn>
        </div>

        <p className="font-mono text-sm text-slate-200">A = {fmtSet(A)} · B = {fmtSet(B)} · C = {fmtSet(C)}</p>
      </div>
    </div>
  );
}

/* ========================= Mode: Bos Lawan ============================== */
const QUIZ = [
  { type: "click", three: false, sets: { A: ["1", "2", "3", "4"], B: ["3", "4", "5", "6"], U: ["1", "2", "3", "4", "5", "6", "7", "8"] }, target: "AB",
    q: { bm: "Klik kawasan yang mewakili A ∩ B (persilangan).", en: "Click the region representing A ∩ B (intersection)." },
    hint: { bm: "Kawasan bertindih di tengah-tengah.", en: "The overlapping middle region." } },
  { type: "num", answer: 12,
    q: { bm: "Dalam satu kelas, 18 pelajar suka Matematik, 14 suka Sains, dan 6 suka kedua-duanya. Berapa pelajar suka Matematik SAHAJA?", en: "In a class, 18 like Math, 14 like Science, and 6 like both. How many like Math ONLY?" },
    hint: { bm: "Matematik sahaja = 18 − 6.", en: "Math only = 18 − 6." } },
  { type: "num", answer: 26,
    q: { bm: "Dengan data sama (18 Matematik, 14 Sains, 6 kedua-dua), berapa pelajar suka sekurang-kurangnya satu subjek? Iaitu n(A ∪ B).", en: "Same data (18 Math, 14 Science, 6 both): how many like at least one subject? i.e. n(A ∪ B)." },
    hint: { bm: "n(A ∪ B) = 18 + 14 − 6.", en: "n(A ∪ B) = 18 + 14 − 6." } },
  { type: "click", three: false, sets: { A: ["2", "4", "6"], B: ["4", "6", "8", "10"], U: ["2", "4", "6", "8", "10", "12"] }, target: "onlyA",
    q: { bm: "Klik kawasan A SAHAJA (unsur dalam A tetapi bukan B).", en: "Click the A ONLY region (in A but not B)." },
    hint: { bm: "Bahagian bulatan A yang tidak bertindih.", en: "The part of circle A that does not overlap." } },
  { type: "num", answer: 2,
    q: { bm: "Diberi A = {2, 4, 6, 8} dan B = {1, 2, 3, 4}. Berapakah nilai n(A ∩ B)?", en: "Given A = {2, 4, 6, 8} and B = {1, 2, 3, 4}. What is n(A ∩ B)?" },
    hint: { bm: "Unsur sepunya: 2 dan 4.", en: "Common elements: 2 and 4." } },
  { type: "click", three: true, sets: { A: ["1", "2", "5", "7"], B: ["2", "3", "5", "8"], C: ["2", "5", "6", "7", "8"], U: ["1", "2", "3", "4", "5", "6", "7", "8", "9"] }, target: "ABC",
    q: { bm: "Klik kawasan A ∩ B ∩ C (dalam ketiga-tiga set).", en: "Click the A ∩ B ∩ C region (in all three sets)." },
    hint: { bm: "Pusat di mana ketiga-tiga bulatan bertindih.", en: "The very centre where all three overlap." } },
  { type: "num", answer: 8,
    q: { bm: "30 pelajar disoal: 12 main bola sepak, 15 main bola keranjang, 5 main kedua-dua. Berapa pelajar TIDAK main mana-mana?", en: "30 students surveyed: 12 play football, 15 play basketball, 5 play both. How many play NEITHER?" },
    hint: { bm: "30 − (12 + 15 − 5).", en: "30 − (12 + 15 − 5)." } },
  { type: "num", answer: 27,
    q: { bm: "Diberi n(A) = 20, n(B) = 15 dan n(A ∩ B) = 8. Cari n(A ∪ B).", en: "Given n(A) = 20, n(B) = 15 and n(A ∩ B) = 8. Find n(A ∪ B)." },
    hint: { bm: "n(A ∪ B) = n(A) + n(B) − n(A ∩ B).", en: "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)." } },
];

function ModeCabaran({ t, lang, teacher, heavy, sound }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [xpKey, setXpKey] = useState(0);

  const q = QUIZ[idx];
  const total = QUIZ.length;
  const dispScore = useCountUp(score);

  const judge = (ok, region) => {
    if (locked) return;
    setFeedback({ ok, region });
    setLocked(true);
    if (ok) {
      setScore((s) => s + 1);
      beep("correct", sound);
      if (heavy) { setPopKey((k) => k + 1); setXpKey((k) => k + 1); }
    } else {
      beep("wrong", sound);
      if (heavy) setShakeKey((k) => k + 1);
    }
  };
  const submitNum = () => { if (input.trim() !== "") judge(Number(input.trim()) === q.answer, null); };
  const onRegionClick = (key) => { if (q.type === "click" && !locked) judge(key === q.target, key); };
  const next = () => {
    if (idx + 1 >= total) { setFinished(true); beep("win", sound); return; }
    setIdx((i) => i + 1); setInput(""); setFeedback(null); setLocked(false);
  };
  const restart = () => { setIdx(0); setInput(""); setFeedback(null); setLocked(false); setScore(0); setFinished(false); };

  if (finished) {
    return (
      <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border p-8 text-center"
        style={{ borderColor: NEON.lime + "88", background: "rgba(163,230,53,0.06)", boxShadow: `0 0 30px ${NEON.lime}44` }}>
        {heavy && <Particles />}
        <div className="text-5xl">👾💥</div>
        <div className="mt-2 text-3xl font-black tracking-wide" style={{ color: NEON.lime, textShadow: `0 0 8px ${NEON.lime}aa` }}>{t.bossDefeated}</div>
        <div className="mt-1 text-sm font-bold tracking-widest" style={{ color: NEON.cyan }}>{t.stageClear}</div>
        {!teacher && <div className="mt-4 text-4xl font-extrabold" style={{ color: "#f1f5f9" }}>{t.finalScore}: {score}/{total}</div>}
        <button onClick={restart} className="sq-btn mt-6 rounded-lg border px-6 py-2 font-bold"
          style={{ borderColor: NEON.lime, color: NEON.lime, background: NEON.lime + "22", boxShadow: `0 0 12px ${NEON.lime}66` }}>{t.restart}</button>
      </div>
    );
  }

  const bossRemaining = total - score;
  const bossPct = (bossRemaining / total) * 100;

  return (
    <div className="space-y-4">
      {/* boss bar + score */}
      {!teacher ? (
        <Panel tone="magenta" className="!p-3">
          <div className="mb-1 flex items-center justify-between text-sm font-bold">
            <span style={{ color: NEON.magenta }}>👾 {t.boss} · {t.bossHp}</span>
            <span style={{ color: NEON.cyan, textShadow: `0 0 5px ${NEON.cyan}99` }}>{t.score}: {dispScore}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${bossPct}%`, background: `linear-gradient(90deg, ${NEON.magenta}, #f43f5e)`, boxShadow: `0 0 10px ${NEON.magenta}` }} />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-slate-400">{t.question} {idx + 1}/{total}</span>
            <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${(idx / total) * 100}%`, background: `linear-gradient(90deg, ${NEON.cyan}, ${NEON.magenta})`, boxShadow: `0 0 8px ${NEON.cyan}` }} />
            </div>
          </div>
        </Panel>
      ) : (
        <p className="text-sm italic" style={{ color: NEON.lime }}>{t.demoNote} · {t.question} {idx + 1}/{total}</p>
      )}

      <div key={shakeKey} className={heavy && feedback && !feedback.ok ? "sq-shake" : ""}>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="relative">
            {q.type === "click" ? (
              <VennDiagram three={!!q.three} sets={q.sets} highlight={new Set()} interactive={!locked}
                flash={feedback ? { region: feedback.region, ok: feedback.ok } : null}
                onRegionClick={onRegionClick} notation={t.clickRegion} heavy={heavy} />
            ) : (
              <div className="flex h-full min-h-[180px] items-center justify-center rounded-2xl border text-2xl font-black"
                style={{ borderColor: NEON.cyan + "55", background: "#070b22", color: NEON.cyan, textShadow: `0 0 6px ${NEON.cyan}99` }}>
                n( ? )
              </div>
            )}
            {/* +XP float */}
            {heavy && feedback && feedback.ok && (
              <div key={xpKey} className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 text-2xl font-black"
                style={{ color: NEON.lime, textShadow: `0 0 10px ${NEON.lime}`, animation: "sq-float .9s ease forwards" }}>+10 XP</div>
            )}
          </div>

          <div className="space-y-4">
            <Panel tone="cyan" key={popKey} className={heavy && feedback && feedback.ok ? "sq-pop" : ""}>
              <div className="text-slate-100">{q.q[lang]}</div>
            </Panel>

            {q.type === "num" && !locked && (
              <div className="flex gap-2">
                <input type="number" value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitNum()} placeholder={t.yourAnswer}
                  className="w-32 rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-lg text-slate-100 focus:border-cyan-400 focus:outline-none" />
                <Btn tone="magenta" active onClick={submitNum}>{t.submit}</Btn>
              </div>
            )}

            {feedback && (
              <Panel tone={feedback.ok ? "lime" : "magenta"}>
                <div className="font-black tracking-wide" style={{ color: feedback.ok ? NEON.lime : NEON.magenta, textShadow: `0 0 5px ${feedback.ok ? NEON.lime : NEON.magenta}99` }}>
                  {feedback.ok ? t.correct : t.wrong}
                </div>
                {!feedback.ok && (
                  <div className="mt-1 text-sm text-slate-300">{t.hint}: {q.hint[lang]}{q.type === "num" && !teacher && <span> ({q.answer})</span>}</div>
                )}
              </Panel>
            )}

            {locked && <Btn tone="lime" active onClick={next}>{idx + 1 >= total ? t.bossDefeated + " →" : t.next + " →"}</Btn>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Particles() {
  const bits = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2;
    const dist = 90 + (i % 3) * 30;
    const col = [NEON.cyan, NEON.magenta, NEON.lime, NEON.purple][i % 4];
    return { dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist, col, d: (i % 5) * 0.04 };
  });
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {bits.map((b, i) => (
        <span key={i} className="absolute h-2 w-2 rounded-full"
          style={{ background: b.col, boxShadow: `0 0 8px ${b.col}`, ["--dx"]: `${b.dx}px`, ["--dy"]: `${b.dy}px`, animation: `sq-burst .8s ease-out ${b.d}s forwards` }} />
      ))}
    </div>
  );
}

/* ============================== App ===================================== */
const STYLE = `
@keyframes sq-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
@keyframes sq-pop{0%{transform:scale(1)}40%{transform:scale(1.06)}100%{transform:scale(1)}}
@keyframes sq-float{0%{opacity:0;transform:translate(-50%,0)}15%{opacity:1}100%{opacity:0;transform:translate(-50%,-54px)}}
@keyframes sq-pulse{0%{filter:drop-shadow(0 0 2px var(--c))}50%{filter:drop-shadow(0 0 16px var(--c))}100%{filter:drop-shadow(0 0 4px var(--c))}}
@keyframes sq-burst{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}
.sq-shake{animation:sq-shake .4s ease}
.sq-pop{animation:sq-pop .3s ease}
.sq-btn:hover{filter:brightness(1.25)}
@media (prefers-reduced-motion: reduce){
  .sq-shake,.sq-pop{animation:none !important}
}
`;

const MUSIC_SRC = "./See_You_At_The_Respawn.mp3";

export default function App() {
  const [lang, setLang] = useState("bm");
  const [tab, setTab] = useState("belajar");
  const [teacher, setTeacher] = useState(false);
  const [sound, setSound] = useState(false);
  const [music, setMusic] = useState(false);
  const audioRef = useRef(null);
  const reduced = useReducedMotion();
  const t = T[lang];
  const heavy = !reduced && !teacher;

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    const next = !music;
    setMusic(next);
    try {
      if (next) { a.volume = 0.45; a.play().catch(() => setMusic(false)); }
      else a.pause();
    } catch (e) { /* never block gameplay */ }
  };

  const tabs = [
    { key: "belajar", label: `4.1·4.2 ${t.belajar}`, tone: "cyan" },
    { key: "gabungan", label: `4.3 ${t.gabungan}`, tone: "purple" },
    { key: "cabaran", label: t.cabaran, tone: "magenta" },
  ];

  return (
    <div className="min-h-screen p-4 text-slate-100"
      style={{
        background:
          `radial-gradient(circle at 20% 0%, #1b1146 0%, transparent 45%),` +
          `radial-gradient(circle at 90% 10%, #0e2a4a 0%, transparent 40%),` +
          `linear-gradient(160deg, #0a0e27 0%, #141a3a 100%)`,
      }}>
      <style>{STYLE}</style>
      <audio ref={audioRef} src={MUSIC_SRC} loop preload="auto" />
      {/* quiet grid overlay (muted line colour, low opacity) */}
      <div className="pointer-events-none fixed inset-0 opacity-10"
        style={{ backgroundImage: `linear-gradient(#3b4a6b 1px, transparent 1px), linear-gradient(90deg, #3b4a6b 1px, transparent 1px)`, backgroundSize: "44px 44px" }} />
      {/* vignette so text always sits on a darker base */}
      <div className="pointer-events-none fixed inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 35%, transparent 50%, rgba(3,5,14,0.6) 100%)" }} />

      <div className="relative mx-auto max-w-4xl">
        {/* header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
          style={{ background: "rgba(4,6,15,0.55)", boxShadow: "inset 0 0 40px rgba(0,0,0,0.5)" }}>
          <div>
            <h1 className="text-3xl font-black tracking-widest sm:text-4xl" style={{ fontFamily: '"Trebuchet MS", system-ui, sans-serif' }}>
              <span style={{ color: NEON.cyan, textShadow: `0 0 12px ${NEON.cyan}` }}>SET</span>{" "}
              <span style={{ color: NEON.magenta, textShadow: `0 0 12px ${NEON.magenta}` }}>QUEST</span>
            </h1>
            <p className="text-xs font-semibold tracking-widest text-slate-200 sm:text-sm">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleMusic}
              className="sq-btn rounded-lg border px-3 py-1.5 text-sm font-bold"
              style={music ? { borderColor: NEON.magenta, color: NEON.magenta, boxShadow: `0 0 10px ${NEON.magenta}55` } : { borderColor: "#475569", color: "#94a3b8" }}>
              {music ? "🎵" : "🎶"} {t.music}
            </button>
            <button onClick={() => { const v = !sound; setSound(v); if (v) beep("tick", true); }}
              className="sq-btn rounded-lg border px-3 py-1.5 text-sm font-bold"
              style={sound ? { borderColor: NEON.lime, color: NEON.lime, boxShadow: `0 0 10px ${NEON.lime}55` } : { borderColor: "#475569", color: "#94a3b8" }}>
              {sound ? "🔊" : "🔇"} {t.sound}
            </button>
            <label className="sq-btn flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-bold"
              style={teacher ? { borderColor: NEON.purple, color: NEON.purple, boxShadow: `0 0 10px ${NEON.purple}55` } : { borderColor: "#475569", color: "#94a3b8" }}>
              <input type="checkbox" checked={teacher} onChange={(e) => setTeacher(e.target.checked)} />
              {t.teacher}
            </label>
            <button onClick={() => setLang((l) => (l === "bm" ? "en" : "bm"))}
              className="sq-btn rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-bold text-slate-200">
              {lang === "bm" ? "BM | en" : "bm | EN"}
            </button>
          </div>
        </div>

        {/* tabs */}
        <div className="mb-5 flex flex-wrap gap-2 rounded-2xl px-3 py-2"
          style={{ background: "rgba(4,6,15,0.45)" }}>
          {tabs.map((x) => (
            <button key={x.key} onClick={() => setTab(x.key)}
              className="sq-btn rounded-lg border px-4 py-2 text-sm font-bold tracking-wide transition"
              style={tab === x.key
                ? { borderColor: NEON[x.tone], color: NEON[x.tone], background: NEON[x.tone] + "1f", boxShadow: `0 0 10px ${NEON[x.tone]}55`, textShadow: `0 0 6px ${NEON[x.tone]}` }
                : { borderColor: "#475569", color: "rgba(241,245,249,0.78)", background: "rgba(255,255,255,0.04)" }}>
              {x.label}
            </button>
          ))}
        </div>

        {/* body */}
        <Panel tone={tabs.find((x) => x.key === tab).tone} className="sm:p-6">
          {tab === "belajar" && <ModeBelajar t={t} teacher={teacher} heavy={heavy} sound={sound} />}
          {tab === "gabungan" && <ModeGabungan t={t} heavy={heavy} sound={sound} />}
          {tab === "cabaran" && <ModeCabaran t={t} lang={lang} teacher={teacher} heavy={heavy} sound={sound} />}
        </Panel>

        <p className="mt-4 text-center text-xs tracking-wide text-slate-400">
          ∩ Persilangan · ∪ Kesatuan · ξ Set Semesta · A′ Pelengkap · ∅ Set Kosong
        </p>
      </div>
    </div>
  );
}
