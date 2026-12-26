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

      {shapeKey === "triangular-prism" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Alas (Base) */}
          <polygon points="48,96 132,96 96,74" fill={BASE} fillOpacity="0.34" />
          {/* Sisi Tegak (Lateral) */}
          <polygon points="48,44 96,22 96,74 48,96" fill={LATERAL} fillOpacity="0.24" />
          <polygon points="48,44 132,44 132,96 48,96" fill={LATERAL} fillOpacity="0.34" />
          {/* Tutup (Top) */}
          <polygon points="48,44 132,44 96,22" fill={TOP} fillOpacity="0.36" />
          {/* Hidden back edges */}
          <line x1="96" y1="22" x2="96" y2="74" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <polyline points="48,96 96,74 132,96" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          {/* Front & outer edges */}
          <polygon points="48,44 132,44 96,22" stroke={EDGE} strokeWidth="1.5" />
          <line x1="48" y1="44" x2="48" y2="96" stroke={EDGE} strokeWidth="1.5" />
          <line x1="132" y1="44" x2="132" y2="96" stroke={EDGE} strokeWidth="1.5" />
          <line x1="48" y1="96" x2="132" y2="96" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}

      {shapeKey === "triangular-pyramid" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Alas (Base) */}
          <polygon points="46,96 134,96 102,72" fill={BASE} fillOpacity="0.34" />
          {/* Sisi Tegak (Lateral) */}
          <polygon points="90,18 46,96 134,96" fill={LATERAL} fillOpacity="0.28" />
          <polygon points="90,18 102,72 134,96" fill={LATERAL} fillOpacity="0.38" />
          {/* Hidden back edges */}
          <polyline points="46,96 102,72 134,96" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          <line x1="90" y1="18" x2="102" y2="72" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          {/* Front & outer edges */}
          <polygon points="90,18 46,96 134,96" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}

      {shapeKey === "sphere" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Outer surface (Permukaan) */}
          <circle cx="90" cy="60" r="44" fill={LATERAL} fillOpacity="0.26" />
          {/* Cross-section ellipse (Penampang) */}
          <ellipse cx="90" cy="60" rx="44" ry="15" fill={BASE} fillOpacity="0.34" />
          {/* Hidden back equator arc */}
          <path d="M46 60 A44 15 0 0 1 134 60" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.45" />
          {/* Front equator arc */}
          <path d="M46 60 A44 15 0 0 0 134 60" stroke={EDGE} strokeWidth="1.5" />
          {/* Radius & center dot */}
          <line x1="90" y1="60" x2="134" y2="60" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.7" />
          <circle cx="90" cy="60" r="2.5" fill={EDGE} />
          {/* Outer silhouette */}
          <circle cx="90" cy="60" r="44" stroke={EDGE} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
