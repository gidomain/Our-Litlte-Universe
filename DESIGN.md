# DESIGN.md — Our Little Universe

Kontrak desain resmi untuk **Our Little Universe — For Cina, From Bewok** (perayaan ulang tahun ke-21 pada `22.12.2026`). Disintesis dari paket Google Stitch dengan perbaikan hasil audit produksi.

## 1. Visual Direction
- **Konsep:** A Little Universe Made of Us — film romantis interaktif & pameran fotografi privat, bukan ucapan ulang tahun generik.
- **Atmosfer:** Hangat dan taktil (Warm Ivory, Soft Champagne, Dusty Rose, Burgundy) pada Chapter 01–06, lalu bertransisi mulus menuju Deep Midnight & Soft Gold pada Chapter 07–08.

## 2. Color Tokens (Mapped 1:1 di `src/styles/globals.css`)
- **Brand Palette:** Warm Ivory `#F7F1E8`, Soft Champagne `#E8D8BC`, Muted Blush `#E8C9C7`, Dusty Rose `#C99498`, Burgundy `#713D4B`, Cocoa Brown `#604B46`, Deep Midnight `#211F2B`, Soft Gold `#D7B982`.
- **Light Surface Roles:** `light-surface` `#F7F1E8`, `light-surface-container-low` `#F3EADF`, `light-surface-container` `#EDE1D1`, `light-on-surface` `#3E2C28`, `light-on-surface-variant` `#604B46`, `light-primary` `#713D4B`.
- **Nocturnal Roles (Ch 07–08):** `dark-surface` `#211F2B`, `dark-surface-container` `#312E40`, `dark-on-surface` `#F7F1E8`, `dark-on-surface-variant` `#E8D8BC`, `dark-primary` `#E1C28B`.

## 3. Typography
- **Display & Headings:** `Cormorant Garamond` (editorial serif).
- **Body, Labels & Controls:** `Manrope` (clean sans-serif).
- **Personal Notes & Signatures:** `Caveat` (handwritten accent).

## 4. Motion & Viewport Guardrails (Audit Fixes)
- **Viewport Stability:** Semua scene full-screen wajib memakai `min-h-[100dvh]` / `h-[100dvh]` (dilarang memakai tinggi pixel kaku `1024px`).
- **Engine Ownership:** GSAP (`ScrollTrigger` + `ScrollToPlugin`) memegang scroll-scrub, pinned scenes, 5-layer parallax, dan auto-scroll. Motion for React memegang micro-interaction UI (amplop, tombol, modal, love notes) pada node terpisah.
- **No `scroll-smooth` on `<html>`:** Dihapus agar tidak melawan programmatic scroll GSAP.
- **Mobile Controls:** Kontrol cerita (Pause/Resume/Skip/Replay) dan Music Player digabung menjadi Compact Bottom Dock di mobile (`< 640px`) agar tidak hilang atau bertabrakan.
- **Reduced Motion:** Wajib mematuhi `prefers-reduced-motion: reduce` tanpa menghilangkan keterbacaan cerita.