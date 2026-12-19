# Scroll-Driven Cinematic Motion Storyboard (Chapters 01–08)

**Project:** *Our Little Universe — A Story Written by Two*  
**Dedication:** Natalia Diana Christy (*Cina*) — `22.12.2026` — From Nugi Anugrah (*Bewok*)  
**Core Rule:** **Scrolling is the primary storytelling controller.** All scroll-scrubbed sequences are 100% reversible on upward scroll and work without mouse movement.

---

## Animation Classification

1. **Scroll-Scrubbed Animations (`requestAnimationFrame` + `getStickyProgress` / `getPassProgress`):**
   - Directly tied to scroll progress `0.00 → 1.00` (naturally reverses when scrolling upward).
   - Drives camera push-in/dolly-out, 5-layer parallax, 3D envelope unfold, horizontal gallery track on desktop, daylight-to-midnight veil, and progressive letter reveals.
2. **Pinned Cinematic Sequences (`position: sticky; top: 0; height: 100vh`):**
   - Used selectively on **Chapter 01** (`200vh` track), **Chapter 02** (`220vh` track), and **Chapter 05 Desktop** (`240vh` track) so the camera stays anchored while the visual world transforms.
3. **Secondary Hover & Time-Based Ambient Animations:**
   - **Time-based ambient:** Subtle dust motes (`particle-float`), twinkling midnight stars (`star-twinkle`), and music waveform (`wave-bar`), automatically paused when off-screen via `IntersectionObserver`.
   - **Optional secondary interactions:** Magnetic button response (`data-magnetic`), note modal tap, lightbox touch swipe / arrow keys, and secret star modal.

---

## Chapter 01 — The Opening Film Sequence (*Pinned `200vh` Track*)

| Frame | Scroll Progress | Camera & Layers (BG / Mid / FG) | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | Camera at `scale(1.0)`. BG (`hero_universe_bg.jpg`), dust particles, and petals resting in Warm Ivory atmosphere. | Headline *"A Little Universe Made of Us"*, `22.12.2026`, and *"From Bewok"* at full clarity. |
| **Frame B (Early)** | `0.25` | Slow dolly-in (`scale 1.04`). Particles drift upward (`-15px`), petals begin parting outward (`±22px`). | Typography subtly rises (`-10px`), *Enter Our Story* CTA remains clickable as optional shortcut. |
| **Frame C (Mid)** | `0.50` | Camera pushes closer (`scale 1.09`). Foreground petals sweep across edges (`±45px`, `±10deg`). | Hero typography dissolves (`opacity 0.25`, `scale 0.97`) so the environment takes over. |
| **Frame D (Reveal)** | `0.75` | Background at `scale(1.14)`. Typography fully dissolved (`opacity 0`). | Warm champagne transition veil (`#hero-transition-veil`) begins rising (`opacity 0.30`). |
| **Frame E (Transition)** | `1.00` | Camera settles at `scale(1.18)`. | Transition veil reaches `opacity 1.0`, handing off seamlessly into Chapter 02's paper ground. |

---

## Chapter 02 — The Envelope Scene (*Pinned `220vh` Track*)

| Frame | Scroll Progress | Camera & Layers (BG / Mid / FG) | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | Envelope enters from background (`scale 0.90`, `translateY +36px`). Directional light glow at `scale 0.80`. | Sealed Warm Ivory envelope with `B ♡ C` champagne wax seal centered. |
| **Frame B (Early)** | `0.25` | Camera approaches (`scale 0.98`, `translateY 6px`). Light glow expands (`scale 0.95`). | Wax seal scales (`1.07`) and begins lifting; top flap starts 3D fold (`rotateX 25deg`). |
| **Frame C (Mid)** | `0.50` | Envelope centered (`scale 1.0`). Wax seal fades (`opacity 0.20`). | Top flap completes `rotateX(180deg)` unfold; letter sheet (`#envelope-opened`) rises from pocket (`translateY 42px → 14px`). |
| **Frame D (Reveal)** | `0.75` | Camera holds steady on unfolded letter (`scale 1.0`, `opacity 1.0`). | Indonesian personal letter paragraphs reach full clarity (`opacity 1.0`). |
| **Frame E (Transition)** | `1.00` | Light glow at `scale(1.30)`. | Composition scrolls upward smoothly into Chapter 03's vertical film line. |

