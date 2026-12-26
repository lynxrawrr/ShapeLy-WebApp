# ShapeLy Design Direction: Swiss Tactile Geometry Lab

## Arah Visual

Instrumen belajar geometri 3D modern yang presisi, tenang, dan taktil. Antarmuka memakai netral studio yang tajam dan bebas ornamen agar model 3D akrilik berwarna (Alas, Tutup, Selimut / Sisi Tegak) menjadi fokus utama sejak detik pertama pengguna membuka halaman utama.

**Design Read:**
> Reading this as: Interactive 3D geometry learning instrument for students and teachers, in a Swiss Tactile Geometry Lab style, dial `ENERGY 2 / RHYTHM 2 / MOTION 1`.

### Dials

- **ENERGY: 2 (Balanced)** - Hidup melalui panggung 3D live dan warna semantik geometri, bukan dekorasi visual atau gradasi.
- **RHYTHM: 2 (Structured)** - Pembagian peran jelas antar halaman: `Home` sebagai panggung 3D Solid 1 viewport penuh, `Katalog` (`/shapes`) sebagai daftar visual SVG dan rumus, serta `Viewer` (`/shape/:key`) sebagai ruang kerja jaring-jaring dan material lengkap.
- **MOTION: 1 (Calm UI)** - Gerak fungsional hanya untuk interaksi 3D (auto-rotate idle yang berhenti saat disentuh dan animasi lipatan jaring-jaring) serta transisi hover/focus singkat.

---

## Palet Warna (Light Default + Dark Mode via CSS Variables di `src/styles/tokens.scss`)

### Light Mode (`:root`)

| Token | Nilai | Penggunaan |
|---|---|---|
| `--bg-app` | `#F5F5F4` | Background studio netral utama. |
| `--bg-panel` | `#FFFFFF` | Surface panel kontrol, kartu, dan panggung. |
| `--bg-secondary` | `#EAEAE8` | Surface sekunder untuk area rumus dan instrumen. |
| `--border-light` | `#E0E0DC` | Border halus `1px solid`. |
| `--border-medium` | `#C9C9C3` | Border kontrol dan state hover. |
| `--fg-primary` | `#111315` | Teks utama. |
| `--fg-secondary` | `#525760` | Teks sekunder dan keterangan. |
| `--accent` | `#1B4D89` | Editorial Blueprint untuk tombol primer, link aktif, dan slider. |
| `--accent-hover` | `#143B6B` | State hover aksen primer. |
| `--accent-fg` | `#FFFFFF` | Teks di atas `--accent` (lolos WCAG AA). |
| `--accent-soft` | `#E8EFF7` | Latar tipis state aktif lembut. |
| `--canvas-bg` | `#EFEFED` | Latar kanvas WebGL 3D. |
| `--canvas-grid-major` | `#D4D4CE` | Garis utama grid lantai Three.js. |
| `--canvas-grid-minor` | `#E5E5E0` | Garis minor grid lantai Three.js. |

### Dark Mode (`[data-theme="dark"]`)

| Token | Nilai | Penggunaan |
|---|---|---|
| `--bg-app` | `#0D0F12` | Background studio gelap utama. |
| `--bg-panel` | `#15181D` | Surface panel kontrol, kartu, dan panggung. |
| `--bg-secondary` | `#1D2128` | Surface sekunder untuk area rumus dan instrumen. |
| `--border-light` | `#252A33` | Border halus `1px solid`. |
| `--border-medium` | `#353C49` | Border kontrol dan state hover. |
| `--fg-primary` | `#F3F4F6` | Teks utama. |
| `--fg-secondary` | `#9CA3AF` | Teks sekunder dan keterangan. |
| `--accent` | `#7AB3EF` | Editorial Blueprint versi gelap. |
| `--accent-hover` | `#99C6F5` | State hover aksen mode gelap. |
| `--accent-fg` | `#0B121C` | Teks gelap di atas `#7AB3EF` (lolos WCAG AA R-25). |
| `--accent-soft` | `rgba(122, 179, 239, 0.14)` | Latar tipis state aktif lembut mode gelap. |
| `--canvas-bg` | `#111419` | Latar kanvas WebGL 3D mode gelap. |
| `--canvas-grid-major` | `#2A303B` | Garis utama grid lantai Three.js mode gelap. |
| `--canvas-grid-minor` | `#1D222A` | Garis minor grid lantai Three.js mode gelap. |

