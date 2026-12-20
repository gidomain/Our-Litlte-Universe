# Asset Manifest — Our Little Universe

Status jujur seluruh aset proyek per 2026-12-20. **Jangan** ubah status ke `Ready` sebelum file benar-benar ada dan lolos uji browser.

## 1. Karakter Utama (Hybrid 2.5D Tanpa Bingkai)

```text
Character Juan:
Format: Transparent 2D image (CHAR_MALE_GOTHIC_01.webp)
Rendering: 2D character sprite in 3D scene (tanpa bingkai)
Animation: Transform-based (breathing, bob, sway, approach, staging)
Skeleton: Not available
GLB: Not available (hasGlb: false)

Character Cina:
Format: Transparent 2D image (CHAR_FEMALE_GOTHIC_01.webp)
Rendering: 2D character sprite in 3D scene (tanpa bingkai)
Animation: Transform-based (breathing, bob, sway, approach, staging)
Skeleton: Not available
GLB: Not available (hasGlb: false)
```

| Aset | Path Target | Format | Fungsi | Status |
| --- | --- | --- | --- | --- |
| Juan (3D Rig) | `public/assets/characters/juan.glb` | GLB | Model 3D opsional masa depan | **NOT AVAILABLE** (`hasGlb: false`) |
| Cina (3D Rig) | `public/assets/characters/cina.glb` | GLB | Model 3D opsional masa depan | **NOT AVAILABLE** (`hasGlb: false`) |
| Juan & Cina Aktif | `public/assets-opt/characters/{male,female}/CHAR_*_GOTHIC_01.webp` | WebP transparan | Avatar 2.5D tanpa bingkai di dalam dunia 3D | **Ready** |
| Couple Accents | `public/assets-opt/characters/couple/*.webp` | WebP transparan | Avatar 2.5D pendamping tanpa bingkai di tiap bab | **Ready** |
| Original PNG Karakter | `public/assets/characters/{male,female,couple}/*.png` | PNG (arsip asli) | Sumber resolusi tinggi | **Ready** (tidak dimuat langsung oleh runtime) |

### Spesifikasi Model GLB yang Dibutuhkan
- **Skala & Orientasi:** `1 unit = 1 meter`, menghadap sumbu **`+Z`**, kaki menapak `Y = 0` (origin di tengah bawah).
- **Rig:** Humanoid skeleton ter-rig dengan skin weight bersih, material PBR (roughness/metalness), UV rapi.
- **Nama Animation Clip yang didukung `src/world/characters.ts`:**
  - `idle`, `idle_variation`
  - `walk`, `walk_forward`
  - `wave`
  - `approach`
  - `hug_start`, `hug_hold`
- Clip yang belum ada di dalam GLB akan dilewati tanpa error (tidak dipalsukan). Begitu `juan.glb` / `cina.glb` diletakkan di `public/assets/characters/`, `CharacterController` otomatis mengganti placeholder 3D.

## 2. Dunia, Latar, & Dekorasi

| Aset | Path | Format | Fungsi | Status |
| --- | --- | --- | --- | --- |
| Sky & Lighting | Procedural Three.js (`src/world/environment.ts`) | WebGL Shader + Lights | Skydome gradien, kabut dinamis, jalur bercahaya, partikel instanced | **Ready** |
| Opening Fluffy Assets | `public/assets-opt/fluffy/*.webp` | WebP | Latar awan pembuka, amplop tertutup/terbuka, charm hati | **Ready** |
| Keyframes | `public/assets-opt/keyframes/*.webp` | WebP (≤1920 px) | Latar fallback 2D (no-WebGL) | **Ready** |
| Props Dekorasi | `public/assets-opt/props/*.webp` | WebP (≤800 px) | Balon, kado, kue, konfeti, portal, kristal, orbs di ruang 3D | **Ready** |

## 3. Foto Storytelling

| Aset | Path | Format | Fungsi | Status |
| --- | --- | --- | --- | --- |
| Photo Collection | `public/images/placeholders/image_1..6.webp` | WebP | Bingkai foto 3D (`src/world/photos.ts`) di sepanjang jalur dunia | **Placeholder Ready** (ganti di `src/content/assets.ts` saat foto asli siap) |

## 4. Media & Aset Arsip Lainnya

| Aset | Path | Status |
| --- | --- | --- |
| Audio latar | `public/audio/our-story.mp3` | Ready (belum disambungkan ke HUD baru) |
| Video checkpoint | `public/videos/checkpoint-{portal,birthday,final-light}.mp4` | Ready (belum disambungkan ke dunia 3D baru) |
| Environment GLB | `public/assets/environments/*.glb` | **Pending** (saat ini memakai lingkungan 3D prosedural) |
| Arsip aset quantum lama | `public/assets/{backgrounds,birthday,decorative,quantum}/` | Ready (dipertahankan sesuai kebijakan user assets) |

## 5. Regenerasi Aset WebP Ringan

```bash
node scripts/optimize-assets.mjs
```

Skrip ini mengubah PNG/JPG aktif di `public/assets/` dan `public/images/fluffy/` menjadi turunan WebP di `public/assets-opt/` (258,3 MB → 3,8 MB, hemat 98,5%) tanpa menghapus file asli.