---

## Chapter 03 — Cinematic Memory Film (*5 Distinct Scroll-Scrubbed Shots*)

| Frame | Scroll Progress | Camera & Layers | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Shot 01)** | `0.00–0.20` | Shot 01 enters; `clip-path` curtain unmasks (`12% → 0%`), camera pushes in (`1.08 → 1.0`), foreground petal sweeps across. | *"The Day Our Story Began"* slides into alignment. |
| **Frame B (Shot 02)** | `0.20–0.40` | Camera switches direction: Shot 02 pans from right (`+42px → 0`) while text pans from left (`-28px → 0`). | *"Places, Moments, and Us"* scales (`0.96 → 1.02`). |
| **Frame C (Shot 03)** | `0.40–0.65` | Multi-depth overlapping composition: center portrait scales (`0.92 → 1.04`) while left/right supporting frames drift outward & rotate (`±4deg → ±8deg`). | *"The Little Things"* caption fades into sharp focus. |
| **Frame D (Shot 04)** | `0.65–0.85` | Frame tilts from `-3deg → 0deg` and settles (`scale 1.06 → 1.0`) as camera dollies out. | *"Moments Worth Remembering"* aligns with vertical film line. |
| **Frame E (Shot 05)** | `0.85–1.00` | Panoramic `16/9` frame widens (`scale 0.95 → 1.03`), leading visually into Chapter 04. | *"To Be Continued"* fades to full clarity. |

---

## Chapter 04 — Floating Love Notes Story (*Scroll-Scrubbed Depth Focus*)

| Frame | Scroll Progress | Camera & Layers | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | 6 paper notes rest at staggered tilt angles (`-2deg` to `+1.8deg`). | Note 01 holds primary focus (`scale 1.03`, `translateY -8px`). |
| **Frame B (Early)** | `0.25` | Scroll advances focus index to Note 02. | Note 02 levels (`0deg`), lifts (`-8px`), while Note 01 gently recedes (`opacity 0.78`, `scale 0.98`). |
| **Frame C (Mid)** | `0.50` | Mid-grid notes (03–04) take turns receiving camera lift. | Handwritten Caveat titles & Manrope messages remain readable throughout. |
| **Frame D (Reveal)** | `0.75` | Notes 05–06 rise into focus. | Optional tap opens `#note-modal` for distraction-free reading. |
| **Frame E (Transition)** | `1.00` | Notes settle back into constellation as Chapter 05 enters. | Smooth handoff to the Cinematic Gallery. |

---

## Chapter 05 — Cinematic Gallery (*Desktop Pinned Horizontal Track / Mobile Vertical*)

| Frame | Scroll Progress | Camera & Layers | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | Desktop: Film strip anchored at `translateX(0)`. Mobile: Vertical card 01 enters. | Frame 01 (*Sunlit Afternoon*) scaled to `1.03` focus. |
| **Frame B (Early)** | `0.25` | Desktop: Vertical scroll translates film strip left (`-25%` of travel). | Frame 02 (*Rainy Evening Warmth*) scales into center focus. |
| **Frame C (Mid)** | `0.50` | Desktop: Film strip at `-50%` travel. | Frames 03–04 pass through center spotlight; category filters remain live. |
| **Frame D (Reveal)** | `0.75` | Desktop: Film strip at `-75%` travel. | Frames 05–06 scale into focus; tap opens Lightbox with touch swipe & arrow keys. |
| **Frame E (Transition)** | `1.00` | Film strip reaches final frame (`-100%` travel) and unpins cleanly. | Smoothly scrolls into Chapter 06. |

---

## Chapter 06 — The Hidden Surprise (*Scroll Approach*)

