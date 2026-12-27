export const LENGTH_UNITS = ["mm", "cm", "dm", "m"];

export const VOLUME_TO_LITER = {
  mm: 1e-6,
  cm: 1e-3,
  dm: 1,
  m: 1000,
};

export const PI_MODES = [
  { id: "22/7", label: "22/7", value: 22 / 7, symbol: "22/7" },
  { id: "3.14", label: "3,14", value: 3.14, symbol: "3,14" },
  { id: "exact", label: "π eksak", value: Math.PI, symbol: "π" },
];

export const CALC_SHAPES = [
  {
    key: "cube",
    title: "Kubus",
    categoryLabel: "Sisi Datar",
    usesPi: false,
    normalFields: [{ key: "s", label: "Sisi (s)", unitKind: "length", example: "10" }],
    inverseTargets: [
      {
        id: "s-from-V",
        label: "Cari Sisi (s) dari Volume",
        fields: [{ key: "V", label: "Volume (V)", unitKind: "volume", example: "1000" }],
      },
      {
        id: "s-from-Lp",
        label: "Cari Sisi (s) dari Luas Permukaan",
        fields: [{ key: "Lp", label: "Luas Permukaan (Lp)", unitKind: "area", example: "600" }],
      },
    ],
  },
  {
    key: "cuboid",
    title: "Balok",
    categoryLabel: "Sisi Datar",
    usesPi: false,
    normalFields: [
      { key: "p", label: "Panjang (p)", unitKind: "length", example: "15" },
      { key: "l", label: "Lebar (l)", unitKind: "length", example: "10" },
      { key: "t", label: "Tinggi (t)", unitKind: "length", example: "8" },
    ],
    inverseTargets: [
      {
        id: "t-from-V",
        label: "Cari Tinggi (t) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1200" },
          { key: "p", label: "Panjang (p)", unitKind: "length", example: "15" },
          { key: "l", label: "Lebar (l)", unitKind: "length", example: "10" },
        ],
      },
      {
        id: "p-from-V",
        label: "Cari Panjang (p) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1200" },
          { key: "l", label: "Lebar (l)", unitKind: "length", example: "10" },
          { key: "t", label: "Tinggi (t)", unitKind: "length", example: "8" },
        ],
      },
      {
        id: "l-from-V",
        label: "Cari Lebar (l) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1200" },
          { key: "p", label: "Panjang (p)", unitKind: "length", example: "15" },
          { key: "t", label: "Tinggi (t)", unitKind: "length", example: "8" },
        ],
      },
      {
        id: "t-from-Lp",
        label: "Cari Tinggi (t) dari Luas Permukaan",
        fields: [
          { key: "Lp", label: "Luas Permukaan (Lp)", unitKind: "area", example: "700" },
          { key: "p", label: "Panjang (p)", unitKind: "length", example: "15" },
          { key: "l", label: "Lebar (l)", unitKind: "length", example: "10" },
        ],
      },
    ],
  },
  {
    key: "triangular-prism",
    title: "Prisma Segitiga",
    categoryLabel: "Sisi Datar",
    usesPi: false,
    normalFields: [
      { key: "a", label: "Alas Segitiga (a)", unitKind: "length", example: "12" },
      { key: "ta", label: "Tinggi Alas (tₐ)", unitKind: "length", example: "8" },
      { key: "t", label: "Tinggi Prisma (t)", unitKind: "length", example: "16" },
    ],
    inverseTargets: [
      {
        id: "t-from-V",
        label: "Cari Tinggi Prisma (t) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "768" },
          { key: "a", label: "Alas Segitiga (a)", unitKind: "length", example: "12" },
          { key: "ta", label: "Tinggi Alas (tₐ)", unitKind: "length", example: "8" },
        ],
      },
      {
        id: "ta-from-V",
        label: "Cari Tinggi Alas (tₐ) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "768" },
          { key: "a", label: "Alas Segitiga (a)", unitKind: "length", example: "12" },
          { key: "t", label: "Tinggi Prisma (t)", unitKind: "length", example: "16" },
        ],
      },
      {
        id: "a-from-V",
        label: "Cari Alas Segitiga (a) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "768" },
          { key: "ta", label: "Tinggi Alas (tₐ)", unitKind: "length", example: "8" },
          { key: "t", label: "Tinggi Prisma (t)", unitKind: "length", example: "16" },
        ],
      },
    ],
  },
  {
    key: "pyramid",
    title: "Limas Persegi",
    categoryLabel: "Sisi Datar",
    usesPi: false,
    normalFields: [
      { key: "s", label: "Sisi Alas (s)", unitKind: "length", example: "12" },
      { key: "t", label: "Tinggi (t)", unitKind: "length", example: "8" },
    ],
    inverseTargets: [
      {
        id: "t-from-V",
        label: "Cari Tinggi (t) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "384" },
          { key: "s", label: "Sisi Alas (s)", unitKind: "length", example: "12" },
        ],
      },
      {
        id: "s-from-V",
        label: "Cari Sisi Alas (s) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "384" },
          { key: "t", label: "Tinggi (t)", unitKind: "length", example: "8" },
        ],
      },
    ],
  },
  {
    key: "triangular-pyramid",
    title: "Limas Segitiga",
    categoryLabel: "Sisi Datar",
    usesPi: false,
    normalFields: [
      { key: "s", label: "Rusuk Alas (s)", unitKind: "length", example: "12" },
      { key: "t", label: "Tinggi (t)", unitKind: "length", example: "14" },
    ],
    inverseTargets: [
      {
        id: "t-from-V",
        label: "Cari Tinggi (t) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "290,98" },
          { key: "s", label: "Rusuk Alas (s)", unitKind: "length", example: "12" },
        ],
      },
      {
        id: "s-from-V",
        label: "Cari Rusuk Alas (s) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "290,98" },
          { key: "t", label: "Tinggi (t)", unitKind: "length", example: "14" },
        ],
      },
    ],
  },
  {
    key: "cylinder",
    title: "Tabung",
    categoryLabel: "Sisi Lengkung",
    usesPi: true,
    normalFields: [
      { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
      { key: "t", label: "Tinggi (t)", unitKind: "length", example: "10" },
    ],
    inverseTargets: [
      {
        id: "t-from-V",
        label: "Cari Tinggi (t) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1540" },
          { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
        ],
      },
      {
        id: "r-from-V",
        label: "Cari Jari-jari (r) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1540" },
          { key: "t", label: "Tinggi (t)", unitKind: "length", example: "10" },
        ],
      },
      {
        id: "t-from-Ls",
        label: "Cari Tinggi (t) dari Luas Selimut",
        fields: [
          { key: "Ls", label: "Luas Selimut (Ls)", unitKind: "area", example: "440" },
          { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
        ],
      },
      {
        id: "t-from-Lp",
        label: "Cari Tinggi (t) dari Luas Permukaan",
        fields: [
          { key: "Lp", label: "Luas Permukaan (Lp)", unitKind: "area", example: "748" },
          { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
        ],
      },
    ],
  },
  {
    key: "cone",
    title: "Kerucut",
    categoryLabel: "Sisi Lengkung",
    usesPi: true,
    normalFields: [
      { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
      { key: "t", label: "Tinggi (t)", unitKind: "length", example: "24" },
    ],
    inverseTargets: [
      {
        id: "t-from-V",
        label: "Cari Tinggi (t) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1232" },
          { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
        ],
      },
      {
        id: "r-from-V",
        label: "Cari Jari-jari (r) dari Volume",
        fields: [
          { key: "V", label: "Volume (V)", unitKind: "volume", example: "1232" },
          { key: "t", label: "Tinggi (t)", unitKind: "length", example: "24" },
        ],
      },
      {
        id: "s-from-Ls",
        label: "Cari Garis Pelukis (s) & Tinggi (t) dari Luas Selimut",
        fields: [
          { key: "Ls", label: "Luas Selimut (Ls)", unitKind: "area", example: "550" },
          { key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" },
        ],
      },
    ],
  },
  {
    key: "sphere",
    title: "Bola",
    categoryLabel: "Sisi Lengkung",
    usesPi: true,
    normalFields: [{ key: "r", label: "Jari-jari (r)", unitKind: "length", example: "7" }],
    inverseTargets: [
      {
        id: "r-from-V",
        label: "Cari Jari-jari (r) dari Volume",
        fields: [{ key: "V", label: "Volume (V)", unitKind: "volume", example: "1437,33" }],
      },
      {
        id: "r-from-Lp",
        label: "Cari Jari-jari (r) dari Luas Permukaan",
        fields: [{ key: "Lp", label: "Luas Permukaan (Lp)", unitKind: "area", example: "616" }],
      },
    ],
  },
];