### Warna Semantik Material 3D (Konsisten di Semua Bangun Ruang)

| Peran Geometri | Warna | Penggunaan |
|---|---|---|
| Alas (Base) | `#2E66B5` | Sisi alas pada semua bangun ruang. |
| Tutup (Top) | `#0F8C82` | Sisi tutup atas (kubus, balok, tabung). |
| Selimut / Sisi Tegak (Lateral) | `#D9822B` | Sisi tegak atau selimut pada semua bangun ruang. |
| Garis Rusuk (Edges) | `#1E293B` (Light) / `#E2E8F0` (Dark) | Rusuk tegas agar batas tiap sisi terbaca jelas. |

*Catatan palet (R-29):* Tiga warna semantik di atas khusus untuk peran geometri pada model 3D, ilustrasi SVG teknis, dan legenda kecilnya. Antarmuka utama tetap disiplin memakai netral studio + 1 aksen Editorial Blueprint.

---

## Tipografi

| Peran | Font Stack | Weight | Alasan (R-06) |
|---|---|---|---|
| Display / Heading (`--font-display`) | `"Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif` | 500, 600, 700 | Memberi karakter instrumen laboratorium geometri modern yang presisi dengan tracking rapat (`-0.03em`) pada heading utama. |
| UI & Body (`--font-sans`) | `"Plus Jakarta Sans", system-ui, -apple-system, sans-serif` | 400, 500, 600, 700 | Keterbacaan tinggi untuk antarmuka berbahasa Indonesia dan teks penjelasan. |
| Angka & Rumus (`--font-mono`) | `"JetBrains Mono", ui-monospace, monospace` | 400, 500, 600 | Dengan `font-variant-numeric: tabular-nums` agar kolom angka dan notasi rumus sejajar saat berubah real-time. |

---

## Layout, Radius, Elevasi, dan Motif Identitas

- **Radius (R-11):** Panel besar dan panggung 3D `16px`, kartu/tombol/input `10px`, chip kategori dan badge nilai `6px`.
- **Elevasi (R-12):** Permukaan default datar dengan pemisah `1px solid var(--border-light)` dan kontras tonal studio. Shadow halus hanya dipakai pada elemen melayang (mobile drawer, `.info-label` anotasi 3D, dan kontrol aktif segmented).
- **Motif Identitas:** Bingkai instrumen 3D yang menyatu dengan panel kendali taktil, garis pemisah tipis (`1px solid var(--border-light)`), dan kode warna semantik (`#2E66B5` / `#0F8C82` / `#D9822B`).

---

## Guardrail Aksesibilitas & Performa

- Kontras warna memenuhi WCAG AA di Light Mode maupun Dark Mode (R-25).
- Navigasi keyboard penuh (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`), indikator fokus terlihat (`:focus-visible`, R-32), `aria-label` pada seluruh tombol ikon, `aria-pressed` pada kontrol toggle, dan menghormati `prefers-reduced-motion: reduce` (R-39).
- Minimum tap target `44px` pada kontrol mobile (R-03).
- Panggung 3D di halaman Home dimuat secara lazy (`React.lazy` + `Suspense`) dengan wadah berdimensi stabil untuk mencegah layout shift (R-40).
- Manajemen WebGL aman: `controls.dispose()`, `renderer.dispose()`, dan pembersihan geometry/material setiap kali berganti bangun ruang atau keluar halaman.

---

## Aturan Anti-Slop (Wajib)

- Bebas glow, blob, grid dekoratif di belakang teks, dan animasi float tanpa henti.
- Bebas eyebrow pill badge di atas H1 dan bebas kata italic berwarna pada H1.
- Bebas label pseudo-teknis dekoratif (penomoran gambar buatan), tanda siku sudut, maupun angka biru monospace `01/02/03`.
- `.calcBox` memakai border penuh halus (`1px solid var(--border-light)`) dengan header label `"Contoh Hitungan"` (Keputusan Konflik R-37 Opsi B).
- Bebas karakter em dash di seluruh copy UI dan metadata (R-02).