| Frame | Scroll Progress | Camera & Layers | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | Quiet Warm Ivory/Champagne atmosphere. Star button at `scale(0.85)`. | Secret whisper (`#scroll-secret-whisper`) faint at `opacity 0.20`. |
| **Frame B (Early)** | `0.30` | Camera approaches; star button scales to `0.95`. | Whisper begins rising (`translateY 12px → 4px`). |
| **Frame C (Mid)** | `0.55` | Star button reaches `scale(1.05)` with Soft Gold border glow. | Whisper reaches `opacity 0.80`. |
| **Frame D (Reveal)** | `0.80` | Star at full `scale(1.12)`. | Secret whisper fully visible (`opacity 1.0`) through scrolling alone. |
| **Frame E (Transition)** | `1.00` | Optional tap unlocks `#surprise-modal` keepsake. | Prepares tonal handoff into Chapter 07. |

---

## Chapter 07 — The Midnight Transformation (*Scroll-Scrubbed Atmosphere*)

| Frame | Scroll Progress | Camera & Layers | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | Warm daylight veil (`#midnight-daylight-veil`) at `opacity 0.85` over Deep Midnight (`#211F2B`). | Stars faint (`opacity 0.15`), wish lines at `opacity 0.20`. |
| **Frame B (Early)** | `0.25` | Daylight veil fades (`opacity 0.30`), revealing Deep Midnight sky. | Stars brighten (`opacity 0.65`), `22.12.2026` & Line 01 rise into view. |
| **Frame C (Mid)** | `0.50` | Daylight veil fully dissolved (`opacity 0.0`). | Sticky starlight field at full `opacity 1.0`; Lines 02–03 illuminate. |
| **Frame D (Reveal)** | `0.75` | Nocturnal Deep Midnight atmosphere established. | Final wish line (*"Dan semoga masih ada banyak cerita indah..."*) in Soft Gold italic. |
| **Frame E (Transition)** | `1.00` | Starfield blends directly into Chapter 08's midnight horizon. | Zero abrupt boundary between Chapters 07 and 08. |

---

## Chapter 08 — The Final Cinematic Letter (*Emotional Climax*)

| Frame | Scroll Progress | Camera & Layers | Image, Typography & Transition |
| :--- | :--- | :--- | :--- |
| **Frame A (Initial)** | `0.00` | `final_midnight_bg.jpg` at `scale(1.12)`. Foreground petals off-center. | Finale headline & subtitle visible above the final letter card. |
| **Frame B (Early)** | `0.30` | Slow dolly-out (`scale 1.06`). Petals drift across composition. | Final letter card rises (`translateY 16px → 4px`, `opacity 0.75`). |
| **Frame C (Mid)** | `0.55` | Background settles near `scale(1.01)`. | Full Indonesian closing letter unfolds into `opacity 1.0`. |
| **Frame D (Reveal)** | `0.80` | Camera settles (`scale 1.0`). | Closing signatures **"FROM BEWOK, WITH LOVE."** & **"FOR CINA, ALWAYS. ♡"** appear. |
| **Frame E (Closing)** | `1.00` | Composition holds in tranquil Deep Midnight stillness. | Footer dedication `22.12.2026 ♡` closes the film. |

---

## Mobile Adaptation Notes (`< 768px`)

- **Parallax & Motion Scaling:** `depthScale = 0.45` prevents excessive vertical travel on compact viewports.
- **Chapter 05 Gallery:** Automatically switches from desktop's pinned horizontal film strip to a smooth vertical scroll-scrubbed sequence (`grid-cols-1`) with no horizontal overflow.
- **Touch & Reduced Motion:** Lightbox supports `48px` touch swipe gestures; `prefers-reduced-motion: reduce` disables all scroll transforms and renders every chapter immediately legible.

---

## Complete Visitor Journey — Interaction States (A–K)

