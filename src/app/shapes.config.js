/* Shape init functions */
import { initCube } from "../shapes/cube/initCube.js";
import { initCuboid } from "../shapes/cuboid/initCuboid.js";
import { initCylinder } from "../shapes/cylinder/initCylinder.js";
import { initCone } from "../shapes/cone/initCone.js";
import { initPyramid } from "../shapes/pyramid/initPyramid.js";

/* Icons */
import { FiBox } from "react-icons/fi";
import { LuCuboid, LuCone } from "react-icons/lu";
import { GrCube } from "react-icons/gr";
import { TbCylinder, TbPyramid } from "react-icons/tb";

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
    formulas: [
      { label: "Volume", value: "V = s³" },
      { label: "Luas Permukaan", value: "Lp = 6 × s²" },
    ],
    defaultExample: {
      lines: [
        "s = 10\u00A0cm",
        "V = 10³ = 1000\u00A0cm³",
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
    formulas: [
      { label: "Volume", value: "V = p × l × t" },
      { label: "Luas Permukaan", value: "Lp = 2(pl + pt + lt)" },
    ],
    defaultExample: {
      lines: [
        "p = 30\u00A0cm, l = 20\u00A0cm, t = 15\u00A0cm",
        "V = 30 × 20 × 15 = 9000\u00A0cm³",
        "Lp = 2(pl + pt + lt) = 2700\u00A0cm²",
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
    formulas: [
      { label: "Volume", value: "V = πr²t" },
      { label: "Luas Selimut", value: "Ls = 2πrt" },
      { label: "Luas Permukaan", value: "Lp = 2πr(r + t)" },
    ],
    defaultExample: {
      lines: [
        "r = 15\u00A0cm, t = 30\u00A0cm",
        "V = πr²t = 21206\u00A0cm³",
        "Ls = 2πrt = 2827\u00A0cm²",
        "Lp = 2πr(r + t) = 4241\u00A0cm²",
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
    formulas: [
      { label: "Volume", value: "V = (1/3)πr²t" },
      { label: "Garis Pelukis", value: "s = √(r² + t²)" },
      { label: "Luas Selimut", value: "Ls = πrs" },
      { label: "Luas Permukaan", value: "Lp = πr(r + s)" },
    ],
    defaultExample: {
      lines: [
        "r = 10\u00A0cm, t = 20\u00A0cm",
        "s = √(10² + 20²) = 22.36\u00A0cm",
        "V = (1/3)πr²t = 2094.40\u00A0cm³",
        "Ls = πrs = 702.48\u00A0cm²",
        "Lp = πr(r + s) = 1017.88\u00A0cm²",
      ],
    },
  },

  {
    key: "pyramid",
    title: "Limas",
    category: "sisi-datar",
    categoryLabel: "Sisi Datar",
    hasTop: false,
    lateralLabel: "Sisi Tegak",
    icon: TbPyramid,
    desc: "Bangun ruang sisi datar dengan alas persegi dan empat sisi tegak berbentuk segitiga yang bertemu di titik puncak.",
    initFn: initPyramid,
    formulas: [
      { label: "Volume", value: "V = (1/3) × s² × t" },
      { label: "Tinggi Sisi Tegak", value: "tₛ = √((s/2)² + t²)" },
      { label: "Luas Permukaan", value: "Lp = s² + 2 × s × tₛ" },
    ],
    defaultExample: {
      lines: [
        "s = 10\u00A0cm, t = 10\u00A0cm",
        "tₛ = √(5² + 10²) = 11.18\u00A0cm",
        "V = (1/3) × 10² × 10 = 333.33\u00A0cm³",
        "Lp = 10² + 2 × 10 × 11.18 = 323.61\u00A0cm²",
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
