# ShapeLy Roadmap & Checklist Eksekusi

Acuan visual: [DESIGN.md](./DESIGN.md) (`Modern Textbook Editorial + Tactile Acrylic Geometry`).

---

## Checklist Fase 1 (Aktif)

### Tahap 1.1: Fondasi Token, Tipografi, dan Sistem Tema (Light/Dark)

- [x] `index.html`: Muat Google Fonts (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`), hapus em dash pada meta Twitter title, tambah skrip inisialisasi tema anti-FOUC.
- [x] `src/app/ThemeContext.jsx` & `src/hooks/useTheme.js` (baru): Provider & hook tema (`light` default, `dark` opsional) persisten via `localStorage` (`shapely-theme`) yang menyetel atribut `data-theme` pada `<html>`.
- [x] `src/styles/tokens.scss` & `src/styles/globals.scss`: Implementasi penuh variabel warna Light & Dark, tipografi, radius, focus ring (`:focus-visible`), `cursor: pointer` / `not-allowed`, `prefers-reduced-motion`, dan `.info-label` tema-aware.
- [x] `src/app/App.jsx` & `src/main.jsx`: Bungkus aplikasi dengan `ThemeProvider`, rapikan transisi halaman agar menghormati `prefers-reduced-motion`.
- [x] `src/components/Navbar/Navbar.jsx` & `Navbar.module.scss`: Styling editorial hangat, tombol Theme Toggle (`aria-label`, ikon matahari/bulan), tutup mobile menu dengan tombol `Escape` dan `aria-expanded`.
- [x] `src/components/Footer/Footer.jsx` & `Footer.module.scss`: Refactor visual editorial yang konsisten di Light & Dark mode.

### Tahap 1.2: Redesign Halaman Editorial (`Home`, `Shapes`, `About`, `NotFound`)

- [x] `src/pages/Home/Home.jsx` & `Home.module.scss`: Hapus `.gridPattern`, `.glowSpot`, `.blob`, dan `@keyframes float`; pangkas redundansi 3 MetaCards / 3 ProblemCards / 3 FeatureCards menjadi struktur editorial asimetris (Hero 2 kolom + ringkasan nilai inti + daftar bernomor alur belajar + katalog bangun ruang + CTA ringkas); tambahkan `width`/`height` & `fetchpriority="high"` pada gambar hero; CTA spesifik tanpa panah dekoratif berulang.
- [x] `src/pages/Shapes/Shapes.jsx` & `Shapes.module.scss`: Hapus eyebrow pill `SHAPELY`; tata katalog bangun ruang bergaya indeks buku ajar dengan pratinjau rumus dan kategori sisi datar/lengkung.
- [x] `src/pages/About/About.jsx` & `About.module.scss`: Hapus eyebrow pill `TENTANG SHAPELY`; ringkas bagian berulang (Solusi/Fitur/Kesimpulan) menjadi narasi editorial 2 kolom + langkah pendekatan + arsip prototipe Geo3D.
- [x] `src/pages/NotFound/NotFound.jsx` & `NotFound.module.scss`: Sesuaikan token Light/Dark dan tipografi editorial agar bebas bug di kedua tema.

### Tahap 1.3: Sistem Material 3D Bersama & Update 5 Bangun Ruang Three.js

- [x] `src/shapes/shared/shapeAppearance.js` (baru): Utilitas palet semantik 3D (Base `#3B82F6`, Top `#14B8A6`, Lateral `#F59E0B`, Edges Light `#1E293B` / Dark `#E2E8F0`), 3 mode material (`acrylic`, `solid`, `wireframe`), helper tema kanvas/grid Light & Dark, dan `ResizeObserver` untuk responsif penuh saat fullscreen.
- [x] `src/shapes/cube/initCube.js`: Pewarnaan peran sisi (bottom = Base, top = Top, lateral = Lateral), dukungan `setProgress(0..1)` kontinu + callback `onProgressChange`, `setMaterialMode`, dan `setTheme`.
- [x] `src/shapes/cuboid/initCuboid.js`: Sama untuk Balok (tanpa merusak logika pivot lipatan).
- [x] `src/shapes/cone/initCone.js`: Sama untuk Kerucut (alas = Base, selimut/sektor = Lateral).
- [x] `src/shapes/cylinder/initCylinder.js`: Sama untuk Tabung (alas = Base, tutup = Top, selimut = Lateral).
- [x] `src/shapes/pyramid/initPyramid.js`: Sama untuk Limas (alas = Base, 4 sisi segitiga = Lateral).

### Tahap 1.4: Redesign & Upgrade UX Viewer (`ShapeViewerPage`)

- [x] `src/pages/ShapeViewer/ShapeViewerPage.jsx` & `ShapeViewerPage.module.scss`:
  - Slider kontinu **Jaring-Jaring (0% sampai 100%)** (`<input type="range">`) dengan readout persentase tabular + tombol cepat *Lipat* dan *Buka*.
  - Switcher **Mode Material 3D** (*Akrilik*, *Solid*, *Wireframe*) + legenda warna semantik (Alas, Tutup, Selimut).
  - Perbaikan tombol `Toggle Info`: indikator state aktif (`aria-pressed`), otomatis `disabled` saat `progress > 0` disertai teks penjelas *"Lipat kembali bangun untuk melihat info unsur"*.
  - Tombol **Fullscreen** pada area kanvas 3D (Fullscreen API + status keluar/masuk + resize canvas otomatis).
  - Tambah `aria-label` lengkap pada seluruh tombol ikon (`+`, `-`, Reset Kamera, Fullscreen, Prev/Next, Theme) dan pastikan tap target minimal 44px di mobile.
  - Ubah `.calcBox` dari kotak terminal hitam menjadi kartu catatan matematika editorial dengan border penuh halus (`1px solid var(--border-light)`) dan header label `"Contoh Hitungan"` (keputusan R-37 Opsi B).
  - Perbaiki akses `apiRef.current` di event handler agar tidak stale, dan sinkronkan perubahan tema ke scene Three.js secara live.

### Tahap 1.5: Verifikasi, Audit Delivery Gate & Build

- [x] `src/components/HeroStage3D/HeroStage3D.jsx` (ditarik maju dari Fase 2): Hero 3D interaktif live di halaman `Home` dengan `React.lazy` + `Suspense`, auto-rotate idle yang berhenti saat disentuh, 5 tab bangun ruang, dan cleanup WebGL aman.
- [x] Jalankan `npm run lint` dan `npm run build` tanpa error atau warning kritis.
- [x] Verifikasi di browser (click-through semua kontrol interaktif, 5 bangun ruang, Light & Dark mode, breakpoint mobile `390×844` & desktop `1280×720`/`1440×900`, navigasi keyboard `Tab`/`Enter`/`Escape`, console bersih).
- [x] Lengkapi laporan **Delivery Gate** anti-slop (Full Report) dan centang seluruh item Fase 1.

### Quick Cleanup Pra-Fase 2 (Selesai)

- [x] **Balok (`initCuboid.js`) di progres tengah:** Penyesuaian `polygonOffset` (`0.5/0.5`), `gridHelper.renderOrder = -1`, `updateMatrixWorld(true)` pasca-rotasi, dan offset grounding `0.04` agar `min.y` selalu aman di atas grid pada `0%`, `25%`, `50%`, `75%`, dan `100%` (termasuk saat `Ukuran +/-` diubah).
- [x] **Kerucut (`initCone.js`) di progres 100% Solid:** Offset grounding dinaikkan ke `0.05` bersama penyesuaian `polygonOffset` agar garis grid lantai tidak tembus samar ke permukaan Solid datar.
- [x] **Hapus aset lama:** `src/assets/home/hero.webp` dihapus bersih tanpa referensi tersisa di `src/` maupun `index.html`.

---

## Checklist Fase 2

- [x] Input dimensi individual (`p/l/t`, `r/t`, `s`) dengan pembaruan pivot lipatan jaring-jaring dinamis (Fase 2.1).
- [x] Formula-to-3D & Dimensi-to-3D highlight: hover/fokus/klik kartu rumus dan slider dimensi menyorot bidang atau garis ukur terkait pada model 3D across `Akrilik`/`Solid`/`Wireframe` di Light & Dark mode (Fase 2.2).
- [x] Hero 3D interaktif di halaman `Home` dengan lazy loading (dipindahkan dan diselesaikan pada Fase 1 sebagai bagian dari upgrade Swiss Tactile Geometry Lab).
- [ ] Mode Kuis / Latihan interaktif (hitung volume/luas permukaan & tebak bangun dari jaring-jaring).
- [x] Penambahan bangun ruang baru: Prisma Segitiga, Limas Segitiga, dan Bola (dengan perlakuan khusus tanpa jaring-jaring) (Fase 2.3).