| State | Scene / Trigger | Visual & Motion Behavior | Audio & Story Controller State |
| :--- | :--- | :--- | :--- |
| **A. QR Entry** | `html/HeartQRInvitation.html` | Heart-shaped champagne/dusty-rose invitation card with high-contrast undistorted QR matrix (*"A Little Something, Made Just for You."* / *"From Bewok, With Love."*). | External WhatsApp entry; no audio yet. |
| **B. Envelope Closed** | `#chapter-01` at `y = 0` | Calm Warm Ivory entry stage: *"For Cina, From Bewok."*, `B ♡ C` wax seal, opening note, and **"Open My Letter"** button. | `storyMode = "sealed"`. Zero auto-scroll before user click. |
| **C. Envelope Opening** | Click `#open-my-letter-btn` | `B ♡ C` wax seal scales/rotates, pinned Chapter 02 3D envelope flap unfolds (`rotateX 0 → 180deg`), Indonesian letter sheet rises. | Explicit user gesture unlocks Web Audio / HTML5 Audio. |
| **D. Music Activation** | Immediately on click | Persistent gentle piano soundtrack (`Our Little Soundtrack — Made of Memories`) fades in smoothly (`0 → targetVolume`). | `isPlaying = true`, persists across all 8 chapters. |
| **E. Autoplay Begins** | `startAutoplay()` | Programmatic `requestAnimationFrame` auto-scroll (`~76px/s` desktop, `~64px/s` mobile) drives all scroll-scrubbed layers. | `storyMode = "autoplay"`; manual wheel/touch immediately yields to `"manual"`. |
| **F. Memory Sequence** | `#chapter-03` – `#chapter-05` | 5 distinct camera shots (clip-mask, pan, multi-depth overlap, tilt, panoramic), 6 floating love notes, and horizontal/vertical film gallery. | Continuous `storyMode = "autoplay"`. |
| **G. Video Scene Hold** | `#chapter-05-video` enters viewport | Auto-scroll stops smoothly when `#chapter-05-video` centers (`vRect.top <= 0.28 * vh`). Video poster + **"Play Memory"** + **"Continue Story"** shown. | `storyMode = "video-hold"`. Soundtrack stays at gentle ambient level. |
| **H. Video Playing** | Click `#video-play-btn` | `<video id="memory-video">` plays with native controls (or animated fallback memory reel if local MP4 is absent). | `storyMode = "video-playing"`. Soundtrack ducks (`45%`) so video audio is clear. |
| **I. Video Ended → Auto-Resume** | `<video>` `ended` event (or **"Continue Story"**) | Video settles, `videoHoldCompleted = true`, soundtrack smoothly restores (`100%`), and `startAutoplay()` resumes downward into Chapter 06. | `storyMode = "autoplay"`. Pausing or replaying keeps story paused. |
| **J. Final Birthday Wish** | `#chapter-07` | Warm daylight transitions into Deep Midnight (`#211F2B`) with twinkling stars and progressive `22.12.2026` birthday wishes. | `storyMode = "autoplay"` in nocturnal palette. |
| **K. Final Letter & Ending** | `#chapter-08` | Camera settles on `final_midnight_bg.jpg`; Indonesian closing letter and **"FROM BEWOK, WITH LOVE." / "FOR CINA, ALWAYS. ♡"** appear. | `storyMode = "ended"`, offering **Replay** from the top. |

---

## Stitch Prototype Scope vs. VS Code Production Notes

- **What runs live in Stitch (`interact` mode):** The Heart QR Invitation (`html/HeartQRInvitation.html`), sealed entry state, **"Open My Letter"** trigger, Web Audio felt-piano fallback, `requestAnimationFrame` smooth auto-scroll, manual scroll/touch override, Pause/Resume/Skip/Replay controls, and the `<video>` / fallback memory reel `ended` → auto-resume state machine all run live in the browser.
- **For VS Code production deployment:**
  1. Replace `WEBSITE_CONTENT.musicUrl` (`../../public/audio/our-story.mp3`) and `<source src="../../public/video/our-memory.mp4">` with your real compressed `.mp3` and `.mp4` files.
  2. Optionally upgrade the `requestAnimationFrame` auto-scroll loop to **GSAP 3 + ScrollTrigger + ScrollToPlugin** (`gsap.to(window, { scrollTo: ..., ease: "none" })`) so pinned timelines and `video.addEventListener("ended", ...)` share one master GSAP timeline.