export function getCalcShape(shapeKey) {
  return CALC_SHAPES.find((item) => item.key === shapeKey) ?? CALC_SHAPES[0];
}

export function getPiConfig(piMode) {
  return PI_MODES.find((item) => item.id === piMode) ?? PI_MODES[1];
}

export function unitSuffix(unit, unitKind) {
  if (unitKind === "area") return `${unit}²`;
  if (unitKind === "volume") return `${unit}³`;
  return unit;
}

const MAX_USER_INPUT = 1e12;
const MIN_USER_INPUT = 1e-6;

export function parsePositiveInput(raw, { enforceBounds = true } = {}) {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw)) {
      return { ok: false, empty: false, error: "Angka di luar batas hitung." };
    }
    if (raw <= 0) {
      return { ok: false, empty: false, error: "Nilai harus lebih besar dari 0." };
    }
    if (enforceBounds && raw > MAX_USER_INPUT) {
      return {
        ok: false,
        empty: false,
        error: "Angka terlalu besar (maksimal 1.000.000.000.000).",
      };
    }
    if (enforceBounds && raw < MIN_USER_INPUT) {
      return {
        ok: false,
        empty: false,
        error: "Angka terlalu kecil (minimal 0,000001).",
      };
    }
    return { ok: true, value: raw };
  }

  const str = String(raw ?? "").trim();
  if (!str) {
    return { ok: false, empty: true, error: null };
  }

  const normalized = str.replace(",", ".");
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(normalized)) {
    return { ok: false, empty: false, error: "Masukkan angka yang valid." };
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return { ok: false, empty: false, error: "Angka di luar batas hitung." };
  }

  if (value <= 0) {
    return { ok: false, empty: false, error: "Nilai harus lebih besar dari 0." };
  }

  if (enforceBounds && value > MAX_USER_INPUT) {
    return {
      ok: false,
      empty: false,
      error: "Angka terlalu besar (maksimal 1.000.000.000.000).",
    };
  }

  if (enforceBounds && value < MIN_USER_INPUT) {
    return {
      ok: false,
      empty: false,
      error: "Angka terlalu kecil (minimal 0,000001).",
    };
  }

  return { ok: true, value };
}

