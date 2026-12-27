/* Shape init functions */
import { initCube } from "../shapes/cube/initCube.js";
import { initCuboid } from "../shapes/cuboid/initCuboid.js";
import { initTriangularPrism } from "../shapes/triangular-prism/initTriangularPrism.js";
import { initCylinder } from "../shapes/cylinder/initCylinder.js";
import { initCone } from "../shapes/cone/initCone.js";
import { initPyramid } from "../shapes/pyramid/initPyramid.js";
import { initTriangularPyramid } from "../shapes/triangular-pyramid/initTriangularPyramid.js";
import { initSphere } from "../shapes/sphere/initSphere.js";

/* Icons */
import { FiBox } from "react-icons/fi";
import { LuCuboid, LuCone } from "react-icons/lu";
import { GrCube } from "react-icons/gr";
import { TbCylinder, TbPrism, TbPyramid, TbSphere } from "react-icons/tb";

/* Shapes registry */
export const SHAPES = [
  {
    key: "cube",
    title: "Kubus",
    category: "sisi-datar",
    categoryLabel: "Sisi Datar",
    hasTop: true,
    lateralLabel: "Sisi Tegak",
    icon: GrCube,
    desc: "Bangun ruang sisi datar dengan enam sisi persegi yang kongruen dan dua belas rusuk sama panjang.",
    initFn: initCube,
    dimensions: [
      { key: "s", label: "Sisi (s)", min: 4, max: 20, step: 1, default: 10, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = s³", highlightKey: "volume" },
      { label: "Luas Permukaan", value: "Lp = 6 × s²", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "s = 10\u00A0cm",
        "V = 10³ = 1.000\u00A0cm³",
        "Lp = 6 × 10² = 600\u00A0cm²",
      ],
    },
  },

  {
    key: "cuboid",
    title: "Balok",
    category: "sisi-datar",
    categoryLabel: "Sisi Datar",
    hasTop: true,
    lateralLabel: "Sisi Tegak",
    icon: LuCuboid,
    desc: "Bangun ruang sisi datar dengan tiga pasang sisi persegi panjang yang berhadapan dan kongruen.",
    initFn: initCuboid,
    dimensions: [
      { key: "p", label: "Panjang (p)", min: 4, max: 24, step: 1, default: 15, unit: "cm" },
      { key: "l", label: "Lebar (l)", min: 4, max: 24, step: 1, default: 10, unit: "cm" },
      { key: "t", label: "Tinggi (t)", min: 4, max: 24, step: 1, default: 8, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = p × l × t", highlightKey: "volume" },
      { label: "Luas Permukaan", value: "Lp = 2(pl + pt + lt)", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "p = 15\u00A0cm, l = 10\u00A0cm, t = 8\u00A0cm",
        "V = 15 × 10 × 8 = 1.200\u00A0cm³",
        "Lp = 2(pl + pt + lt) = 700\u00A0cm²",
      ],
    },
  },

  {
    key: "triangular-prism",
    title: "Prisma Segitiga",
    category: "sisi-datar",
    categoryLabel: "Sisi Datar",
    hasTop: true,
    lateralLabel: "Sisi Tegak",
    icon: TbPrism,
    desc: "Bangun ruang sisi datar dengan alas dan tutup segitiga sama kaki yang kongruen serta tiga sisi tegak persegi panjang.",
    initFn: initTriangularPrism,
    dimensions: [
      { key: "a", label: "Alas Segitiga (a)", min: 6, max: 20, step: 1, default: 12, unit: "cm" },
      { key: "ta", label: "Tinggi Alas (tₐ)", min: 6, max: 18, step: 1, default: 10, unit: "cm" },
      { key: "t", label: "Tinggi Prisma (t)", min: 8, max: 24, step: 1, default: 16, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = Lₐ × t", highlightKey: "volume" },
      { label: "Luas Selimut", value: "Ls = (a + 2k) × t", highlightKey: "lateralArea" },
      { label: "Luas Permukaan", value: "Lp = 2Lₐ + (a + 2k) × t", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "a = 12\u00A0cm, tₐ = 10\u00A0cm, t = 16\u00A0cm",
        "Lₐ = (1/2) × 12 × 10 = 60,00\u00A0cm²",
        "k = √(6² + 10²) = 11,66\u00A0cm",
        "V = Lₐ × t = 960,00\u00A0cm³",
        "Ls = (a + 2k) × t = 565,18\u00A0cm²",
        "Lp = 2Lₐ + Ls = 685,18\u00A0cm²",
      ],
    },
  },

  {
    key: "pyramid",
    title: "Limas Persegi",
    category: "sisi-datar",
    categoryLabel: "Sisi Datar",
    hasTop: false,
    lateralLabel: "Sisi Tegak",
    icon: TbPyramid,
    desc: "Bangun ruang sisi datar dengan alas persegi dan empat sisi tegak berbentuk segitiga yang bertemu di titik puncak.",
    initFn: initPyramid,
    dimensions: [
      { key: "s", label: "Sisi Alas (s)", min: 6, max: 20, step: 1, default: 12, unit: "cm" },
      { key: "t", label: "Tinggi (t)", min: 6, max: 24, step: 1, default: 14, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = (1/3) × s² × t", highlightKey: "volume" },
      { label: "Tinggi Sisi Tegak", value: "tₛ = √((s/2)² + t²)", highlightKey: "slantTriangleHeight" },
      { label: "Luas Permukaan", value: "Lp = s² + 2 × s × tₛ", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "s = 12\u00A0cm, t = 14\u00A0cm",
        "tₛ = √(6² + 14²) = 15,23\u00A0cm",
        "V = (1/3) × s² × t = 672,00\u00A0cm³",
        "Lp = s² + 2 × s × tₛ = 509,56\u00A0cm²",
      ],
    },
  },

  {
    key: "triangular-pyramid",
    title: "Limas Segitiga",
    category: "sisi-datar",
    categoryLabel: "Sisi Datar",
    hasTop: false,
    lateralLabel: "Sisi Tegak",
    icon: TbPyramid,
    desc: "Bangun ruang sisi datar beraturan dengan alas segitiga sama sisi dan tiga sisi tegak segitiga yang bertemu di puncak.",
    initFn: initTriangularPyramid,
    dimensions: [
      { key: "s", label: "Rusuk Alas (s)", min: 6, max: 20, step: 1, default: 12, unit: "cm" },
      { key: "t", label: "Tinggi (t)", min: 8, max: 24, step: 1, default: 14, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = (1/3) × Lₐ × t", highlightKey: "volume" },
      { label: "Tinggi Sisi Tegak", value: "tₛ = √(r_in² + t²)", highlightKey: "slantTriangleHeight" },
      { label: "Luas Permukaan", value: "Lp = Lₐ + (3/2) × s × tₛ", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "s = 12\u00A0cm, t = 14\u00A0cm",
        "Lₐ = (√3/4)s² = 62,35\u00A0cm²",
        "tₛ = √(r_in² + t²) = 14,42\u00A0cm",
        "V = (1/3) × Lₐ × t = 290,98\u00A0cm³",
        "Lp = Lₐ + (3/2) × s × tₛ = 321,95\u00A0cm²",
      ],
    },
  },

  {
    key: "cylinder",
    title: "Tabung",
    category: "sisi-lengkung",
    categoryLabel: "Sisi Lengkung",
    hasTop: true,
    lateralLabel: "Selimut",
    icon: TbCylinder,
    desc: "Bangun ruang sisi lengkung dengan dua lingkaran sejajar sebagai alas dan tutup, serta selimut berbentuk persegi panjang.",
    initFn: initCylinder,
    dimensions: [
      { key: "r", label: "Jari-jari (r)", min: 3, max: 14, step: 1, default: 8, unit: "cm" },
      { key: "t", label: "Tinggi (t)", min: 6, max: 24, step: 1, default: 16, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = πr²t", highlightKey: "volume" },
      { label: "Luas Selimut", value: "Ls = 2πrt", highlightKey: "lateralArea" },
      { label: "Luas Permukaan", value: "Lp = 2πr(r + t)", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "r = 8\u00A0cm, t = 16\u00A0cm",
        "V = πr²t = 3.216,99\u00A0cm³",
        "Ls = 2πrt = 804,25\u00A0cm²",
        "Lp = 2πr(r + t) = 1.206,37\u00A0cm²",
      ],
    },
  },

  {
    key: "cone",
    title: "Kerucut",
    category: "sisi-lengkung",
    categoryLabel: "Sisi Lengkung",
    hasTop: false,
    lateralLabel: "Selimut",
    icon: LuCone,
    desc: "Bangun ruang sisi lengkung dengan alas berbentuk lingkaran dan selimut yang bertemu pada satu titik puncak.",
    initFn: initCone,
    dimensions: [
      { key: "r", label: "Jari-jari (r)", min: 4, max: 14, step: 1, default: 8, unit: "cm" },
      { key: "t", label: "Tinggi (t)", min: 8, max: 24, step: 1, default: 16, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = (1/3)πr²t", highlightKey: "volume" },
      { label: "Garis Pelukis", value: "s = √(r² + t²)", highlightKey: "slantHeight" },
      { label: "Luas Selimut", value: "Ls = πrs", highlightKey: "lateralArea" },
      { label: "Luas Permukaan", value: "Lp = πr(r + s)", highlightKey: "surfaceArea" },
    ],
    defaultExample: {
      lines: [
        "r = 8\u00A0cm, t = 16\u00A0cm",
        "s = √(8² + 16²) = 17,89\u00A0cm",
        "V = (1/3)πr²t = 1.072,33\u00A0cm³",
        "Ls = πrs = 449,59\u00A0cm²",
        "Lp = πr(r + s) = 650,65\u00A0cm²",
      ],
    },
  },

  {
    key: "sphere",
    title: "Bola",
    category: "sisi-lengkung",
    categoryLabel: "Sisi Lengkung",
    hasTop: false,
    lateralLabel: "Permukaan",
    legendItems: [
      { role: "lateral", label: "Permukaan" },
      { role: "base", label: "Penampang" },
    ],
    progressControl: {
      title: "Irisan Bola",
      closeLabel: "Tutup",
      openLabel: "Belah",
      infoDisabledHint: "Tutup kembali bola untuk melihat info unsur.",
    },
    icon: TbSphere,
    desc: "Bangun ruang sisi lengkung sempurna dengan seluruh titik pada permukaan berjarak sama dari titik pusat.",
    initFn: initSphere,
    dimensions: [
      { key: "r", label: "Jari-jari (r)", min: 4, max: 16, step: 1, default: 10, unit: "cm" },
    ],
    formulas: [
      { label: "Volume", value: "V = (4/3)πr³", highlightKey: "volume" },
      { label: "Luas Permukaan", value: "Lp = 4πr²", highlightKey: "surfaceArea" },
      { label: "Luas Penampang", value: "L₀ = πr²", highlightKey: "crossSection" },
    ],
    defaultExample: {
      lines: [
        "r = 10\u00A0cm",
        "V = (4/3)πr³ = 4.188,79\u00A0cm³",
        "Lp = 4πr² = 1.256,64\u00A0cm²",
        "L₀ = πr² = 314,16\u00A0cm²",
      ],
    },
  },
];

/* Helpers */
export function getShapeNav(key) {
  const i = SHAPES.findIndex((s) => s.key === key);
  if (i < 0) return { prev: null, next: null };

  const prev = SHAPES[(i - 1 + SHAPES.length) % SHAPES.length];
  const next = SHAPES[(i + 1) % SHAPES.length];

  return {
    prev: `/shape/${prev.key}`,
    next: `/shape/${next.key}`,
  };
}

export function getShapeConfig(key) {
  return SHAPES.find((s) => s.key === key) ?? null;
}

/* Fallback icon */
export const DEFAULT_SHAPE_ICON = FiBox;
