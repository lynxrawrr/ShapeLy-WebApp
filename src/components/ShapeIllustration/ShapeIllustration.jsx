const BASE = "var(--geo-base, #2E66B5)";
const TOP = "var(--geo-top, #0F8C82)";
const LATERAL = "var(--geo-lateral, #D9822B)";
const EDGE = "var(--geo-edge, currentColor)";

export default function ShapeIllustration({ shapeKey, className = "" }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className={className}
      width={180}
      height={120}
    >
      {shapeKey === "cube" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Back hidden edges */}
          <line x1="90" y1="62" x2="90" y2="18" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="90" y1="62" x2="52" y2="84" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="90" y1="62" x2="128" y2="84" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />

          {/* Alas (Base) */}
          <polygon points="90,62 128,84 90,106 52,84" fill={BASE} fillOpacity="0.34" />
          {/* Sisi Tegak (Lateral) */}
          <polygon points="52,40 90,62 90,106 52,84" fill={LATERAL} fillOpacity="0.28" />
          <polygon points="128,40 90,62 90,106 128,84" fill={LATERAL} fillOpacity="0.38" />
          {/* Tutup (Top) */}
          <polygon points="90,18 128,40 90,62 52,40" fill={TOP} fillOpacity="0.34" />

          {/* Front & outer edges */}
          <polygon points="90,18 128,40 128,84 90,106 52,84 52,40" stroke={EDGE} strokeWidth="1.5" />
          <polyline points="52,40 90,62 128,40" stroke={EDGE} strokeWidth="1.5" />
          <line x1="90" y1="62" x2="90" y2="106" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}

      {shapeKey === "cuboid" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Back hidden edges */}
          <line x1="82" y1="60" x2="82" y2="28" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="82" y1="60" x2="36" y2="80" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="82" y1="60" x2="144" y2="80" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />

          {/* Alas (Base) */}
          <polygon points="82,60 144,80 98,100 36,80" fill={BASE} fillOpacity="0.34" />
          {/* Sisi Tegak (Lateral) */}
          <polygon points="36,48 98,68 98,100 36,80" fill={LATERAL} fillOpacity="0.28" />
          <polygon points="98,68 144,48 144,80 98,100" fill={LATERAL} fillOpacity="0.38" />
          {/* Tutup (Top) */}
          <polygon points="82,28 144,48 98,68 36,48" fill={TOP} fillOpacity="0.34" />

          {/* Outer & front edges */}
          <polygon points="82,28 144,48 144,80 98,100 36,80 36,48" stroke={EDGE} strokeWidth="1.5" />
          <polyline points="36,48 98,68 144,48" stroke={EDGE} strokeWidth="1.5" />
          <line x1="98" y1="68" x2="98" y2="100" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}

      {shapeKey === "cylinder" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Selimut body */}
          <path d="M54 30 V88 A36 13 0 0 0 126 88 V30 Z" fill={LATERAL} fillOpacity="0.28" />
          {/* Alas (Base) */}
          <ellipse cx="90" cy="88" rx="36" ry="13" fill={BASE} fillOpacity="0.34" />
          {/* Hidden back arc of base */}
          <path d="M54 88 A36 13 0 0 1 126 88" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          {/* Tutup (Top) */}
          <ellipse cx="90" cy="30" rx="36" ry="13" fill={TOP} fillOpacity="0.36" stroke={EDGE} strokeWidth="1.5" />
          {/* Vertical walls & front base arc */}
          <line x1="54" y1="30" x2="54" y2="88" stroke={EDGE} strokeWidth="1.5" />
          <line x1="126" y1="30" x2="126" y2="88" stroke={EDGE} strokeWidth="1.5" />
          <path d="M54 88 A36 13 0 0 0 126 88" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}

      {shapeKey === "cone" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Alas (Base) */}
          <ellipse cx="90" cy="90" rx="40" ry="14" fill={BASE} fillOpacity="0.34" />
          {/* Selimut (Lateral) */}
          <path d="M90 18 L50 90 A40 14 0 0 0 130 90 Z" fill={LATERAL} fillOpacity="0.3" />
          {/* Hidden back arc & axis height */}
          <path d="M50 90 A40 14 0 0 1 130 90" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="90" y1="18" x2="90" y2="90" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="90" y1="90" x2="130" y2="90" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          {/* Outer slant & front arc */}
          <polyline points="50,90 90,18 130,90" stroke={EDGE} strokeWidth="1.5" />
          <path d="M50 90 A40 14 0 0 0 130 90" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}

      {shapeKey === "pyramid" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Alas (Base) */}
          <polygon points="62,74 118,74 136,98 44,98" fill={BASE} fillOpacity="0.34" />
          {/* Sisi Tegak (Lateral) */}
          <polygon points="90,18 44,98 136,98" fill={LATERAL} fillOpacity="0.28" />
          <polygon points="90,18 118,74 136,98" fill={LATERAL} fillOpacity="0.38" />
          {/* Hidden back base edges & back ridge */}
          <polyline points="44,98 62,74 118,74" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="90" y1="18" x2="62" y2="74" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          {/* Front & outer edges */}
          <polyline points="44,98 90,18 136,98 44,98" stroke={EDGE} strokeWidth="1.5" />
          <line x1="90" y1="18" x2="118" y2="74" stroke={EDGE} strokeWidth="1.5" />
          <line x1="118" y1="74" x2="136" y2="98" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
