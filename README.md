# ShapeLy | Visualisasi 3D Bangun Ruang Interaktif

Aplikasi web edukasi berbasis React dan Three.js untuk membantu siswa dan pengajar memahami bangun ruang secara nyata. Pengguna dapat memutar model 3D langsung di browser, membentangkan jaring-jaring dari `0%` hingga `100%`, mengubah dimensi tiap rusuk, menghitung volume dan luas permukaan beserta konversi Liter, serta berlatih lewat kuis prosedural interaktif.

**Live Demo:** https://shapely-brm.vercel.app/

---

## Preview

<table>
  <tr>
    <td align="center" width="50%">
      <img src="public/previews/home.png" alt="Beranda ShapeLy full-bleed split dengan Kubus 3D interaktif" width="100%" />
      <br /><sub><strong>Beranda</strong> (Full-bleed split dengan Kubus 3D)</sub>
    </td>
    <td align="center" width="50%">
      <img src="public/previews/viewer-cube.png" alt="Viewer 3D Kubus mode Akrilik" width="100%" />
      <br /><sub><strong>Viewer 3D</strong> (Jaring-jaring, Dimensi, Material & Rumus)</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="public/previews/shape.png" alt="Katalog 8 bangun ruang" width="100%" />
      <br /><sub><strong>Katalog</strong> (Grid 4x2 dengan filter kategori)</sub>
    </td>
    <td align="center" width="50%">
      <img src="public/previews/calculator.png" alt="Kalkulator Bangun Ruang dengan dropdown taktil" width="100%" />
      <br /><sub><strong>Kalkulator</strong> (Dropdown taktil, Hitung Normal/Balik & Konversi Liter)</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="public/previews/quiz.png" alt="Halaman Latihan dan Kuis Interaktif" width="100%" />
      <br /><sub><strong>Latihan</strong> (Kuis prosedural 3D & konsep)</sub>
    </td>
    <td align="center" width="50%">
      <img src="public/previews/about.png" alt="Halaman Tentang ShapeLy" width="100%" />
      <br /><sub><strong>Tentang</strong> (Cerita & pendekatan visual)</sub>
    </td>
  </tr>
</table>

---

## Fitur Utama

### 1. Viewer 3D Interaktif (`/shape/:key`)

- **Kontrol kamera penuh:** putar, zoom (`+`/`-`), reset kamera, dan mode layar penuh (`Fullscreen`).
- **Jaring-jaring kontinu `0%` sampai `100%`:** slider halus dan tombol cepat *Lipat* / *Buka* (untuk Bola menggunakan mode *Irisan Bola* dengan tombol *Tutup* / *Belah*).
- **Input dimensi individual (`cm`):** ubah rusuk, panjang, lebar, tinggi, atau jari-jari secara langsung; geometri 3D, engsel lipatan, dan contoh hitungan (format `id-ID` koma desimal) ikut diperbarui real-time.
- **3 Mode Material:** *Akrilik* (semi-transparan berwarna), *Solid* (matte), dan *Wireframe*.
- **Highlight Formula & Dimensi ke 3D:** hover, fokus keyboard, atau klik kartu rumus dan slider dimensi untuk menyorot bidang atau garis ukur terkait langsung pada model 3D.
- **Anotasi Unsur (`Tampilkan Info`):** titik pin 3D presisi yang menempel tepat pada unsur bangun ruang (alas, tutup, rusuk, jari-jari, garis pelukis, tinggi sisi tegak).

### 2. Kalkulator Bangun Ruang (`/calculator`)

- Pemilih **dropdown taktil** di panel kiri yang dikelompokkan (`Sisi Datar` & `Sisi Lengkung`) dengan dukungan navigasi keyboard penuh.
- Mendukung input angka bebas (desimal titik `.` maupun koma `,`) dengan validasi positif dan batas hitung aman.
- **Satuan panjang:** `mm`, `cm`, `dm`, `m` dengan konversi volume otomatis ke **Liter (`L` / `dm³`)**, `cm³`, dan `m³`.
- **Pilihan nilai π:** `22/7`, `3,14`, dan `π eksak` untuk Tabung, Kerucut, dan Bola.
- **Dua mode hitung:** *Hitung Normal* (dimensi ke volume/luas) dan *Cari Dimensi* (hitung balik dari volume, luas selimut, atau luas permukaan untuk seluruh 8 bangun).
- Panel kanan terpadu berisi ringkasan hasil, konversi volume, dan langkah pengerjaan (*Rumus*, *Substitusi*, *Hasil*) dengan tombol **Salin Hasil**.

### 3. Latihan & Kuis Interaktif (`/quiz`)

