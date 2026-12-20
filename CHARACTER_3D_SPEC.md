# Spesifikasi & Paket Referensi Karakter 3D (`.glb`)

Status audit lingkungan: **tidak ada `blender`, `gltf-transform`, atau source mesh 3D** yang tersedia secara lokal. Hanya tersedia gambar 2D transparan tampak depan. Dokumen ini menjadi panduan produksi `juan.glb` dan `cina.glb` di tool eksternal.

## 1. Hasil Audit Aset Sumber

| Aset | Sumber Asli | WebP Ringan | Alpha | Bagian Terlihat | Bagian Perlu Direkonstruksi | Status 3D |
| --- | --- | --- | --- | --- | --- | --- |
| `CHAR_MALE_GOTHIC_01` | `public/assets/characters/male/CHAR_MALE_GOTHIC_01.png` (`1728×2304`, 7,59 MB) | `public/assets-opt/characters/male/CHAR_MALE_GOTHIC_01.webp` (`768×1024`, 77 KB) | Ya | Topi salib berduri + api cyan, rambut hitam, mata cyan bercahaya, hoodie hitam motif salib, rantai pinggang, celana cargo, sepatu hitam | Tampak belakang hoodie, bagian belakang topi & rambut, sambungan bahu belakang, sisi samping celana/sepatu | **2D only** (belum ada mesh/rig) |
| `CHAR_FEMALE_GOTHIC_01` | `public/assets/characters/female/CHAR_FEMALE_GOTHIC_01.png` (`1728×2304`, 5,07 MB) | `public/assets-opt/characters/female/CHAR_FEMALE_GOTHIC_01.webp` (`768×1024`, 90 KB) | Ya | Topi salib berduri + api cyan, rambut panjang hitam, mata cyan bercahaya, korset kulit, rok lipit + rantai, stocking jaring, boots hitam | Tampak belakang rambut panjang, punggung korset, belakang rok & rantai, sisi boots | **2D only** (belum ada mesh/rig) |

## 2. Target Output & Kontrak Engine

```text
public/assets/characters/
├── juan.glb
└── cina.glb
```

- **Skala & Orientasi:** `1 unit = 1 meter`, menghadap sumbu **`+Z`**, telapak kaki menapak **`Y = 0`**, origin tepat di tengah bawah.
- **Tinggi target:** `~1.7–1.85 m` (engine akan menyamakan kedua karakter dengan proporsi `juan` sedikit lebih tinggi bila diperlukan).
- **Material:** PBR (`MeshStandardMaterial`), tekstur albedo/roughness/normal max `2048×2048` (emissive cyan pada mata dan api kepala).
- **Kompresi opsional:** Draco atau Meshopt untuk geometry (target `< 8 MB` per GLB).

## 3. Skeleton & Animation Clips

Gunakan humanoid rig standar (compatible Mixamo / Roblox R15 / Blender Rigify) dengan nama clip (huruf kecil) yang sudah dikenali `src/world/characters.ts`:

- `idle`, `idle_variation`
- `walk`, `walk_forward`
- `run`
- `turn_left`, `turn_right`
- `wave`
- `approach`
- `look_at`
- `celebrate`
- `hug_start`, `hug_hold`, `hug_release`

> Catatan: Clip yang belum ada di file `.glb` akan dilewati tanpa error. Sistem tidak memalsukan clip.

## 4. Pipeline Produksi yang Direkomendasikan

1. **Opsi A (terbaik bila avatar Roblox asli tersedia):**
   Export rig dari **Roblox Studio** (`.obj`/`.fbx`) → rapikan UV, material, & emissive cyan di **Blender** → auto-rig/animasi di **Mixamo** → *Export glTF 2.0 (`.glb`)*.
2. **Opsi B (dari gambar PNG yang ada):**
   Unggah `CHAR_MALE_GOTHIC_01.png` dan `CHAR_FEMALE_GOTHIC_01.png` ke tool image-to-3D (Meshy / Tripo3D / Rodin) → perbaiki sisi belakang/rambut/rantai di **Blender** → rig & rekam clip di **Mixamo** → *Export glTF 2.0 (`.glb`)*.
3. **Integrasi ke proyek:**
   Salin kedua file ke `public/assets/characters/` → ubah `hasGlb: true` di `src/content/assets.ts` → jalankan `npm run build` dan `node .audit/test-3d-world.mjs`.

## 5. Spesifikasi Interaksi Pelukan (`hug`)

- **Jarak pra-interaksi:** `1.3–1.5 m` (sejajar sumbu X).
- **Jarak saat `hug_hold`:** disesuaikan dari lebar bahu/torso model akhir (target `0.65–0.85 m` agar dada & tangan menempel tanpa mesh intersection).
- **Rotasi:** Juan menghadap `+65°..+75°` ke Cina, Cina `-65°..-75°` ke Juan.
- **Transisi:** `fadeIn/fadeOut` `0.35 s` antar-clip.
