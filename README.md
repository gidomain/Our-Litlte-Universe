# Our Little Universe — Untuk Cina, Dari Juan

Pengalaman web sinematik 3D ulang tahun ke-21 untuk **Natalia Diana Christy (Cina)** dari **Juan** · **22.12.2026**.

## Menjalankan

```bash
npm install
npm run dev                  # dev server
npm run build                # tsc -b + vite build + clean-dist
npm run preview              # pratinjau build produksi
node scripts/optimize-assets.mjs  # regenerasi turunan WebP ringan (opsional)
node .audit/test-3d-world.mjs     # uji browser nyata (Edge headless + Playwright)
```

## Arsitektur

1. **Opening (`src/components/Opening.tsx`)** — amplop bulu tertutup → animasi terbuka → modal surat ucapan.
2. **Dunia 3D Terhubung (`src/world/`)** — dibangun dengan **Three.js murni** (tanpa dependency ekstra):
   - `World.ts`: renderer WebGL, DPR cap, adaptive quality, fallback non-WebGL, pause saat tab tersembunyi, cleanup `dispose()`.
   - `camera.ts`: jalur kamera `CatmullRomCurve3` melewati 9 stasiun bab dengan damping, breathing, pointer parallax (desktop), dan `prefers-reduced-motion`.
   - `environment.ts`: skydome gradien shader, kabut & pencahayaan yang berubah per bab, jalur bercahaya, pulau stasiun, dan partikel bintang/kelopak **instanced**.
   - `characters.ts`: `CharacterController` otomatis memuat `public/assets/characters/{juan,cina}.glb` bila tersedia; sementara menggunakan **placeholder 3D bersendi** dari `src/render/character.ts` dengan animasi prosedural (`wave`, `walk`, `approach`, `hug`, `celebrate`, `idle`) dan kartu portrait referensi asli.
   - `photos.ts`: bingkai foto 3D yang mengapung di koridor antar-bab.
   - `props.ts`: dekorasi ulang tahun sebagai sprite di kedalaman `Z` nyata, di-lazy-load per bab (N±1).
3. **HUD & Navigasi (`src/components/FilmHud.tsx`, `src/App.tsx`)** — scroll container native, progress bar GPU, tipografi teranimasi, auto-play, titik bab, serta navigasi keyboard (`Arrow`, `PageUp/PageDown`, `Home`, `End`, `Space`).

## Kontrol

- Scroll / trackpad / swipe sentuh untuk menggerakkan kamera sepanjang 9 bab.
- Keyboard: `←/↑/PageUp` (mundur), `→/↓/PageDown` (maju), `Home`/`End` (awal/akhir), `Space` (auto-play).
- Pointer parallax aktif di desktop dan otomatis nonaktif di mobile / `prefers-reduced-motion`.

## Status Aset

Lihat [`ASSET_MANIFEST.md`](ASSET_MANIFEST.md) untuk daftar lengkap aset `Ready`, `Pending`, dan spesifikasi model `.glb` untuk karakter Juan & Cina.