- Generator soal prosedural acak untuk seluruh 8 bangun ruang lengkap dengan indikator cakupan topik dinamis di layar pengaturan.
- 3 tipe soal: **Tebak Jaring-Jaring 3D** (otomatis melipat dari `100%` ke `0%` setelah dijawab sebagai pembuktian), **Hitung Rumus**, dan **Konsep & Unsur**.
- Progress bar tersegmentasi per soal, dukungan shortcut keyboard (`A-D` atau `1-4` untuk menjawab, `Enter` untuk lanjut), pembahasan instan, serta ringkasan hasil dengan toggle *Lihat pembahasan* / *Tutup pembahasan* per soal.

### 4. Sistem Desain & Aksesibilitas

- Arah visual **Swiss Tactile Geometry Lab** dengan aksen **Mineral Teal** (`#0D7A71` Light / `#2DD4BF` Dark) dan kode warna semantik konsisten (`#2E66B5` Alas, `#0F8C82` Tutup, `#D9822B` Selimut / Sisi Tegak).
- **Light & Dark Mode** persisten melalui switch toggle fisik di Navbar (`localStorage`).
- Navigasi keyboard penuh (`:focus-visible`), `aria-label`, dan menghormati `prefers-reduced-motion`.

---

## Bangun Ruang yang Tersedia (8 Bangun)


| Kategori              | Bangun Ruang    | Route                       |
| ----------------------- | ----------------- | ----------------------------- |
| **Sisi Datar (5)**    | Kubus           | `/shape/cube`               |
|                       | Balok           | `/shape/cuboid`             |
|                       | Prisma Segitiga | `/shape/triangular-prism`   |
|                       | Limas Persegi   | `/shape/pyramid`            |
|                       | Limas Segitiga  | `/shape/triangular-pyramid` |
| **Sisi Lengkung (3)** | Tabung          | `/shape/cylinder`           |
|                       | Kerucut         | `/shape/cone`               |
|                       | Bola            | `/shape/sphere`             |

---

## Routes

- `/` : Beranda full-bleed split dengan Kubus 3D interaktif yang menyatu ke latar halaman
- `/shapes` : Katalog bangun ruang (grid 4x2 dengan filter kategori)
- `/calculator` : Kalkulator bangun ruang (Hitung Normal & Cari Dimensi)
- `/quiz` : Latihan & kuis interaktif
- `/about` : Tentang ShapeLy
- `/shape/:key` : Viewer 3D interaktif per bangun ruang
- `/*` : Halaman 404 dengan ilustrasi geometri SVG khusus

---

## Tech Stack

- **React 19** & **Vite 7**
- **React Router DOM 7** (code-splitting `React.lazy` + `Suspense`)
- **Three.js** (WebGL rendering, `OrbitControls`, parametric unfolding & `Box3` grounding)
- **Sass / SCSS Modules** + CSS Custom Properties (`tokens.scss`)
- **react-icons** & **Framer Motion**
- **ESLint**

---

## Dokumentasi Internal

Dokumen desain dan catatan pengerjaan disimpan di folder [`docs/`](./docs):

- [docs/DESIGN.md](./docs/DESIGN.md) : spesifikasi arah desain, palet warna, tipografi, dan guardrail anti-slop.
- [docs/ROADMAP.md](./docs/ROADMAP.md) : checklist dan riwayat tahapan pengembangan.

---

## Struktur Project

```txt
ShapeLy-WebApp/
├── docs/
│   ├── DESIGN.md
│   └── ROADMAP.md
├── public/
│   ├── favicon-shapely.png
│   └── previews/
│       ├── about.png
│       ├── calculator.png
│       ├── home.png
│       ├── quiz.png
│       ├── shape.png
│       └── viewer-cube.png
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   ├── shapes.config.js
│   │   └── ThemeContext.jsx
│   ├── components/
│   │   ├── Footer/
│   │   ├── HeroStage3D/
│   │   ├── Navbar/
│   │   ├── QuizStage3D/
│   │   └── ShapeIllustration/
│   ├── hooks/
│   │   ├── useBodyScrollLock.js
│   │   ├── useHideOnScrollMotion.js
│   │   ├── useIsDesktop.js
│   │   └── useTheme.js
│   ├── pages/
│   │   ├── About/
│   │   ├── Calculator/
│   │   ├── Home/
│   │   ├── NotFound/
│   │   ├── Quiz/
│   │   ├── Shapes/
│   │   └── ShapeViewer/
│   ├── shapes/
│   │   ├── shared/shapeAppearance.js
│   │   ├── cone/
│   │   ├── cube/
│   │   ├── cuboid/
│   │   ├── cylinder/
│   │   ├── pyramid/
│   │   ├── sphere/
│   │   ├── triangular-prism/
│   │   └── triangular-pyramid/
│   ├── styles/
│   │   ├── globals.scss
│   │   └── tokens.scss
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── README.md
├── vercel.json
└── vite.config.js
```

---

## Menjalankan di Lokal

1. Clone repository:
   ```bash
   git clone https://github.com/lynxrawrr/shapely.git
   cd shapely
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Jalankan development server:
   ```bash
   npm run dev
   ```
4. Build dan lint produksi:
   ```bash
   npm run lint
   npm run build
   ```