function toSuperScript(expStr) {
  const map = {
    "-": "⁻",
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
  };
  return expStr
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("");
}

export function formatCalcNum(value, maxDecimals = 2) {
  if (!Number.isFinite(value)) return "0";
  if (Object.is(value, -0) || value === 0) return "0";

  const abs = Math.abs(value);
  if (abs < 1e-6 || abs >= 1e12) {
    const [mantissa, exp] = value.toExponential(2).split("e");
    const cleanMantissa = mantissa.replace(/\.?0+$/, "").replace(".", ",");
    const cleanExp = String(Number(exp));
    return `${cleanMantissa}\u00A0×\u00A010${toSuperScript(cleanExp)}`;
  }

  const decimals = abs < 0.01 ? 6 : abs < 1 ? Math.max(maxDecimals, 4) : maxDecimals;
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  if (rounded === 0) return "0";
  const fixed = rounded.toFixed(decimals).replace(/\.?0+$/, "");
  return fixed.replace(".", ",");
}

export function formatValueWithUnit(value, unitStr, maxDecimals = 2) {
  return `${formatCalcNum(value, maxDecimals)}\u00A0${unitStr}`;
}

export function convertVolumeUnits(volumeVal, unit) {
  const toLiter = VOLUME_TO_LITER[unit] ?? 1e-3;
  const liters = volumeVal * toLiter;
  const cm3 = liters * 1000;
  const m3 = liters / 1000;

  const items = [
    {
      key: "liter",
      label: "Liter (dm³)",
      raw: liters,
      formatted: formatValueWithUnit(liters, "L", 4),
    },
  ];

  if (unit !== "cm") {
    items.push({
      key: "cm3",
      label: "Sentimeter kubik",
      raw: cm3,
      formatted: formatValueWithUnit(cm3, "cm³", 2),
    });
  }

  if (unit !== "m") {
    items.push({
      key: "m3",
      label: "Meter kubik",
      raw: m3,
      formatted: formatValueWithUnit(m3, "m³", 6),
    });
  }

  return { liters, cm3, m3, items };
}

function validateFields(fields, rawInputs, options = {}) {
  const values = {};
  const fieldErrors = {};
  let hasEmpty = false;
  let hasError = false;

  for (const field of fields) {
    const parsed = parsePositiveInput(rawInputs?.[field.key], options);
    if (parsed.empty) {
      hasEmpty = true;
    } else if (!parsed.ok) {
      fieldErrors[field.key] = parsed.error;
      hasError = true;
    } else {
      values[field.key] = parsed.value;
    }
  }

  return { values, fieldErrors, hasEmpty, hasError };
}

export function getExampleInputs(shapeKey, mode = "normal", targetId = null) {
  const shape = getCalcShape(shapeKey);
  if (mode === "inverse") {
    const target =
      shape.inverseTargets.find((item) => item.id === targetId) ??
      shape.inverseTargets[0];
    return Object.fromEntries(target.fields.map((f) => [f.key, f.example]));
  }
  return Object.fromEntries(shape.normalFields.map((f) => [f.key, f.example]));
}

