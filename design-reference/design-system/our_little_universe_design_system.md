---
name: "Our Little Universe"
description: "An intimate, cinematic editorial design system for a personal digital birthday keepsake — pairing warm ivory, soft champagne, dusty rose, and burgundy with deep midnight chapters."
---

## Overview

**Our Little Universe** is a bespoke, timeless digital keepsake designed for Natalia Diana Christy ("Cina") from Nugi Anugrah ("Bewok"). Rather than a generic celebration page or wedding template, it feels like an intimate romantic film and private photography exhibition.

The aesthetic blends **luxury editorial minimalism** with **tactile paper-and-ink warmth**: generous negative space, oversized poetic serif headlines, subtle film grain, layered botanical depth, and dramatic atmospheric shifts from sun-warmed ivory to starlit midnight. Every interaction is unhurried, deliberate, and emotionally resonant.

## Colors

The palette anchors on **Warm Ivory** (`#F7F1E8`) and **Soft Champagne** (`#E8D8BC`) as tactile paper grounds, paired with **Burgundy** (`#713D4B`) for primary actions and important editorial typography, **Cocoa Brown** (`#604B46`) for readable body copy, and **Dusty Rose** (`#C99498`) / **Muted Blush** (`#E8C9C7`) for romantic accents. For nocturnal chapters (*A Wish For You* and *The Final Letter*), the canvas shifts to **Deep Midnight** (`#211F2B`) illuminated by **Soft Gold** (`#D7B982`).

- **Primary (Burgundy):** Carries primary CTAs, chapter markers, and high-emphasis serif accents on light surfaces.
- **Secondary (Dusty Rose & Champagne):** Softens containers, wax seals, floating love notes, and subtle dividers.
- **Midnight & Gold:** Reserved for the emotional climax chapters to create a quiet, starlit contrast.

```yaml
colors:
  warm-ivory: "#F7F1E8"
  soft-champagne: "#E8D8BC"
  muted-blush: "#E8C9C7"
  dusty-rose: "#C99498"
  burgundy: "#713D4B"
  cocoa-brown: "#604B46"
  deep-midnight: "#211F2B"
  soft-gold: "#D7B982"
  light:
    primary: "#713D4B"
    on-primary: "#FFFFFF"
    primary-container: "#E8C9C7"
    on-primary-container: "#360D1A"
    secondary: "#643B3F"
    on-secondary: "#FFFFFF"
    secondary-container: "#E8D8BC"
    on-secondary-container: "#3E2C28"
    surface: "#F7F1E8"
    surface-container-low: "#F3EADF"
    surface-container: "#EDE1D1"
    surface-container-high: "#E8D8BC"
    on-surface: "#3E2C28"
    on-surface-variant: "#604B46"
    outline: "#A58B85"
    outline-variant: "#DDC0BA"
  dark:
    primary: "#E1C28B"
    on-primary: "#261900"
    primary-container: "#4F212F"
    on-primary-container: "#FFD9E0"
    secondary: "#D39DA1"
    on-secondary: "#311115"
    surface: "#211F2B"
    surface-container-low: "#292635"
    surface-container: "#312E40"
    surface-container-high: "#3B374D"
    on-surface: "#F7F1E8"
    on-surface-variant: "#E8D8BC"
    outline: "#9E8C8F"
    outline-variant: "#514346"
```

## Typography

A three-voice typographic hierarchy: **Cormorant Garamond** brings cinematic, high-contrast editorial grace to chapter titles and pull-quotes; **Manrope** provides crisp, calm legibility for body narratives, dates, and player controls; and **Caveat** adds an intimate, handwritten touch for personal notes and signatures.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 56px
    fontWeight: 500
    lineHeight: 62px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 44px
    fontWeight: 500
    lineHeight: 50px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Cormorant Garamond"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0.1px
  title-md:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Manrope"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.8px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 1.2px
  script-lg:
    fontFamily: "Caveat"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 36px
    letterSpacing: 0px
  script-md:
    fontFamily: "Caveat"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Fixed-Max-Width Editorial Grid** (max `1200px` on desktop, `1440px` for full-bleed exhibition moments, and fluid single-column on mobile `360px–430px`) with generous vertical breathing room between chapters. Built on an `8px` base rhythm (`4px` micro-step), page margins scale from `20px` on mobile to `48px` on desktop. Never crowd the screen with text; let photography and negative space carry the emotional pacing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  chapter: 96px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed through **Tonal Layering** and **Warm Ambient Shadows** rather than harsh borders. Paper envelopes, polaroid frames, and floating love notes sit slightly lifted with soft cocoa-tinted shadows (`rgba(62, 44, 40, 0.08)`), while multi-layer parallax separates atmospheric background, botanical accents, midground photography, and foreground typography. Never use heavy black drop shadows or neon glows.

## Shapes

Shape language balances **sharp editorial photography** with **softly tactile stationery**. Photographs and gallery frames use subtle `4px–8px` corners; interactive cards, love notes, and modal sheets use `12px–16px`; and pill controls (chapter navigation, music player, primary CTAs) use `full` (`9999px`) for an effortless, jewel-like touch.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is unhurried, organic, and strictly GPU-composited (`transform` and `opacity` only) to sustain 60 FPS across mobile and desktop. The signature easing curve `cubic-bezier(0.22, 1, 0.36, 1)` gives every reveal a gentle, filmic deceleration. Respect `prefers-reduced-motion` by collapsing parallax and floating drift into clean opacity fades.

```yaml
motion:
  micro:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  button:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  card:
    duration: 380ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  text-reveal:
    duration: 650ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  image-reveal:
    duration: 850ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  chapter-transition:
    duration: 950ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  envelope-unfold:
    duration: 1100ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Intimate, sincere, poetic, and warm—never corporate, never overly melodramatic, and never generic. Use "Cina" and "Bewok" naturally in personal moments, reserving "Natalia Diana Christy" and "22.12.2005" for dedicated keepsake markers.
- **Bilingual harmony:** Chapter titles and poetic headings appear in timeless English; personal letters, captions, and wishes flow naturally in Indonesian as written by Bewok.
- **Timelessness:** Avoid year-specific countdowns or expiring copy so this universe remains meaningful every year.
- **Action labels:** Inviting, story-driven verbs (`Enter Our Story`, `Open Your Letter`, `One Last Letter`, `Replay Opening`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
