import { SHAPES } from "../../app/shapes.config.js";

const PI = 3.14;
const OPTION_IDS = ["A", "B", "C", "D"];

let seqCounter = 0;

function nextId(prefix) {
  seqCounter += 1;
  return `${prefix}-${Date.now()}-${seqCounter}`;
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

export function formatNum(value) {
  const rounded = round2(value);
  if (Object.is(rounded, -0)) return "0";
  const fixed = rounded.toFixed(2).replace(/\.?0+$/, "");
  return fixed.replace(".", ",");
}

function formatWithUnit(value, unit) {
  return `${formatNum(value)}\u00A0${unit}`;
}

function buildChoiceOptions(correctLabel, distractorLabels) {
  const seen = new Set([correctLabel]);
  const pool = [{ label: correctLabel, isCorrect: true }];

  for (const label of distractorLabels) {
    if (pool.length >= 4) break;
    if (!label || seen.has(label)) continue;
    seen.add(label);
    pool.push({ label, isCorrect: false });
  }

  const ordered = shuffle(pool).map((item, idx) => ({
    id: OPTION_IDS[idx],
    label: item.label,
    isCorrect: item.isCorrect,
  }));

  const correctOpt = ordered.find((opt) => opt.isCorrect);
  return { options: ordered, correctId: correctOpt.id };
}

function buildNumericOptions(correctVal, unit, rawDistractors) {
  const correctLabel = formatWithUnit(correctVal, unit);
  const seen = new Set([correctLabel]);
  const distractors = [];

  const tryAdd = (candidate) => {
    if (distractors.length >= 3) return;
    if (!Number.isFinite(candidate) || candidate <= 0) return;
    const label = formatWithUnit(candidate, unit);
    if (seen.has(label)) return;
    seen.add(label);
    distractors.push(label);
  };

  for (const d of rawDistractors) {
    tryAdd(d);
  }

  const fallbacks = [
    correctVal * 1.25,
    correctVal * 0.75,
    correctVal * 1.5,
    correctVal * 0.5,
    correctVal + 12,
    correctVal + 24,
    correctVal + 36,
    correctVal * 1.2,
  ];

  for (const f of fallbacks) {
    tryAdd(f);
  }

  return buildChoiceOptions(correctLabel, distractors);
}

const NET_DESCRIPTIONS = {
  cube: "Jaring-jaring ini memiliki 6 sisi persegi yang sama besar, sehingga ketika dilipat membentuk Kubus.",
  cuboid:
    "Jaring-jaring ini tersusun dari 3 pasang persegi panjang yang kongruen, ciri khas Balok.",
  "triangular-prism":
    "Terdapat 2 segitiga kongruen sebagai alas dan tutup serta 3 persegi panjang sebagai sisi tegak, membentuk Prisma Segitiga.",
  pyramid:
    "Jaring-jaring ini terdiri dari 1 alas persegi dan 4 segitiga sisi tegak yang bertemu di satu puncak, membentuk Limas Persegi.",
  "triangular-pyramid":
    "Jaring-jaring ini terdiri dari 1 alas segitiga sama sisi dan 3 segitiga sisi tegak, membentuk Limas Segitiga.",
  cylinder:
    "Terdapat 2 lingkaran sejajar (alas dan tutup) yang terhubung dengan 1 selimut persegi panjang, membentuk Tabung.",
  cone: "Jaring-jaring ini memiliki 1 lingkaran alas dan 1 juring lingkaran (kipas) sebagai selimut, membentuk Kerucut.",
  sphere:
    "Irisan belahan ini memperlihatkan dua belahan simetris dengan penampang lingkaran besar dan titik pusat di tengah, membentuk Bola.",
};

function createNetQuestion(shape) {
  const sameCategory = shuffle(
    SHAPES.filter((s) => s.key !== shape.key && s.category === shape.category)
  );
  const otherCategory = shuffle(
    SHAPES.filter((s) => s.key !== shape.key && s.category !== shape.category)
  );
  const distractorNames = [...sameCategory, ...otherCategory]
    .slice(0, 3)
    .map((s) => s.title);

  const { options, correctId } = buildChoiceOptions(
    shape.title,
    distractorNames
  );

  const isSphere = shape.key === "sphere";

  return {
    id: nextId("net"),
    type: "net-id",
    typeLabel: isSphere ? "Tebak Bangun 3D" : "Tebak Jaring-Jaring",
    shapeKey: shape.key,
    shapeTitle: shape.title,
    visualKind: "3d",
    initialProgress: 1,
    answeredProgress: 0,
    materialMode: "solid",
    dimensions: null,
    dimSummary: [],
    note: isSphere
      ? "Putar objek 3D untuk mengamati bidang penampang dan lengkungan luarnya."
      : "Putar objek 3D untuk mengamati susunan bidang penyusunnya.",
    prompt: isSphere
      ? "Bangun ruang apakah yang terbentuk saat kedua belahan irisan 3D ini ditutup rapat?"
      : "Bangun ruang apakah yang terbentuk ketika jaring-jaring 3D ini dilipat kembali?",
    options,
    correctId,
    explanation: {
      summary: NET_DESCRIPTIONS[shape.key] ?? `${shape.title} adalah bangun yang tepat.`,
      steps: [],
    },
  };
}

function createCalculationQuestion(shape) {
  let dimensions = {};
  let dimSummary = [];
  let note = null;
  let prompt = "";
  let correctVal = 0;
  let unit = "cm³";
  let distractors = [];
  let summary = "";
  let steps = [];

  if (shape.key === "cube") {
    const s = pickRandom([4, 5, 6, 7, 8, 9, 10, 12]);
    dimensions = { s };
    dimSummary = [`s = ${s}\u00A0cm`];
    const variant = pickRandom(["volume", "surfaceArea"]);
    const vol = s ** 3;
    const lp = 6 * s ** 2;

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Kubus dengan panjang rusuk ${s}\u00A0cm.`;
      distractors = [lp, 4 * s ** 2, s * s * (s + 1), 12 * s];
      summary = "Volume kubus diperoleh dari pangkat tiga panjang rusuknya.";
      steps = [
        "V = s³",
        `V = ${s}³ = ${s} × ${s} × ${s} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Kubus dengan panjang rusuk ${s}\u00A0cm.`;
      distractors = [4 * s ** 2, 5 * s ** 2, s ** 3, 2 * 6 * s];
      summary = "Kubus memiliki 6 sisi persegi yang sama luas.";
      steps = [
        "Lp = 6 × s²",
        `Lp = 6 × ${s}² = 6 × ${s * s} = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else if (shape.key === "cuboid") {
    const p = pickRandom([8, 10, 12, 14, 15, 16]);
    const l = pickRandom([5, 6, 8, 10].filter((val) => val < p));
    const t = pickRandom([4, 5, 6, 8, 10]);
    dimensions = { p, l, t };
    dimSummary = [`p = ${p}\u00A0cm`, `l = ${l}\u00A0cm`, `t = ${t}\u00A0cm`];
    const variant = pickRandom(["volume", "surfaceArea"]);
    const vol = p * l * t;
    const halfSum = p * l + p * t + l * t;
    const lp = 2 * halfSum;

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Balok dengan ukuran p = ${p}\u00A0cm, l = ${l}\u00A0cm, dan t = ${t}\u00A0cm.`;
      distractors = [lp, p * l + t, 2 * (p * l * t) * 0.5 + p * l, (p * l * t) / 3];
      summary = "Volume balok adalah hasil kali panjang, lebar, dan tinggi.";
      steps = [
        "V = p × l × t",
        `V = ${p} × ${l} × ${t} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Balok dengan p = ${p}\u00A0cm, l = ${l}\u00A0cm, dan t = ${t}\u00A0cm.`;
      distractors = [halfSum, 2 * (p * l + p * t), 2 * (p * l + l * t), vol];
      summary = "Luas permukaan balok menjumlahkan 3 pasang sisi yang berhadapan.";
      steps = [
        "Lp = 2(pl + pt + lt)",
        `Lp = 2(${p * l} + ${p * t} + ${l * t}) = 2 × ${halfSum} = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else if (shape.key === "triangular-prism") {
    const [a, ta] = pickRandom([
      [12, 8],
      [16, 6],
      [10, 12],
      [18, 12],
      [16, 15],
    ]);
    const t = pickRandom([8, 10, 12, 14, 16, 20]);
    const k = Math.hypot(a / 2, ta);
    const la = 0.5 * a * ta;
    const vol = la * t;
    const ls = (a + 2 * k) * t;
    const lp = 2 * la + ls;
    dimensions = { a, ta, t };
    dimSummary = [`a = ${a}\u00A0cm`, `tₐ = ${ta}\u00A0cm`, `t = ${t}\u00A0cm`];
    const variant = pickRandom(["volume", "lateralArea", "surfaceArea"]);

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Prisma Segitiga sama kaki dengan alas a = ${a}\u00A0cm, tinggi alas tₐ = ${ta}\u00A0cm, dan tinggi prisma t = ${t}\u00A0cm.`;
      distractors = [a * ta * t, vol / 3, ls, lp];
      summary = "Volume prisma adalah luas alas segitiga dikali tinggi prisma.";
      steps = [
        `Lₐ = (1/2) × ${a} × ${ta} = ${formatWithUnit(la, "cm²")}`,
        `V = Lₐ × t = ${formatNum(la)} × ${t} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else if (variant === "lateralArea") {
      correctVal = ls;
      unit = "cm²";
      prompt = `Hitung luas selimut Prisma Segitiga sama kaki (a = ${a}\u00A0cm, tₐ = ${ta}\u00A0cm, t = ${t}\u00A0cm).`;
      distractors = [lp, (a + k) * t, la + ls, (a + 2 * ta) * t];
      summary = "Luas selimut prisma adalah keliling segitiga alas dikali tinggi prisma.";
      steps = [
        `k = √(${a / 2}² + ${ta}²) = ${formatWithUnit(k, "cm")}`,
        `Ls = (a + 2k) × t = (${a} + 2 × ${formatNum(k)}) × ${t} = ${formatWithUnit(ls, "cm²")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Prisma Segitiga sama kaki (a = ${a}\u00A0cm, tₐ = ${ta}\u00A0cm, t = ${t}\u00A0cm).`;
      distractors = [ls, la + ls, 2 * la + (a + k) * t, 2 * (a * ta) + ls];
      summary = "Luas permukaan prisma menjumlahkan alas, tutup, dan seluruh sisi tegak.";
      steps = [
        `Lₐ = (1/2) × ${a} × ${ta} = ${formatWithUnit(la, "cm²")}, k = ${formatWithUnit(k, "cm")}`,
        `Ls = (${a} + 2 × ${formatNum(k)}) × ${t} = ${formatWithUnit(ls, "cm²")}`,
        `Lp = 2Lₐ + Ls = 2 × ${formatNum(la)} + ${formatNum(ls)} = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else if (shape.key === "pyramid") {
    const [s, t] = pickRandom([
      [12, 8],
      [16, 6],
      [10, 12],
      [18, 12],
      [16, 15],
      [14, 24],
    ]);
    const ts = Math.hypot(s / 2, t);
    const baseArea = s * s;
    const vol = (baseArea * t) / 3;
    const lateral = 2 * s * ts;
    const lp = baseArea + lateral;
    dimensions = { s, t };
    dimSummary = [`s = ${s}\u00A0cm`, `t = ${t}\u00A0cm`];
    const variant = pickRandom(["volume", "surfaceArea"]);

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Limas Persegi dengan sisi alas s = ${s}\u00A0cm dan tinggi t = ${t}\u00A0cm.`;
      distractors = [baseArea * t, (baseArea * t) / 2, lp, (baseArea * ts) / 3];
      summary = "Volume limas adalah sepertiga dari luas alas dikali tinggi limas.";
      steps = [
        "V = (1/3) × s² × t",
        `V = (1/3) × ${s}² × ${t} = (1/3) × ${baseArea} × ${t} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Limas Persegi dengan sisi alas s = ${s}\u00A0cm dan tinggi t = ${t}\u00A0cm.`;
      distractors = [lateral, baseArea + 2 * s * t, baseArea + s * ts, baseArea + 4 * s * ts];
      summary = "Luas permukaan limas persegi menjumlahkan luas alas persegi dan 4 sisi tegak segitiga.";
      steps = [
        `tₛ = √((${s}/2)² + ${t}²) = √(${(s / 2) ** 2} + ${t ** 2}) = ${formatWithUnit(ts, "cm")}`,
        `Lp = s² + 2 × s × tₛ = ${baseArea} + 2 × ${s} × ${formatNum(ts)} = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else if (shape.key === "triangular-pyramid") {
    const s = pickRandom([6, 8, 10, 12, 14, 16, 18]);
    const t = pickRandom([9, 12, 15, 18, 21]);
    const ta = (Math.sqrt(3) / 2) * s;
    const rIn = ta / 3;
    const la = (Math.sqrt(3) / 4) * s * s;
    const ts = Math.hypot(rIn, t);
    const vol = (la * t) / 3;
    const lateral = 1.5 * s * ts;
    const lp = la + lateral;
    dimensions = { s, t };
    dimSummary = [`s = ${s}\u00A0cm`, `t = ${t}\u00A0cm`];
    note = "Bulatkan hasil hingga 2 angka desimal";
    const variant = pickRandom(["volume", "surfaceArea"]);

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Limas Segitiga beraturan dengan rusuk alas s = ${s}\u00A0cm dan tinggi t = ${t}\u00A0cm.`;
      distractors = [la * t, (la * t) / 2, (s * s * t) / 3, lp];
      summary = "Volume limas segitiga adalah sepertiga dari luas alas segitiga sama sisi dikali tinggi.";
      steps = [
        `Lₐ = (√3/4) × ${s}² = ${formatWithUnit(la, "cm²")}`,
        `V = (1/3) × ${formatNum(la)} × ${t} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Limas Segitiga beraturan dengan rusuk alas s = ${s}\u00A0cm dan tinggi t = ${t}\u00A0cm.`;
      distractors = [lateral, la + 1.5 * s * t, la + 3 * s * ts, 2 * la + lateral];
      summary = "Luas permukaan limas segitiga beraturan adalah luas alas ditambah 3 segitiga sisi tegak.";
      steps = [
        `r_in = ((√3/2) × ${s}) / 3 = ${formatWithUnit(rIn, "cm")}`,
        `tₛ = √(r_in² + t²) = ${formatWithUnit(ts, "cm")}`,
        `Lₐ = (√3/4) × ${s}² = ${formatWithUnit(la, "cm²")}`,
        `Lp = Lₐ + (3/2) × ${s} × ${formatNum(ts)} = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else if (shape.key === "cylinder") {
    const r = pickRandom([4, 5, 6, 7, 8, 10, 12]);
    const t = pickRandom([8, 10, 12, 14, 15, 16, 20]);
    const vol = PI * r * r * t;
    const ls = 2 * PI * r * t;
    const lp = 2 * PI * r * (r + t);
    dimensions = { r, t };
    dimSummary = [`r = ${r}\u00A0cm`, `t = ${t}\u00A0cm`];
    note = "Gunakan π ≈ 3,14";
    const variant = pickRandom(["volume", "lateralArea", "surfaceArea"]);

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Tabung dengan jari-jari r = ${r}\u00A0cm dan tinggi t = ${t}\u00A0cm.`;
      distractors = [vol / 3, 2 * PI * r * t, PI * r * (r + t), PI * (2 * r) * t];
      summary = "Volume tabung adalah luas alas lingkaran dikali tinggi.";
      steps = [
        "V = π × r² × t",
        `V = 3,14 × ${r}² × ${t} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else if (variant === "lateralArea") {
      correctVal = ls;
      unit = "cm²";
      prompt = `Hitung luas selimut Tabung dengan r = ${r}\u00A0cm dan t = ${t}\u00A0cm.`;
      distractors = [lp, PI * r * t, PI * r * r + ls, 2 * PI * r * r];
      summary = "Luas selimut tabung adalah keliling lingkaran alas dikali tinggi.";
      steps = [
        "Ls = 2 × π × r × t",
        `Ls = 2 × 3,14 × ${r} × ${t} = ${formatWithUnit(ls, "cm²")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Tabung dengan r = ${r}\u00A0cm dan t = ${t}\u00A0cm.`;
      distractors = [ls, PI * r * r + ls, PI * r * (r + t), 2 * PI * r * r];
      summary = "Luas permukaan tabung mencakup alas, tutup, dan selimut.";
      steps = [
        "Lp = 2 × π × r × (r + t)",
        `Lp = 2 × 3,14 × ${r} × (${r} + ${t}) = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else if (shape.key === "cone") {
    const [r, t] = pickRandom([
      [6, 8],
      [9, 12],
      [12, 16],
      [5, 12],
      [8, 15],
      [7, 24],
    ]);
    const s = Math.hypot(r, t);
    const vol = (PI * r * r * t) / 3;
    const ls = PI * r * s;
    const lp = PI * r * (r + s);
    dimensions = { r, t };
    dimSummary = [`r = ${r}\u00A0cm`, `t = ${t}\u00A0cm`];
    note = "Gunakan π ≈ 3,14";
    const variant = pickRandom(["volume", "lateralArea", "surfaceArea"]);

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Kerucut dengan jari-jari r = ${r}\u00A0cm dan tinggi t = ${t}\u00A0cm.`;
      distractors = [PI * r * r * t, (PI * r * r * s) / 3, lp, ls];
      summary = "Volume kerucut adalah sepertiga dari luas alas lingkaran dikali tinggi.";
      steps = [
        "V = (1/3) × π × r² × t",
        `V = (1/3) × 3,14 × ${r}² × ${t} = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else if (variant === "lateralArea") {
      correctVal = ls;
      unit = "cm²";
      prompt = `Hitung luas selimut Kerucut dengan r = ${r}\u00A0cm dan t = ${t}\u00A0cm.`;
      distractors = [lp, PI * r * t, 2 * PI * r * s, PI * r * r];
      summary = "Luas selimut kerucut membutuhkan garis pelukis s dari teorema Pythagoras.";
      steps = [
        `s = √(${r}² + ${t}²) = ${formatWithUnit(s, "cm")}`,
        `Ls = π × r × s = 3,14 × ${r} × ${formatNum(s)} = ${formatWithUnit(ls, "cm²")}`,
      ];
    } else {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Kerucut dengan r = ${r}\u00A0cm dan t = ${t}\u00A0cm.`;
      distractors = [ls, PI * r * (r + t), 2 * PI * r * (r + s), PI * r * r];
      summary = "Luas permukaan kerucut menjumlahkan luas alas lingkaran dan luas selimut.";
      steps = [
        `s = √(${r}² + ${t}²) = ${formatWithUnit(s, "cm")}`,
        `Lp = π × r × (r + s) = 3,14 × ${r} × (${r} + ${formatNum(s)}) = ${formatWithUnit(lp, "cm²")}`,
      ];
    }
  } else {
    // sphere
    const r = pickRandom([5, 6, 7, 8, 9, 10, 12, 15]);
    const vol = (4 / 3) * PI * r ** 3;
    const lp = 4 * PI * r ** 2;
    const l0 = PI * r ** 2;
    dimensions = { r };
    dimSummary = [`r = ${r}\u00A0cm`];
    note = "Gunakan π ≈ 3,14";
    const variant = pickRandom(["volume", "surfaceArea", "crossSection"]);

    if (variant === "volume") {
      correctVal = vol;
      unit = "cm³";
      prompt = `Hitung volume Bola dengan jari-jari r = ${r}\u00A0cm.`;
      distractors = [PI * r ** 3, (2 / 3) * PI * r ** 3, lp, (4 / 3) * PI * r ** 2];
      summary = "Volume bola dihitung dengan rumus (4/3)πr³.";
      steps = [
        "V = (4/3) × π × r³",
        `V = (4/3) × 3,14 × ${r}³ = ${formatWithUnit(vol, "cm³")}`,
      ];
    } else if (variant === "surfaceArea") {
      correctVal = lp;
      unit = "cm²";
      prompt = `Hitung luas permukaan Bola dengan jari-jari r = ${r}\u00A0cm.`;
      distractors = [l0, 2 * l0, 3 * l0, vol];
      summary = "Luas permukaan bola sama dengan empat kali luas lingkaran besarnya.";
      steps = [
        "Lp = 4 × π × r²",
        `Lp = 4 × 3,14 × ${r}² = ${formatWithUnit(lp, "cm²")}`,
      ];
    } else {
      correctVal = l0;
      unit = "cm²";
      prompt = `Hitung luas penampang lingkaran tengah Bola dengan jari-jari r = ${r}\u00A0cm.`;
      distractors = [lp, 2 * l0, 2 * PI * r, (4 / 3) * l0];
      summary = "Penampang tengah bola berbentuk lingkaran besar dengan jari-jari r.";
      steps = [
        "L₀ = π × r²",
        `L₀ = 3,14 × ${r}² = ${formatWithUnit(l0, "cm²")}`,
      ];
    }
  }

  const { options, correctId } = buildNumericOptions(
    correctVal,
    unit,
    distractors
  );

  return {
    id: nextId("calc"),
    type: "calculation",
    typeLabel: "Hitung Rumus",
    shapeKey: shape.key,
    shapeTitle: shape.title,
    visualKind: "3d",
    initialProgress: 0,
    answeredProgress: 0,
    materialMode: shape.key === "sphere" ? "solid" : "acrylic",
    dimensions,
    dimSummary,
    note,
    prompt,
    options,
    correctId,
    explanation: { summary, steps },
  };
}

const CONCEPT_FACTS = [
  {
    shapeKey: "cube",
    prompt: "Berapa jumlah sisi dan rusuk yang dimiliki Kubus?",
    correct: "6 sisi persegi dan 12 rusuk sama panjang",
    distractors: [
      "4 sisi persegi dan 8 rusuk sama panjang",
      "6 sisi persegi panjang dan 10 rusuk",
      "5 sisi dan 8 rusuk sama panjang",
    ],
    summary: "Kubus tersusun dari 6 sisi persegi kongruen, 12 rusuk sama panjang, dan 8 titik sudut.",
  },
  {
    shapeKey: "cuboid",
    prompt: "Apa ciri utama sisi pada bangun ruang Balok?",
    correct: "3 pasang persegi panjang yang berhadapan dan kongruen",
    distractors: [
      "6 sisi persegi yang seluruhnya sama besar",
      "2 sisi lingkaran dan 1 selimut lengkung",
      "1 alas persegi dan 4 sisi tegak segitiga",
    ],
    summary: "Balok memiliki panjang, lebar, dan tinggi dengan 3 pasang sisi persegi panjang sejajar.",
  },
  {
    shapeKey: "triangular-prism",
    prompt: "Bidang apa saja yang menyusun Prisma Segitiga?",
    correct: "2 segitiga kongruen dan 3 persegi panjang",
    distractors: [
      "1 segitiga alas dan 3 segitiga sisi tegak",
      "2 persegi dan 4 persegi panjang",
      "2 lingkaran dan 1 selimut persegi panjang",
    ],
    summary: "Prisma segitiga memiliki alas dan tutup segitiga yang kongruen serta 3 sisi tegak persegi panjang.",
  },
  {
    shapeKey: "pyramid",
    prompt: "Kelompok bangun ruang manakah yang mencakup Limas Persegi?",
    correct: "Sisi Datar, tanpa tutup, memiliki 4 sisi tegak segitiga",
    distractors: [
      "Sisi Datar, memiliki alas dan tutup sejajar",
      "Sisi Lengkung, tanpa tutup, memiliki selimut",
      "Sisi Datar, memiliki 3 sisi tegak segitiga",
    ],
    summary: "Limas persegi tidak memiliki tutup karena keempat sisi tegak segitiganya bertemu di satu titik puncak.",
  },
  {
    shapeKey: "triangular-pyramid",
    prompt: "Apa perbedaan utama Limas Segitiga dengan Prisma Segitiga?",
    correct: "Limas segitiga tidak punya tutup dan mengerucut ke satu puncak",
    distractors: [
      "Limas segitiga termasuk bangun sisi lengkung",
      "Limas segitiga memiliki 2 segitiga sejajar atas dan bawah",
      "Limas segitiga memiliki 4 sisi tegak persegi panjang",
    ],
    summary: "Limas segitiga memiliki 1 alas segitiga dan 3 sisi tegak segitiga yang bertemu di satu titik puncak.",
  },
  {
    shapeKey: "cylinder",
    prompt: "Jika selimut Tabung dibentangkan datar, bentuk apakah yang dihasilkan?",
    correct: "Persegi panjang",
    distractors: ["Juring lingkaran", "Segitiga sama kaki", "Trapesium sama kaki"],
    summary: "Selimut tabung yang dibuka datar membentuk persegi panjang dengan lebar sama dengan keliling lingkaran alas.",
  },
  {
    shapeKey: "cone",
    prompt: "Manakah pernyataan yang benar mengenai bangun ruang Kerucut?",
    correct: "Sisi Lengkung, beralas lingkaran, tanpa tutup",
    distractors: [
      "Sisi Datar, beralas lingkaran, memiliki tutup",
      "Sisi Lengkung, memiliki 2 lingkaran sejajar",
      "Sisi Datar, seluruh sisi berbentuk segitiga",
    ],
    summary: "Kerucut memiliki alas lingkaran dan selimut lengkung yang menyatu pada satu titik puncak.",
  },
  {
    shapeKey: "sphere",
    prompt: "Bagian apa yang terlihat saat Bola dibelah tepat melalui titik pusatnya?",
    correct: "Penampang lingkaran besar dengan jari-jari r",
    distractors: [
      "Jaring-jaring kipas berbentuk juring",
      "Selimut berbentuk persegi panjang",
      "Dua sisi segitiga yang bertemu di puncak",
    ],
    summary: "Bola tidak memiliki jaring-jaring datar; irisan melalui pusat menghasilkan penampang lingkaran besar.",
  },
];

function createConceptQuestion(shape) {
  const useFormulaMatch = Math.random() < 0.65 && shape.formulas?.length > 0;

  if (useFormulaMatch) {
    const targetFormula = pickRandom(shape.formulas);
    const otherFormulas = shuffle(
      SHAPES.flatMap((s) =>
        s.key === shape.key ? [] : s.formulas.map((f) => f.value)
      )
    );
    const { options, correctId } = buildChoiceOptions(
      targetFormula.value,
      otherFormulas
    );

    return {
      id: nextId("concept"),
      type: "concept",
      typeLabel: "Konsep & Rumus",
      shapeKey: shape.key,
      shapeTitle: shape.title,
      visualKind: "svg",
      initialProgress: 0,
      answeredProgress: 0,
      materialMode: "acrylic",
      dimensions: null,
      dimSummary: [],
      note: null,
      prompt: `Manakah rumus ${targetFormula.label} untuk bangun ${shape.title}?`,
      options,
      correctId,
      explanation: {
        summary: `Untuk ${shape.title} (${shape.categoryLabel}), rumus ${targetFormula.label} adalah ${targetFormula.value}.`,
        steps: shape.formulas.map((f) => `${f.label}: ${f.value}`),
      },
    };
  }

  const fact = CONCEPT_FACTS.find((item) => item.shapeKey === shape.key);
  if (!fact) {
    return createConceptQuestion({ ...shape, formulas: shape.formulas });
  }

  const { options, correctId } = buildChoiceOptions(
    fact.correct,
    fact.distractors
  );

  return {
    id: nextId("concept"),
    type: "concept",
    typeLabel: "Konsep & Unsur",
    shapeKey: shape.key,
    shapeTitle: shape.title,
    visualKind: "svg",
    initialProgress: 0,
    answeredProgress: 0,
    materialMode: "acrylic",
    dimensions: null,
    dimSummary: [],
    note: null,
    prompt: fact.prompt,
    options,
    correctId,
    explanation: {
      summary: fact.summary,
      steps: [`Kategori: ${shape.categoryLabel}`, `Jumlah rumus utama: ${shape.formulas.length}`],
    },
  };
}

function buildTypePlan(mode, count) {
  if (mode === "net-id") return Array.from({ length: count }, () => "net-id");
  if (mode === "calculation")
    return Array.from({ length: count }, () => "calculation");

  // mixed
  if (count === 5) {
    return shuffle(["net-id", "net-id", "calculation", "calculation", "concept"]);
  }
  if (count === 10) {
    return shuffle([
      "net-id",
      "net-id",
      "net-id",
      "net-id",
      "calculation",
      "calculation",
      "calculation",
      "calculation",
      "concept",
      "concept",
    ]);
  }

  const netCount = Math.floor(count * 0.4);
  const calcCount = Math.floor(count * 0.4);
  const conceptCount = count - netCount - calcCount;
  return shuffle([
    ...Array.from({ length: netCount }, () => "net-id"),
    ...Array.from({ length: calcCount }, () => "calculation"),
    ...Array.from({ length: conceptCount }, () => "concept"),
  ]);
}

export function generateQuiz({ topic = "all", mode = "mixed", count = 5 } = {}) {
  const pool =
    topic === "all"
      ? SHAPES
      : SHAPES.filter((item) => item.category === topic);

  const safePool = pool.length > 0 ? pool : SHAPES;
  const safeCount = Number.isFinite(Number(count)) && Number(count) > 0 ? Number(count) : 5;
  const typePlan = buildTypePlan(mode, safeCount);

  let prevKey = null;

  return typePlan.map((qType) => {
    const candidates =
      safePool.length > 1
        ? safePool.filter((s) => s.key !== prevKey)
        : safePool;
    const chosenShape = pickRandom(candidates);
    prevKey = chosenShape.key;

    if (qType === "net-id") return createNetQuestion(chosenShape);
    if (qType === "calculation") return createCalculationQuestion(chosenShape);
    return createConceptQuestion(chosenShape);
  });
}