export function calculateNormal(
  shapeKey,
  rawInputs,
  { unit = "cm", piMode = "3.14", enforceBounds = true } = {}
) {
  const shape = getCalcShape(shapeKey);
  const { values, fieldErrors, hasEmpty, hasError } = validateFields(
    shape.normalFields,
    rawInputs,
    { enforceBounds }
  );

  if (hasError) {
    return {
      status: "error",
      shape,
      mode: "normal",
      unit,
      pi: getPiConfig(piMode),
      fieldErrors,
      formError: null,
    };
  }

  if (hasEmpty) {
    return {
      status: "empty",
      shape,
      mode: "normal",
      unit,
      pi: getPiConfig(piMode),
      fieldErrors,
      formError: null,
    };
  }

  const piCfg = getPiConfig(piMode);
  const piVal = piCfg.value;
  const piSym = piCfg.symbol;
  const uLen = unitSuffix(unit, "length");
  const uArea = unitSuffix(unit, "area");
  const uVol = unitSuffix(unit, "volume");
  const fmtL = (v) => formatValueWithUnit(v, uLen);
  const fmtA = (v) => formatValueWithUnit(v, uArea);
  const fmtV = (v) => formatValueWithUnit(v, uVol);

  let metrics = [];
  let steps = [];
  let volumeVal = 0;

  if (shape.key === "cube") {
    const { s } = values;
    volumeVal = s ** 3;
    const lp = 6 * s ** 2;
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
    ];
    steps = [
      {
        title: "Volume Kubus",
        formula: "V = s³",
        substitution: `V = ${formatCalcNum(s)}³`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Permukaan Kubus",
        formula: "Lp = 6 × s²",
        substitution: `Lp = 6 × ${formatCalcNum(s)}²`,
        result: `Lp = ${fmtA(lp)}`,
      },
    ];
  } else if (shape.key === "cuboid") {
    const { p, l, t } = values;
    volumeVal = p * l * t;
    const pl = p * l;
    const pt = p * t;
    const lt = l * t;
    const lp = 2 * (pl + pt + lt);
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
    ];
    steps = [
      {
        title: "Volume Balok",
        formula: "V = p × l × t",
        substitution: `V = ${formatCalcNum(p)} × ${formatCalcNum(l)} × ${formatCalcNum(t)}`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Permukaan Balok",
        formula: "Lp = 2(pl + pt + lt)",
        substitution: `Lp = 2(${formatCalcNum(pl)} + ${formatCalcNum(pt)} + ${formatCalcNum(lt)})`,
        result: `Lp = ${fmtA(lp)}`,
      },
    ];
  } else if (shape.key === "triangular-prism") {
    const { a, ta, t } = values;
    const k = Math.hypot(a / 2, ta);
    const la = 0.5 * a * ta;
    volumeVal = la * t;
    const ls = (a + 2 * k) * t;
    const lp = 2 * la + ls;
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
      { key: "lateralArea", label: "Luas Selimut", symbol: "Ls", raw: ls, formatted: fmtA(ls), unit: uArea, isPrimary: false },
      { key: "baseArea", label: "Luas Alas Segitiga", symbol: "Lₐ", raw: la, formatted: fmtA(la), unit: uArea, isPrimary: false },
      { key: "slantSide", label: "Sisi Miring Alas", symbol: "k", raw: k, formatted: fmtL(k), unit: uLen, isPrimary: false },
    ];
    steps = [
      {
        title: "Sisi Miring & Luas Alas Segitiga",
        formula: "k = √((a/2)² + tₐ²),  Lₐ = (1/2) × a × tₐ",
        substitution: `k = √((${formatCalcNum(a / 2)})² + ${formatCalcNum(ta)}²),  Lₐ = (1/2) × ${formatCalcNum(a)} × ${formatCalcNum(ta)}`,
        result: `k = ${fmtL(k)},  Lₐ = ${fmtA(la)}`,
      },
      {
        title: "Volume Prisma Segitiga",
        formula: "V = Lₐ × t",
        substitution: `V = ${formatCalcNum(la)} × ${formatCalcNum(t)}`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Selimut & Luas Permukaan",
        formula: "Ls = (a + 2k) × t,  Lp = 2Lₐ + Ls",
        substitution: `Ls = (${formatCalcNum(a)} + 2 × ${formatCalcNum(k)}) × ${formatCalcNum(t)},  Lp = 2 × ${formatCalcNum(la)} + ${formatCalcNum(ls)}`,
        result: `Ls = ${fmtA(ls)},  Lp = ${fmtA(lp)}`,
      },
    ];
  } else if (shape.key === "pyramid") {
    const { s, t } = values;
    const ts = Math.hypot(s / 2, t);
    const baseArea = s * s;
    volumeVal = (baseArea * t) / 3;
    const lp = baseArea + 2 * s * ts;
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
      { key: "slantTriangleHeight", label: "Tinggi Sisi Tegak", symbol: "tₛ", raw: ts, formatted: fmtL(ts), unit: uLen, isPrimary: false },
    ];
    steps = [
      {
        title: "Tinggi Sisi Tegak",
        formula: "tₛ = √((s/2)² + t²)",
        substitution: `tₛ = √(${formatCalcNum(s / 2)}² + ${formatCalcNum(t)}²)`,
        result: `tₛ = ${fmtL(ts)}`,
      },
      {
        title: "Volume Limas Persegi",
        formula: "V = (1/3) × s² × t",
        substitution: `V = (1/3) × ${formatCalcNum(s)}² × ${formatCalcNum(t)}`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Permukaan Limas Persegi",
        formula: "Lp = s² + 2 × s × tₛ",
        substitution: `Lp = ${formatCalcNum(baseArea)} + 2 × ${formatCalcNum(s)} × ${formatCalcNum(ts)}`,
        result: `Lp = ${fmtA(lp)}`,
      },
    ];
  } else if (shape.key === "triangular-pyramid") {
    const { s, t } = values;
    const ta = (Math.sqrt(3) / 2) * s;
    const rIn = ta / 3;
    const la = (Math.sqrt(3) / 4) * s * s;
    const ts = Math.hypot(rIn, t);
    volumeVal = (la * t) / 3;
    const lp = la + 1.5 * s * ts;
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
      { key: "slantTriangleHeight", label: "Tinggi Sisi Tegak", symbol: "tₛ", raw: ts, formatted: fmtL(ts), unit: uLen, isPrimary: false },
      { key: "baseArea", label: "Luas Alas Segitiga", symbol: "Lₐ", raw: la, formatted: fmtA(la), unit: uArea, isPrimary: false },
    ];
    steps = [
      {
        title: "Luas Alas & Tinggi Sisi Tegak",
        formula: "Lₐ = (√3/4) × s²,  r_in = (√3/6) × s,  tₛ = √(r_in² + t²)",
        substitution: `Lₐ = (√3/4) × ${formatCalcNum(s)}²,  r_in = ${formatCalcNum(rIn)},  tₛ = √(${formatCalcNum(rIn)}² + ${formatCalcNum(t)}²)`,
        result: `Lₐ = ${fmtA(la)},  tₛ = ${fmtL(ts)}`,
      },
      {
        title: "Volume Limas Segitiga",
        formula: "V = (1/3) × Lₐ × t",
        substitution: `V = (1/3) × ${formatCalcNum(la)} × ${formatCalcNum(t)}`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Permukaan Limas Segitiga",
        formula: "Lp = Lₐ + (3/2) × s × tₛ",
        substitution: `Lp = ${formatCalcNum(la)} + (3/2) × ${formatCalcNum(s)} × ${formatCalcNum(ts)}`,
        result: `Lp = ${fmtA(lp)}`,
      },
    ];
  } else if (shape.key === "cylinder") {
    const { r, t } = values;
    volumeVal = piVal * r * r * t;
    const ls = 2 * piVal * r * t;
    const lp = 2 * piVal * r * (r + t);
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
      { key: "lateralArea", label: "Luas Selimut", symbol: "Ls", raw: ls, formatted: fmtA(ls), unit: uArea, isPrimary: false },
    ];
    steps = [
      {
        title: "Volume Tabung",
        formula: "V = πr²t",
        substitution: `V = ${piSym} × ${formatCalcNum(r)}² × ${formatCalcNum(t)}`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Selimut Tabung",
        formula: "Ls = 2πrt",
        substitution: `Ls = 2 × ${piSym} × ${formatCalcNum(r)} × ${formatCalcNum(t)}`,
        result: `Ls = ${fmtA(ls)}`,
      },
      {
        title: "Luas Permukaan Tabung",
        formula: "Lp = 2πr(r + t)",
        substitution: `Lp = 2 × ${piSym} × ${formatCalcNum(r)} × (${formatCalcNum(r)} + ${formatCalcNum(t)})`,
        result: `Lp = ${fmtA(lp)}`,
      },
    ];
  } else if (shape.key === "cone") {
    const { r, t } = values;
    const s = Math.hypot(r, t);
    volumeVal = (piVal * r * r * t) / 3;
    const ls = piVal * r * s;
    const lp = piVal * r * (r + s);
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
      { key: "lateralArea", label: "Luas Selimut", symbol: "Ls", raw: ls, formatted: fmtA(ls), unit: uArea, isPrimary: false },
      { key: "slantHeight", label: "Garis Pelukis", symbol: "s", raw: s, formatted: fmtL(s), unit: uLen, isPrimary: false },
    ];
    steps = [
      {
        title: "Garis Pelukis Kerucut",
        formula: "s = √(r² + t²)",
        substitution: `s = √(${formatCalcNum(r)}² + ${formatCalcNum(t)}²)`,
        result: `s = ${fmtL(s)}`,
      },
      {
        title: "Volume Kerucut",
        formula: "V = (1/3)πr²t",
        substitution: `V = (1/3) × ${piSym} × ${formatCalcNum(r)}² × ${formatCalcNum(t)}`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Selimut & Luas Permukaan",
        formula: "Ls = πrs,  Lp = πr(r + s)",
        substitution: `Ls = ${piSym} × ${formatCalcNum(r)} × ${formatCalcNum(s)},  Lp = ${piSym} × ${formatCalcNum(r)} × (${formatCalcNum(r)} + ${formatCalcNum(s)})`,
        result: `Ls = ${fmtA(ls)},  Lp = ${fmtA(lp)}`,
      },
    ];
  } else {
    // sphere
    const { r } = values;
    volumeVal = (4 / 3) * piVal * r ** 3;
    const lp = 4 * piVal * r ** 2;
    const l0 = piVal * r ** 2;
    metrics = [
      { key: "volume", label: "Volume", symbol: "V", raw: volumeVal, formatted: fmtV(volumeVal), unit: uVol, isPrimary: true },
      { key: "surfaceArea", label: "Luas Permukaan", symbol: "Lp", raw: lp, formatted: fmtA(lp), unit: uArea, isPrimary: true },
      { key: "crossSection", label: "Luas Penampang", symbol: "L₀", raw: l0, formatted: fmtA(l0), unit: uArea, isPrimary: false },
    ];
    steps = [
      {
        title: "Volume Bola",
        formula: "V = (4/3)πr³",
        substitution: `V = (4/3) × ${piSym} × ${formatCalcNum(r)}³`,
        result: `V = ${fmtV(volumeVal)}`,
      },
      {
        title: "Luas Permukaan Bola",
        formula: "Lp = 4πr²",
        substitution: `Lp = 4 × ${piSym} × ${formatCalcNum(r)}²`,
        result: `Lp = ${fmtA(lp)}`,
      },
      {
        title: "Luas Penampang Lingkaran Tengah",
        formula: "L₀ = πr²",
        substitution: `L₀ = ${piSym} × ${formatCalcNum(r)}²`,
        result: `L₀ = ${fmtA(l0)}`,
      },
    ];
  }

  const allFinite =
    Number.isFinite(volumeVal) &&
    volumeVal > 0 &&
    metrics.every((m) => Number.isFinite(m.raw) && m.raw > 0);

  if (!allFinite) {
    return {
      status: "error",
      shape,
      mode: "normal",
      unit,
      pi: piCfg,
      fieldErrors: {},
      formError:
        "Hasil perhitungan di luar batas angka yang dapat ditampilkan. Gunakan nilai yang lebih kecil atau ubah satuan.",
    };
  }

  return {
    status: "ok",
    shape,
    mode: "normal",
    unit,
    pi: piCfg,
    inputValues: values,
    inputSummary: shape.normalFields.map((f) => `${f.label}: ${fmtL(values[f.key])}`),
    fieldErrors: {},
    formError: null,
    metrics,
    volumeConversions: convertVolumeUnits(volumeVal, unit),
    steps,
  };
}

export function calculateInverse(
  shapeKey,
  targetId,
  rawInputs,
  { unit = "cm", piMode = "3.14" } = {}
) {
  const shape = getCalcShape(shapeKey);
  const target =
    shape.inverseTargets.find((item) => item.id === targetId) ??
    shape.inverseTargets[0];
  const piCfg = getPiConfig(piMode);
  const piVal = piCfg.value;
  const piSym = piCfg.symbol;

  const { values, fieldErrors, hasEmpty, hasError } = validateFields(
    target.fields,
    rawInputs
  );

  if (hasError) {
    return {
      status: "error",
      shape,
      mode: "inverse",
      target,
      unit,
      pi: piCfg,
      fieldErrors,
      formError: null,
    };
  }

  if (hasEmpty) {
    return {
      status: "empty",
      shape,
      mode: "inverse",
      target,
      unit,
      pi: piCfg,
      fieldErrors,
      formError: null,
    };
  }

  const uLen = unitSuffix(unit, "length");
  const uArea = unitSuffix(unit, "area");
  const uVol = unitSuffix(unit, "volume");
  const fmtL = (v) => formatValueWithUnit(v, uLen);
  const fmtA = (v) => formatValueWithUnit(v, uArea);
  const fmtV = (v) => formatValueWithUnit(v, uVol);

  let solvedDims = {};
  let solvedMetrics = [];
  let inverseSteps = [];

  const fail = (formError) => ({
    status: "error",
    shape,
    mode: "inverse",
    target,
    unit,
    pi: piCfg,
    fieldErrors: {},
    formError,
  });

  if (shape.key === "cube") {
    if (target.id === "s-from-V") {
      const { V } = values;
      const s = Math.cbrt(V);
      solvedDims = { s };
      solvedMetrics = [{ key: "s", label: "Sisi", symbol: "s", raw: s, formatted: fmtL(s), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Sisi Kubus dari Volume",
          formula: "s = ∛V",
          substitution: `s = ∛${formatCalcNum(V)}`,
          result: `s = ${fmtL(s)}`,
        },
      ];
    } else {
      const { Lp } = values;
      const s = Math.sqrt(Lp / 6);
      solvedDims = { s };
      solvedMetrics = [{ key: "s", label: "Sisi", symbol: "s", raw: s, formatted: fmtL(s), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Sisi Kubus dari Luas Permukaan",
          formula: "s = √(Lp / 6)",
          substitution: `s = √(${formatCalcNum(Lp)} / 6)`,
          result: `s = ${fmtL(s)}`,
        },
      ];
    }
  } else if (shape.key === "cuboid") {
    if (target.id === "t-from-V") {
      const { V, p, l } = values;
      const t = V / (p * l);
      solvedDims = { p, l, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Balok dari Volume",
          formula: "t = V / (p × l)",
          substitution: `t = ${formatCalcNum(V)} / (${formatCalcNum(p)} × ${formatCalcNum(l)})`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else if (target.id === "p-from-V") {
      const { V, l, t } = values;
      const p = V / (l * t);
      solvedDims = { p, l, t };
      solvedMetrics = [{ key: "p", label: "Panjang", symbol: "p", raw: p, formatted: fmtL(p), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Panjang Balok dari Volume",
          formula: "p = V / (l × t)",
          substitution: `p = ${formatCalcNum(V)} / (${formatCalcNum(l)} × ${formatCalcNum(t)})`,
          result: `p = ${fmtL(p)}`,
        },
      ];
    } else if (target.id === "l-from-V") {
      const { V, p, t } = values;
      const l = V / (p * t);
      solvedDims = { p, l, t };
      solvedMetrics = [{ key: "l", label: "Lebar", symbol: "l", raw: l, formatted: fmtL(l), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Lebar Balok dari Volume",
          formula: "l = V / (p × t)",
          substitution: `l = ${formatCalcNum(V)} / (${formatCalcNum(p)} × ${formatCalcNum(t)})`,
          result: `l = ${fmtL(l)}`,
        },
      ];
    } else {
      const { Lp, p, l } = values;
      const minLp = 2 * p * l;
      if (Lp <= minLp) {
        return fail(
          `Luas permukaan (Lp) harus lebih besar dari 2 × p × l (${fmtA(minLp)}) agar tinggi balok bernilai positif.`
        );
      }
      const t = (Lp / 2 - p * l) / (p + l);
      solvedDims = { p, l, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Balok dari Luas Permukaan",
          formula: "t = (Lp/2 - p × l) / (p + l)",
          substitution: `t = (${formatCalcNum(Lp / 2)} - ${formatCalcNum(p * l)}) / (${formatCalcNum(p)} + ${formatCalcNum(l)})`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    }
  } else if (shape.key === "triangular-prism") {
    if (target.id === "t-from-V") {
      const { V, a, ta } = values;
      const la = 0.5 * a * ta;
      const t = V / la;
      solvedDims = { a, ta, t };
      solvedMetrics = [{ key: "t", label: "Tinggi Prisma", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Prisma dari Volume",
          formula: "t = V / ((1/2) × a × tₐ)",
          substitution: `t = ${formatCalcNum(V)} / ${formatCalcNum(la)}`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else if (target.id === "ta-from-V") {
      const { V, a, t } = values;
      const ta = (2 * V) / (a * t);
      solvedDims = { a, ta, t };
      solvedMetrics = [{ key: "ta", label: "Tinggi Alas", symbol: "tₐ", raw: ta, formatted: fmtL(ta), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Segitiga Alas dari Volume",
          formula: "tₐ = 2V / (a × t)",
          substitution: `tₐ = (2 × ${formatCalcNum(V)}) / (${formatCalcNum(a)} × ${formatCalcNum(t)})`,
          result: `tₐ = ${fmtL(ta)}`,
        },
      ];
    } else {
      const { V, ta, t } = values;
      const a = (2 * V) / (ta * t);
      solvedDims = { a, ta, t };
      solvedMetrics = [{ key: "a", label: "Alas Segitiga", symbol: "a", raw: a, formatted: fmtL(a), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Alas Segitiga dari Volume",
          formula: "a = 2V / (tₐ × t)",
          substitution: `a = (2 × ${formatCalcNum(V)}) / (${formatCalcNum(ta)} × ${formatCalcNum(t)})`,
          result: `a = ${fmtL(a)}`,
        },
      ];
    }
  } else if (shape.key === "pyramid") {
    if (target.id === "t-from-V") {
      const { V, s } = values;
      const t = (3 * V) / (s * s);
      solvedDims = { s, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Limas Persegi dari Volume",
          formula: "t = 3V / s²",
          substitution: `t = (3 × ${formatCalcNum(V)}) / ${formatCalcNum(s)}²`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else {
      const { V, t } = values;
      const s = Math.sqrt((3 * V) / t);
      solvedDims = { s, t };
      solvedMetrics = [{ key: "s", label: "Sisi Alas", symbol: "s", raw: s, formatted: fmtL(s), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Sisi Alas Limas Persegi dari Volume",
          formula: "s = √(3V / t)",
          substitution: `s = √((3 × ${formatCalcNum(V)}) / ${formatCalcNum(t)})`,
          result: `s = ${fmtL(s)}`,
        },
      ];
    }
  } else if (shape.key === "triangular-pyramid") {
    if (target.id === "t-from-V") {
      const { V, s } = values;
      const t = (12 * V) / (Math.sqrt(3) * s * s);
      solvedDims = { s, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Limas Segitiga dari Volume",
          formula: "t = 12V / (√3 × s²)",
          substitution: `t = (12 × ${formatCalcNum(V)}) / (√3 × ${formatCalcNum(s)}²)`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else {
      const { V, t } = values;
      const s = Math.sqrt((12 * V) / (Math.sqrt(3) * t));
      solvedDims = { s, t };
      solvedMetrics = [{ key: "s", label: "Rusuk Alas", symbol: "s", raw: s, formatted: fmtL(s), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Rusuk Alas Limas Segitiga dari Volume",
          formula: "s = √(12V / (√3 × t))",
          substitution: `s = √((12 × ${formatCalcNum(V)}) / (√3 × ${formatCalcNum(t)}))`,
          result: `s = ${fmtL(s)}`,
        },
      ];
    }
  } else if (shape.key === "cylinder") {
    if (target.id === "t-from-V") {
      const { V, r } = values;
      const t = V / (piVal * r * r);
      solvedDims = { r, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Tabung dari Volume",
          formula: "t = V / (πr²)",
          substitution: `t = ${formatCalcNum(V)} / (${piSym} × ${formatCalcNum(r)}²)`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else if (target.id === "r-from-V") {
      const { V, t } = values;
      const r = Math.sqrt(V / (piVal * t));
      solvedDims = { r, t };
      solvedMetrics = [{ key: "r", label: "Jari-jari", symbol: "r", raw: r, formatted: fmtL(r), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Jari-jari Tabung dari Volume",
          formula: "r = √(V / (πt))",
          substitution: `r = √(${formatCalcNum(V)} / (${piSym} × ${formatCalcNum(t)}))`,
          result: `r = ${fmtL(r)}`,
        },
      ];
    } else if (target.id === "t-from-Ls") {
      const { Ls, r } = values;
      const t = Ls / (2 * piVal * r);
      solvedDims = { r, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Tabung dari Luas Selimut",
          formula: "t = Ls / (2πr)",
          substitution: `t = ${formatCalcNum(Ls)} / (2 × ${piSym} × ${formatCalcNum(r)})`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else {
      const { Lp, r } = values;
      const minLp = 2 * piVal * r * r;
      if (Lp <= minLp) {
        return fail(
          `Luas permukaan (Lp) harus lebih besar dari 2πr² (${fmtA(minLp)}) agar tinggi tabung bernilai positif.`
        );
      }
      const t = Lp / (2 * piVal * r) - r;
      solvedDims = { r, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Tabung dari Luas Permukaan",
          formula: "t = Lp / (2πr) - r",
          substitution: `t = ${formatCalcNum(Lp)} / (2 × ${piSym} × ${formatCalcNum(r)}) - ${formatCalcNum(r)}`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    }
  } else if (shape.key === "cone") {
    if (target.id === "t-from-V") {
      const { V, r } = values;
      const t = (3 * V) / (piVal * r * r);
      solvedDims = { r, t };
      solvedMetrics = [{ key: "t", label: "Tinggi", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Tinggi Kerucut dari Volume",
          formula: "t = 3V / (πr²)",
          substitution: `t = (3 × ${formatCalcNum(V)}) / (${piSym} × ${formatCalcNum(r)}²)`,
          result: `t = ${fmtL(t)}`,
        },
      ];
    } else if (target.id === "r-from-V") {
      const { V, t } = values;
      const r = Math.sqrt((3 * V) / (piVal * t));
      solvedDims = { r, t };
      solvedMetrics = [{ key: "r", label: "Jari-jari", symbol: "r", raw: r, formatted: fmtL(r), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Jari-jari Kerucut dari Volume",
          formula: "r = √(3V / (πt))",
          substitution: `r = √((3 × ${formatCalcNum(V)}) / (${piSym} × ${formatCalcNum(t)}))`,
          result: `r = ${fmtL(r)}`,
        },
      ];
    } else {
      const { Ls, r } = values;
      const minLs = piVal * r * r;
      if (Ls <= minLs) {
        return fail(
          `Luas selimut (Ls) harus lebih besar dari πr² (${fmtA(minLs)}) agar garis pelukis s > r dan tinggi t bernilai positif.`
        );
      }
      const s = Ls / (piVal * r);
      const t = Math.sqrt(s * s - r * r);
      solvedDims = { r, s, t };
      solvedMetrics = [
        { key: "s", label: "Garis Pelukis", symbol: "s", raw: s, formatted: fmtL(s), unit: uLen },
        { key: "t", label: "Tinggi Kerucut", symbol: "t", raw: t, formatted: fmtL(t), unit: uLen },
      ];
      inverseSteps = [
        {
          title: "Cari Garis Pelukis & Tinggi Kerucut",
          formula: "s = Ls / (πr),  t = √(s² - r²)",
          substitution: `s = ${formatCalcNum(Ls)} / (${piSym} × ${formatCalcNum(r)}),  t = √(${formatCalcNum(s)}² - ${formatCalcNum(r)}²)`,
          result: `s = ${fmtL(s)},  t = ${fmtL(t)}`,
        },
      ];
    }
  } else {
    // sphere
    if (target.id === "r-from-V") {
      const { V } = values;
      const r = Math.cbrt((3 * V) / (4 * piVal));
      solvedDims = { r };
      solvedMetrics = [{ key: "r", label: "Jari-jari", symbol: "r", raw: r, formatted: fmtL(r), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Jari-jari Bola dari Volume",
          formula: "r = ∛(3V / (4π))",
          substitution: `r = ∛((3 × ${formatCalcNum(V)}) / (4 × ${piSym}))`,
          result: `r = ${fmtL(r)}`,
        },
      ];
    } else {
      const { Lp } = values;
      const r = Math.sqrt(Lp / (4 * piVal));
      solvedDims = { r };
      solvedMetrics = [{ key: "r", label: "Jari-jari", symbol: "r", raw: r, formatted: fmtL(r), unit: uLen }];
      inverseSteps = [
        {
          title: "Cari Jari-jari Bola dari Luas Permukaan",
          formula: "r = √(Lp / (4π))",
          substitution: `r = √(${formatCalcNum(Lp)} / (4 × ${piSym}))`,
          result: `r = ${fmtL(r)}`,
        },
      ];
    }
  }

  const solvedValid =
    solvedMetrics.length > 0 &&
    solvedMetrics.every((m) => Number.isFinite(m.raw) && m.raw > 0);

  if (!solvedValid) {
    return fail(
      "Hasil dimensi di luar batas angka yang wajar. Gunakan nilai input yang lebih kecil atau ubah satuan."
    );
  }

  const normalDerived = calculateNormal(shape.key, solvedDims, {
    unit,
    piMode,
    enforceBounds: false,
  });

  if (normalDerived.status !== "ok") {
    return fail(
      normalDerived.formError ??
        "Hasil perhitungan di luar batas angka yang dapat ditampilkan. Gunakan nilai yang lebih kecil atau ubah satuan."
    );
  }

  const derivedSteps = Array.isArray(normalDerived.steps)
    ? normalDerived.steps
    : [];

  const inputSummary = target.fields.map((f) => {
    const valStr =
      f.unitKind === "area"
        ? fmtA(values[f.key])
        : f.unitKind === "volume"
          ? fmtV(values[f.key])
          : fmtL(values[f.key]);
    return `${f.label}: ${valStr}`;
  });

  return {
    status: "ok",
    shape,
    mode: "inverse",
    target,
    unit,
    pi: piCfg,
    inputValues: values,
    inputSummary,
    solvedDims,
    solvedMetrics,
    metrics: normalDerived.metrics,
    volumeConversions: normalDerived.volumeConversions,
    inverseSteps,
    derivedSteps,
    steps: [...inverseSteps, ...derivedSteps],
    fieldErrors: {},
    formError: null,
  };
}

export function buildCopyText(output) {
  if (!output || output.status !== "ok") return "";

  const lines = [
    `ShapeLy Kalkulator: ${output.shape.title}`,
    output.mode === "inverse"
      ? `Mode: Cari Dimensi (${output.target.label})`
      : "Mode: Hitung Normal",
    `Satuan: ${output.unit}${output.shape.usesPi ? ` | Nilai π: ${output.pi.label}` : ""}`,
    "",
    "Input:",
    ...output.inputSummary.map((line) => `- ${line}`),
    "",
  ];

  if (output.mode === "inverse" && output.solvedMetrics?.length) {
    lines.push("Dimensi Ditemukan:");
    output.solvedMetrics.forEach((m) => {
      lines.push(`- ${m.label} (${m.symbol}) = ${m.formatted}`);
    });
    lines.push("");
  }

  lines.push("Ringkasan Hasil:");
  output.metrics.forEach((m) => {
    lines.push(`- ${m.label} (${m.symbol}) = ${m.formatted}`);
  });

  if (output.volumeConversions?.items?.length) {
    lines.push("");
    lines.push("Konversi Volume:");
    output.volumeConversions.items.forEach((c) => {
      lines.push(`- ${c.label}: ${c.formatted}`);
    });
  }

  lines.push("");
  lines.push("Langkah Pengerjaan:");
  output.steps.forEach((step, idx) => {
    lines.push(`${idx + 1}. ${step.title}`);
    lines.push(`   Rumus: ${step.formula}`);
    lines.push(`   Substitusi: ${step.substitution}`);
    lines.push(`   Hasil: ${step.result}`);
  });

  return lines.join("\n").replaceAll("\u00A0", " ");
}
