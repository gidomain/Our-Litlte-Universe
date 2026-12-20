import { mulberry32 } from './rng';

/* Deterministic 2D canvas artwork used for overlays, particle fields and decorative plates. */

export type Draw2DName =
  | 'particles-motes'
  | 'particles-bokeh'
  | 'particles-hearts'
  | 'particles-sparkles'
  | 'starfield'
  | 'light-trail'
  | 'cosmic-energy'
  | 'birthday-glow'
  | 'confetti'
  | 'vignette'
  | 'lens-flare'
  | 'light-leak'
  | 'film-grain'
  | 'constellation'
  | 'bunting'
  | 'streamers'
  | 'bg-quantum-awakening'
  | 'bg-quantum-portal'
  | 'bg-two-souls'
  | 'bg-birthday-moment'
  | 'bg-our-galaxy'
  | 'bg-love-dimensions'
  | 'bg-final-light'
  | 'env-portal-01'
  | 'env-portal-02'
  | 'env-cosmic-tunnel';

type Ctx = CanvasRenderingContext2D;
type RGB = [number, number, number];

const PALETTE: RGB[] = [
  [126, 227, 215],
  [201, 184, 255],
  [255, 224, 176],
  [255, 185, 217],
  [255, 255, 255],
];

const rgba = (c: RGB, a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const pick = (rnd: () => number, arr: RGB[]) => arr[Math.floor(rnd() * arr.length) % arr.length];
const between = (rnd: () => number, a: number, b: number) => a + rnd() * (b - a);

function softCircle(ctx: Ctx, x: number, y: number, r: number, c: RGB, a: number, additive = true) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(0.28, rgba(c, a * 0.62));
  g.addColorStop(1, rgba(c, 0));
  ctx.save();
  ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function heartPath(ctx: Ctx, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.34);
  ctx.bezierCurveTo(x - s * 0.78, y - s * 0.18, x - s * 0.36, y - s * 0.76, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.36, y - s * 0.76, x + s * 0.78, y - s * 0.18, x, y + s * 0.34);
  ctx.closePath();
}

function sparklePath(ctx: Ctx, x: number, y: number, r: number, inner = 0.16, points = 4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * inner;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function glowHeart(ctx: Ctx, x: number, y: number, s: number, c: RGB, rot: number, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createLinearGradient(0, -s * 0.7, 0, s * 0.4);
  g.addColorStop(0, rgba([255, 255, 255], 0.95 * alpha));
  g.addColorStop(0.35, rgba(c, 0.95 * alpha));
  g.addColorStop(1, rgba([c[0] * 0.72, c[1] * 0.55, c[2] * 0.75] as RGB, 0.9 * alpha));
  ctx.shadowColor = rgba(c, 0.95);
  ctx.shadowBlur = s * 0.9;
  heartPath(ctx, 0, 0, s);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = s * 0.35;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(-s * 0.2, -s * 0.24, s * 0.13, s * 0.08, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,${0.75 * alpha})`;
  ctx.fill();
  ctx.restore();
}

function glowSparkle(ctx: Ctx, x: number, y: number, r: number, c: RGB, alpha = 1, points = 4) {
  ctx.save();
  softCircle(ctx, x, y, r * 1.7, c, 0.32 * alpha);
  ctx.shadowColor = rgba(c, 1);
  ctx.shadowBlur = r * 0.8;
  sparklePath(ctx, x, y, r, points === 4 ? 0.14 : 0.3, points);
  ctx.fillStyle = `rgba(255,255,255,${0.94 * alpha})`;
  ctx.fill();
  ctx.fillStyle = rgba(c, 0.6 * alpha);
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  Particle fields                                                    */
/* ------------------------------------------------------------------ */

function drawMotes(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(101);
  // A soft diagonal river of light + scattered motes around it
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const x = w * (0.08 + t * 0.84);
    const y = h * (0.78 - t * 0.58) + Math.sin(t * 7.5) * h * 0.07;
    softCircle(ctx, x + between(rnd, -40, 40), y + between(rnd, -30, 30), between(rnd, 46, 130), pick(rnd, PALETTE), 0.1);
  }
  for (let i = 0; i < 190; i++) {
    const nearRiver = rnd() < 0.58;
    let x: number;
    let y: number;
    if (nearRiver) {
      const t = rnd();
      x = w * (0.06 + t * 0.88) + between(rnd, -110, 110);
      y = h * (0.8 - t * 0.62) + Math.sin(t * 7.5) * h * 0.07 + between(rnd, -70, 70);
    } else {
      x = rnd() * w;
      y = rnd() * h;
    }
    const r = Math.pow(rnd(), 2.4) * 22 + 3;
    const c = pick(rnd, PALETTE);
    softCircle(ctx, x, y, r * 2.8, c, 0.2 + rnd() * 0.22);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = rgba([255, 255, 255], 0.55 + rnd() * 0.4);
    ctx.fill();
    ctx.restore();
  }
}

function drawBokeh(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(202);
  for (let i = 0; i < 34; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = between(rnd, 44, 170);
    const c = pick(rnd, PALETTE);
    const a = between(rnd, 0.16, 0.4);
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, rgba(c, a * 0.7));
    g.addColorStop(0.72, rgba(c, a));
    g.addColorStop(0.9, rgba(c, a * 1.35));
    g.addColorStop(1, rgba(c, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Hexagonal / polygonal edge hint for realistic aperture bokeh
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = rgba(c, a * 1.25);
    ctx.lineWidth = Math.max(1.5, r * 0.02);
    ctx.beginPath();
    const sides = 7;
    for (let k = 0; k <= sides; k++) {
      const ang = (k / sides) * Math.PI * 2 + i;
      const px = x + Math.cos(ang) * r * 0.78;
      const py = y + Math.sin(ang) * r * 0.78;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
    // tiny inner highlight
    softCircle(ctx, x - r * 0.25, y - r * 0.25, r * 0.22, [255, 255, 255], a * 0.55);
  }
  // a few tiny sharp highlights
  for (let i = 0; i < 46; i++) {
    const r = between(rnd, 2, 6);
    softCircle(ctx, rnd() * w, rnd() * h, r * 3, pick(rnd, PALETTE), 0.5);
  }
}

function drawHearts(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(303);
  const cols: RGB[] = [
    [255, 140, 188],
    [255, 178, 150],
    [255, 120, 160],
    [255, 208, 170],
    [180, 232, 255],
    [214, 170, 255],
  ];
  // faint warm aura
  for (let i = 0; i < 12; i++) {
    softCircle(ctx, rnd() * w, rnd() * h, between(rnd, 90, 220), cols[i % 4], 0.1);
  }
  for (let i = 0; i < 42; i++) {
    const big = i < 9;
    const s = big ? between(rnd, 70, 128) : between(rnd, 16, 48);
    const x = between(rnd, w * 0.06, w * 0.94);
    const y = between(rnd, h * 0.08, h * 0.92);
    const c = cols[Math.floor(rnd() * cols.length) % cols.length];
    glowHeart(ctx, x, y, s, c, between(rnd, -0.45, 0.45), big ? 0.9 : between(rnd, 0.65, 0.95));
  }
  for (let i = 0; i < 30; i++) {
    glowSparkle(ctx, rnd() * w, rnd() * h, between(rnd, 5, 14), pick(rnd, PALETTE), between(rnd, 0.6, 0.95));
  }
}

function drawSparkles(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(404);
  for (let i = 0; i < 22; i++) {
    softCircle(ctx, rnd() * w, rnd() * h, between(rnd, 50, 160), pick(rnd, PALETTE), 0.07);
  }
  for (let i = 0; i < 60; i++) {
    const r = Math.pow(rnd(), 2.1) * 46 + 7;
    const c = pick(rnd, PALETTE);
    const pts = rnd() < 0.24 ? 6 : 4;
    glowSparkle(ctx, rnd() * w, rnd() * h, r, c, between(rnd, 0.62, 1), pts);
  }
  for (let i = 0; i < 90; i++) {
    softCircle(ctx, rnd() * w, rnd() * h, between(rnd, 3, 9), pick(rnd, PALETTE), between(rnd, 0.35, 0.85));
  }
}

function drawStarfield(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(505);
  // faint diagonal milky dust
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.42);
  const g = ctx.createLinearGradient(0, -h * 0.3, 0, h * 0.3);
  g.addColorStop(0, 'rgba(120,150,255,0)');
  g.addColorStop(0.5, 'rgba(150,190,255,0.11)');
  g.addColorStop(1, 'rgba(190,150,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-w, -h * 0.3, w * 2, h * 0.6);
  ctx.restore();
  for (let i = 0; i < 620; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = Math.pow(rnd(), 2.6) * 2.6 + 0.5;
    const c: RGB = rnd() < 0.2 ? [180, 230, 255] : rnd() < 0.4 ? [255, 238, 210] : [255, 255, 255];
    softCircle(ctx, x, y, r * 3.6, c, 0.35 * rnd() + 0.2);
    ctx.fillStyle = rgba(c, between(rnd, 0.55, 1));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    glowSparkle(ctx, rnd() * w, rnd() * h, between(rnd, 8, 22), pick(rnd, PALETTE), between(rnd, 0.7, 1), rnd() < 0.4 ? 6 : 4);
  }
}

function strokeGlowCurve(ctx: Ctx, pts: Array<[number, number]>, c: RGB, width: number, alpha: number) {
  const draw = (wd: number, col: string) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = wd;
    ctx.strokeStyle = col;
    ctx.stroke();
  };
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  draw(width * 7, rgba(c, alpha * 0.08));
  draw(width * 3.4, rgba(c, alpha * 0.16));
  draw(width * 1.8, rgba(c, alpha * 0.4));
  draw(width * 0.62, `rgba(255,255,255,${Math.min(1, alpha * 0.95)})`);
  ctx.restore();
}

function drawLightTrail(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(606);
  const cols: RGB[] = [
    [126, 227, 215],
    [201, 184, 255],
    [255, 209, 160],
    [255, 166, 208],
  ];
  cols.forEach((c, idx) => {
    const yBase = h * (0.24 + idx * 0.16);
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 11; i++) {
      const t = i / 11;
      const bend = Math.sin(t * Math.PI);
      pts.push([-140 + t * (w + 280), yBase + h * 0.26 - bend * h * (0.34 + idx * 0.05) + Math.sin(t * 9 + idx * 2) * h * 0.075]);
    }
    strokeGlowCurve(ctx, pts, c, 13 - idx * 1.2, 0.85);
    for (let k = 0; k < 22; k++) {
      const p = pts[1 + Math.floor(rnd() * (pts.length - 2))];
      const rr = between(rnd, 8, 30);
      softCircle(ctx, p[0] + between(rnd, -70, 70), p[1] + between(rnd, -46, 46), rr, c, 0.7);
      if (rnd() < 0.35) glowSparkle(ctx, p[0] + between(rnd, -60, 60), p[1] + between(rnd, -40, 40), rr * 0.8, [255, 255, 255], 0.9);
    }
  });
  for (let i = 0; i < 60; i++) glowSparkle(ctx, rnd() * w, rnd() * h, between(rnd, 4, 14), pick(rnd, PALETTE), 0.8);
}

function drawCosmicEnergy(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(707);
  const cx = w * 0.5;
  const cy = h * 0.5;
  for (let k = 0; k < 6; k++) {
    const c = PALETTE[k % 4];
    const rot = k * 0.42 + 0.2;
    const squash = 0.62 + (k % 3) * 0.08;
    const maxR = 210 + (k % 3) * 42;
    for (let strand = 0; strand < 2; strand++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1.95, squash * 1.5);
      ctx.rotate(rot + strand * 0.4);
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const a = t * Math.PI * 2.0 + k * 0.7;
        const r = 34 + Math.pow(t, 0.92) * maxR;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      strokeGlowCurve(ctx, pts, c, 9.5, 0.8);
      for (let i = 1; i < pts.length; i += 2) {
        softCircle(ctx, pts[i][0], pts[i][1], 16 + rnd() * 12, [255, 255, 255], 0.8);
        if (rnd() < 0.6) glowSparkle(ctx, pts[i][0], pts[i][1], 16 + rnd() * 14, c, 0.9);
      }
      ctx.restore();
    }
  }
  softCircle(ctx, cx, cy, 260, [126, 227, 215], 0.26);
  softCircle(ctx, cx, cy, 150, [201, 184, 255], 0.3);
  softCircle(ctx, cx, cy, 80, [255, 255, 255], 0.5);
  // outer escaping particles
  for (let i = 0; i < 150; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 90 + Math.pow(rnd(), 0.7) * 430;
    const x = cx + Math.cos(a) * r * 1.55;
    const y = cy + Math.sin(a) * r * 0.66;
    softCircle(ctx, x, y, between(rnd, 4, 16), pick(rnd, PALETTE), between(rnd, 0.35, 0.9));
  }
  for (let i = 0; i < 34; i++) glowSparkle(ctx, rnd() * w, rnd() * h, between(rnd, 6, 18), pick(rnd, PALETTE), 0.85);
}

/* ------------------------------------------------------------------ */
/*  Birthday overlays                                                  */
/* ------------------------------------------------------------------ */

function drawBirthdayGlow(ctx: Ctx, w: number, h: number) {
  const cx = w * 0.5;
  const cy = h * 0.52;
  const rnd = mulberry32(808);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // warm rays
  ctx.translate(cx, cy);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.08;
    const len = Math.max(w, h) * 0.62;
    const spread = 0.035 + (i % 3) * 0.012;
    const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    g.addColorStop(0, 'rgba(255, 232, 190, 0.26)');
    g.addColorStop(0.5, 'rgba(255, 190, 150, 0.1)');
    g.addColorStop(1, 'rgba(255, 170, 140, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - spread) * len, Math.sin(a - spread) * len);
    ctx.lineTo(Math.cos(a + spread) * len, Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  softCircle(ctx, cx, cy, w * 0.42, [255, 200, 150], 0.38);
  softCircle(ctx, cx, cy, w * 0.24, [255, 236, 200], 0.55);
  softCircle(ctx, cx, cy, w * 0.1, [255, 255, 255], 0.85);
  // embers
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.pow(rnd(), 0.6) * w * 0.42;
    softCircle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, between(rnd, 3, 12), [255, between(rnd, 200, 240), between(rnd, 140, 200)], between(rnd, 0.3, 0.85));
  }
}

function drawConfetti(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(909);
  const cols: RGB[] = [
    [126, 227, 215],
    [201, 184, 255],
    [255, 185, 217],
    [255, 148, 54],
    [255, 224, 170],
    [255, 255, 255],
  ];
  const bursts = [
    [w * 0.16, h * 0.12],
    [w * 0.84, h * 0.08],
    [w * 0.5, h * 0.02],
  ];
  for (let i = 0; i < 260; i++) {
    const b = bursts[i % bursts.length];
    const t = Math.pow(rnd(), 0.72);
    const ang = rnd() * Math.PI * 2;
    const spread = Math.min(w, h) * 0.62 * t;
    const x = b[0] + Math.cos(ang) * spread * 1.45;
    const y = b[1] + Math.abs(Math.sin(ang)) * spread * 0.92 + t * h * 0.16;
    const c = cols[Math.floor(rnd() * cols.length) % cols.length];
    const size = between(rnd, 7, 17);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI * 2);
    ctx.globalAlpha = between(rnd, 0.68, 0.98);
    const g = ctx.createLinearGradient(-size, -size, size, size);
    g.addColorStop(0, rgba([255, 255, 255], 0.85));
    g.addColorStop(0.4, rgba(c, 0.95));
    g.addColorStop(1, rgba([c[0] * 0.78, c[1] * 0.7, c[2] * 0.8] as RGB, 0.9));
    ctx.fillStyle = g;
    const type = rnd();
    if (type < 0.52) {
      // curled rectangle
      ctx.beginPath();
      ctx.roundRect(-size, -size * 0.36, size * 2, size * 0.72, size * 0.22);
      ctx.fill();
    } else if (type < 0.78) {
      // ribbon
      ctx.beginPath();
      ctx.moveTo(-size * 0.9, -size * 0.3);
      ctx.quadraticCurveTo(0, size * 0.7, size * 0.9, -size * 0.2);
      ctx.quadraticCurveTo(0, size * 0.3, -size * 0.9, -size * 0.3);
      ctx.fill();
    } else if (type < 0.9) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.52, 0, Math.PI * 2);
      ctx.fill();
    } else {
      heartPath(ctx, 0, 0, size * 1.5);
      ctx.fill();
    }
    ctx.restore();
  }
  for (let i = 0; i < 28; i++) glowSparkle(ctx, rnd() * w, rnd() * h * 0.82, between(rnd, 5, 16), pick(rnd, PALETTE), 0.85);
}

/* ------------------------------------------------------------------ */
/*  Decorative overlays                                                */
/* ------------------------------------------------------------------ */

function drawVignette(ctx: Ctx, w: number, h: number) {
  const g = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.26, w / 2, h * 0.5, Math.hypot(w, h) * 0.62);
  g.addColorStop(0, 'rgba(5, 7, 20, 0)');
  g.addColorStop(0.55, 'rgba(5, 7, 20, 0.14)');
  g.addColorStop(0.8, 'rgba(4, 6, 18, 0.52)');
  g.addColorStop(1, 'rgba(2, 3, 12, 0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const gTop = ctx.createLinearGradient(0, 0, 0, h * 0.2);
  gTop.addColorStop(0, 'rgba(2, 3, 12, 0.55)');
  gTop.addColorStop(1, 'rgba(2, 3, 12, 0)');
  ctx.fillStyle = gTop;
  ctx.fillRect(0, 0, w, h * 0.2);
  const gBot = ctx.createLinearGradient(0, h, 0, h * 0.76);
  gBot.addColorStop(0, 'rgba(2, 3, 12, 0.62)');
  gBot.addColorStop(1, 'rgba(2, 3, 12, 0)');
  ctx.fillStyle = gBot;
  ctx.fillRect(0, h * 0.76, w, h * 0.24);
}

function drawLensFlare(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(1101);
  const fx = w * 0.74;
  const fy = h * 0.24;
  const dx = w * 0.5 - fx;
  const dy = h * 0.52 - fy;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // main anamorphic streak
  const streak = ctx.createLinearGradient(fx - w * 0.42, fy, fx + w * 0.42, fy);
  streak.addColorStop(0, 'rgba(255, 180, 130, 0)');
  streak.addColorStop(0.28, 'rgba(140, 232, 255, 0.3)');
  streak.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
  streak.addColorStop(0.72, 'rgba(255, 190, 220, 0.35)');
  streak.addColorStop(1, 'rgba(255, 180, 200, 0)');
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(-0.12);
  ctx.fillStyle = streak;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.42, h * 0.012, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.3, h * 0.03, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  softCircle(ctx, fx, fy, h * 0.34, [120, 228, 255], 0.3);
  softCircle(ctx, fx, fy, h * 0.17, [255, 222, 190], 0.5);
  softCircle(ctx, fx, fy, h * 0.06, [255, 255, 255], 0.95);
  // ghosts along the optical axis
  for (let i = 1; i <= 7; i++) {
    const t = i * 0.19;
    const gx = fx + dx * t + between(rnd, -20, 20);
    const gy = fy + dy * t + between(rnd, -16, 16);
    const gr = h * (0.025 + i * 0.022);
    const c: RGB = i % 3 === 0 ? [255, 184, 140] : i % 3 === 1 ? [140, 227, 215] : [201, 184, 255];
    softCircle(ctx, gx, gy, gr * 1.9, c, 0.16);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba(c, 0.35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 5; i++) glowSparkle(ctx, fx + between(rnd, -w * 0.2, w * 0.2), fy + between(rnd, -h * 0.16, h * 0.16), between(rnd, 5, 13), [255, 245, 230], 0.85);
  // subtle dust
  for (let i = 0; i < 30; i++) softCircle(ctx, rnd() * w, rnd() * h, between(rnd, 2, 6), pick(rnd, PALETTE), between(rnd, 0.2, 0.55));
}

function drawLightLeak(ctx: Ctx, w: number, h: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const leak = (x: number, y: number, r: number, c: RGB, a: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(c, a));
    g.addColorStop(0.45, rgba(c, a * 0.55));
    g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };
  leak(-w * 0.04, h * 0.18, w * 0.5, [255, 132, 64], 0.62);
  leak(w * 0.08, h * 0.06, w * 0.3, [255, 176, 110], 0.5);
  leak(w * 0.02, h * 0.86, w * 0.36, [255, 92, 140], 0.42);
  leak(w * 1.02, h * 0.9, w * 0.42, [98, 120, 255], 0.4);
  leak(w * 0.86, h * 0.08, w * 0.26, [126, 227, 215], 0.26);
  // soft light streak
  const g2 = ctx.createLinearGradient(0, 0, w, h * 0.4);
  g2.addColorStop(0, 'rgba(255, 190, 120, 0.34)');
  g2.addColorStop(0.4, 'rgba(255, 150, 170, 0.1)');
  g2.addColorStop(1, 'rgba(255, 150, 170, 0)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.44, 0);
  ctx.lineTo(w * 0.12, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFilmGrain(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(1202);
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = Math.floor(rnd() * 255);
    const a = Math.floor(Math.pow(rnd(), 2) * 46);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = a;
  }
  ctx.putImageData(img, 0, 0);
}

function drawConstellation(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(1303);
  const heartPts: Array<[number, number]> = [];
  const cx = w / 2;
  const cy = h * 0.47;
  const s = h * 0.62;
  // Parametric heart outline, sampled as constellation nodes
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    heartPts.push([cx + (x / 17) * s * 0.9, cy + (y / 17) * s * 0.86 + s * 0.06]);
  }
  const drawGroup = (pts: Array<[number, number]>, scale: number, alpha: number, col: RGB, closed: boolean) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
      g.addColorStop(0, rgba(col, 0.55 * alpha));
      g.addColorStop(0.5, rgba([255, 255, 255], 0.42 * alpha));
      g.addColorStop(1, rgba(col, 0.55 * alpha));
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();
    for (const p of pts) {
      glowSparkle(ctx, p[0], p[1], between(rnd, 5, 12) * scale, col, alpha, rnd() < 0.3 ? 6 : 4);
      softCircle(ctx, p[0], p[1], 16 * scale, col, 0.24 * alpha);
    }
  };
  drawGroup(heartPts, 1, 0.95, [126, 227, 215], true);
  // inner smaller offset heart, lavender
  const inner = heartPts.map(([x, y], i) => [cx + (x - cx) * 0.56 + 8, cy + (y - cy) * 0.56 + 22 + Math.sin(i) * 4] as [number, number]);
  drawGroup(inner, 0.8, 0.75, [201, 184, 255], true);
  // side constellations
  for (let k = 0; k < 2; k++) {
    const side = k === 0 ? -1 : 1;
    const baseX = cx + side * w * 0.33;
    const baseY = h * 0.5;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 7; i++) {
      pts.push([baseX + side * (i * 34 - 90) + between(rnd, -14, 14), baseY + Math.sin(i * 1.7 + k) * 70 + between(rnd, -18, 18)]);
    }
    drawGroup(pts, 0.75, 0.62, k === 0 ? [255, 214, 170] : [255, 186, 222], false);
  }
  for (let i = 0; i < 120; i++) {
    softCircle(ctx, rnd() * w, rnd() * h, between(rnd, 2, 7), pick(rnd, PALETTE), between(rnd, 0.25, 0.8));
  }
}

function drawBunting(ctx: Ctx, w: number, h: number) {
  void h;
  const cols: RGB[] = [
    [126, 227, 215],
    [201, 184, 255],
    [255, 185, 217],
    [255, 190, 120],
    [255, 238, 214],
  ];
  const rope = (x0: number, y0: number, x1: number, y1: number, sag: number, count: number, offset: number) => {
    const yAt = (t: number) => y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
    // rope
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 244, 230, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const x = x0 + (x1 - x0) * t;
      const y = yAt(t);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const x = x0 + (x1 - x0) * t;
      const y = yAt(t);
      const c = cols[(i + offset) % cols.length];
      const fw = 46;
      const fh = 62;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 9 + offset) * 0.09 + (t - 0.5) * 0.25);
      const g = ctx.createLinearGradient(0, 0, 0, fh);
      g.addColorStop(0, rgba([255, 255, 255], 0.92));
      g.addColorStop(0.35, rgba(c, 0.95));
      g.addColorStop(1, rgba([c[0] * 0.7, c[1] * 0.62, c[2] * 0.82] as RGB, 0.92));
      ctx.shadowColor = rgba(c, 0.55);
      ctx.shadowBlur = 18;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-fw / 2, 0);
      ctx.lineTo(fw / 2, 0);
      ctx.lineTo(0, fh);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // tiny motif
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      if (i % 2 === 0) {
        heartPath(ctx, 0, 26, 17);
        ctx.fill();
      } else {
        sparklePath(ctx, 0, 25, 10, 0.3, 4);
        ctx.fill();
      }
      ctx.restore();
    }
  };
  rope(-20, 120, w * 0.58, 96, 150, 11, 0);
  rope(w * 0.42, 96, w + 20, 132, 140, 11, 2);
  rope(w * 0.1, 290, w * 0.52, 220, 62, 6, 4);
  rope(w * 0.52, 220, w * 0.93, 300, 60, 6, 1);
  const rnd = mulberry32(1404);
  for (let i = 0; i < 26; i++) glowSparkle(ctx, between(rnd, w * 0.05, w * 0.95), between(rnd, 40, 330), between(rnd, 4, 11), pick(rnd, PALETTE), between(rnd, 0.5, 0.9));
}

function drawStreamers(ctx: Ctx, w: number, h: number) {
  const rnd = mulberry32(1505);
  const cols: RGB[] = [
    [126, 227, 215],
    [201, 184, 255],
    [255, 185, 217],
    [255, 178, 110],
    [255, 236, 205],
  ];
  const streamer = (x0: number, len: number, c: RGB, phase: number, width: number) => {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const sway = Math.sin(t * Math.PI * 4.2 + phase) * (18 + t * 34);
      const curl = Math.cos(t * Math.PI * 2.1 + phase) * 8;
      pts.push([x0 + sway + curl, t * len]);
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const draw = (wd: number, alpha: number, col: string) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.strokeStyle = col;
      ctx.lineWidth = wd;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    };
    ctx.shadowColor = rgba(c, 0.6);
    ctx.shadowBlur = 18;
    draw(width * 1.75, 0.35, rgba(c, 0.85));
    draw(width * 1.1, 0.95, rgba(c, 0.95));
    draw(width * 0.34, 0.55, 'rgba(255,255,255,0.9)');
    ctx.restore();
  };
  const xs = [w * 0.08, w * 0.17, w * 0.27, w * 0.36, w * 0.64, w * 0.73, w * 0.83, w * 0.92];
  xs.forEach((x, i) => {
    streamer(x, h * (0.62 + (i % 3) * 0.13), cols[i % cols.length], i * 1.3, 12 + (i % 2) * 5);
  });
  // hanging stars
  for (let i = 0; i < 11; i++) {
    const x = w * (0.06 + rnd() * 0.88);
    const y = h * (0.15 + rnd() * 0.6);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    glowSparkle(ctx, x, y, between(rnd, 12, 26), pick(rnd, PALETTE), 0.94, i % 3 === 0 ? 6 : 4);
  }
  for (let i = 0; i < 46; i++) glowSparkle(ctx, between(rnd, 0, w), between(rnd, 0, h * 0.78), between(rnd, 4, 10), pick(rnd, PALETTE), between(rnd, 0.45, 0.9));
}

/* ------------------------------------------------------------------ */
/*  Cinematic scene backgrounds & environment plates                    */
/* ------------------------------------------------------------------ */

type LStop = [number, string];

function vGrad(ctx: Ctx, w: number, h: number, stops: LStop[], horizontal = false) {
  const g = horizontal ? ctx.createLinearGradient(0, 0, w, 0) : ctx.createLinearGradient(0, 0, 0, h);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function rGlow(ctx: Ctx, x: number, y: number, r: number, c: RGB, a: number, rx = 1, ry = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(0.35, rgba(c, a * 0.55));
  g.addColorStop(0.7, rgba(c, a * 0.18));
  g.addColorStop(1, rgba(c, 0));
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintStars(ctx: Ctx, w: number, h: number, seed: number, count: number, maxY = 1, bright = 1) {
  const rnd = mulberry32(seed);
  const tint: RGB[] = [[255, 255, 255], [200, 232, 255], [255, 236, 214], [225, 208, 255], [190, 245, 238]];
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h * maxY;
    const r = Math.pow(rnd(), 2.8) * 1.9 * bright + 0.35;
    const c = tint[Math.floor(rnd() * tint.length) % tint.length];
    softCircle(ctx, x, y, r * 4.5, c, 0.3 * bright);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgba(c, (0.45 + rnd() * 0.55) * bright);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintSparkles(ctx: Ctx, w: number, h: number, seed: number, count: number, area = { x: 0, y: 0, w, h }, scale = 1) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const r = (5 + Math.pow(rnd(), 2) * 20) * scale;
    glowSparkle(ctx, area.x + rnd() * area.w, area.y + rnd() * area.h, r, pick(rnd, PALETTE), 0.55 + rnd() * 0.4, rnd() < 0.25 ? 6 : 4);
  }
}

function paintDust(ctx: Ctx, w: number, h: number, seed: number, count: number, x0: number, y0: number, x1: number, y1: number, spread: number, cols: RGB[] = PALETTE, alpha = 0.5) {
  void w;
  void h;
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const t = rnd();
    const px = x0 + (x1 - x0) * t + between(rnd, -spread, spread);
    const py = y0 + (y1 - y0) * t + between(rnd, -spread * 0.5, spread * 0.5);
    const r = 1 + Math.pow(rnd(), 2.2) * 5;
    softCircle(ctx, px, py, r * 3.4, cols[Math.floor(rnd() * cols.length) % cols.length], alpha * (0.3 + rnd() * 0.5));
  }
}

function glowLine(ctx: Ctx, pts: Array<[number, number]>, c: RGB, width: number, alpha: number) {
  strokeGlowCurve(ctx, pts, c, width, alpha);
}

function drawBg01(ctx: Ctx, w: number, h: number, env = false) {
  // Quantum Awakening: first light breaking over a glass horizon
  vGrad(ctx, w, h, [[0, env ? '#070a1c' : '#04061a'], [0.42, '#0d1138'], [0.7, '#1b2360'], [0.78, '#0c1740'], [1, '#040816']]);
  // deep nebula clouds
  rGlow(ctx, w * 0.62, h * 0.42, w * 0.42, [70, 120, 255], 0.24, 1.3, 0.8);
  rGlow(ctx, w * 0.28, h * 0.55, w * 0.34, [150, 90, 255], 0.2, 1.2, 0.8);
  rGlow(ctx, w * 0.76, h * 0.7, w * 0.3, [126, 227, 215], 0.22, 1.5, 0.55);
  rGlow(ctx, w * 0.62, h * 0.76, w * 0.22, [255, 190, 130], 0.2, 1.5, 0.5);
  // horizon line (glass sea)
  const hy = h * 0.74;
  const hg = ctx.createLinearGradient(0, hy - 12, 0, hy + 8);
  hg.addColorStop(0, 'rgba(255,225,190,0)');
  hg.addColorStop(0.5, 'rgba(255,228,196,0.75)');
  hg.addColorStop(1, 'rgba(255,225,190,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, hy - 12, w, 20);
  // vertical rift of light
  const rx = w * 0.62;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(rx - 70, 0, rx + 70, 0);
  beam.addColorStop(0, 'rgba(120,200,255,0)');
  beam.addColorStop(0.5, 'rgba(205,246,255,0.3)');
  beam.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(rx - 3, h * 0.1);
  ctx.lineTo(rx + 3, h * 0.1);
  ctx.lineTo(rx + 120, hy);
  ctx.lineTo(rx - 120, hy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  rGlow(ctx, rx, h * 0.44, w * 0.075, [190, 240, 255], 0.72, 0.42, 3.6);
  rGlow(ctx, rx, h * 0.6, w * 0.09, [150, 226, 255], 0.28, 1.5, 0.9);
  rGlow(ctx, rx, hy, w * 0.14, [220, 250, 255], 0.8, 1.6, 0.3);
  // arch rings around the rift
  const ringCols: RGB[] = [[160, 230, 255], [190, 160, 255], [126, 227, 215]];
  [0.16, 0.25, 0.36, 0.5].forEach((rr, i) => {
    const R = h * rr;
    ctx.save();
    ctx.translate(rx, hy - R * 0.08);
    ctx.scale(1, 0.86);
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.PI * 1.06, Math.PI * 1.94);
    ctx.strokeStyle = rgba(ringCols[i % 3], 0.55 - i * 0.09);
    ctx.lineWidth = 2.5 - i * 0.35;
    ctx.shadowColor = rgba(ringCols[i % 3], 0.9);
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.restore();
  });
  // glass sea reflections
  const rnd = mulberry32(11);
  for (let i = 0; i < 34; i++) {
    const y = hy + 8 + Math.pow(rnd(), 1.3) * h * 0.26;
    const half = 60 + (y - hy) * between(rnd, 1.6, 3.6);
    const cx = rx + between(rnd, -50, 50);
    const a = between(rnd, 0.08, 0.34) * (1 - (y - hy) / (h * 0.36));
    const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
    g.addColorStop(0, 'rgba(126,227,215,0)');
    g.addColorStop(0.5, i % 3 === 0 ? `rgba(255,224,190,${a})` : `rgba(150,226,255,${a})`);
    g.addColorStop(1, 'rgba(126,227,215,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - half, y, half * 2, between(rnd, 1.5, 4));
  }
  // floating land fragments / monoliths on the sea
  [0.16, 0.33, 0.85].forEach((fx, i) => {
    const bx = w * fx;
    const bh = h * (0.035 + (i % 2) * 0.02);
    const by = hy - bh;
    ctx.fillStyle = 'rgba(10,14,40,0.85)';
    ctx.beginPath();
    ctx.moveTo(bx - bh * 1.6, hy);
    ctx.lineTo(bx - bh * 0.9, by);
    ctx.lineTo(bx + bh * 0.8, by - 4);
    ctx.lineTo(bx + bh * 1.7, hy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,226,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx - bh * 0.9, by);
    ctx.lineTo(bx + bh * 0.8, by - 4);
    ctx.stroke();
  });
  paintStars(ctx, w, h, 101, 480, 0.76, 0.9);
  paintDust(ctx, w, h, 102, 150, rx - 40, hy, rx + 30, h * 0.12, 120, PALETTE, 0.6);
  paintSparkles(ctx, w, h, 103, 14, { x: w * 0.3, y: h * 0.08, w: w * 0.62, h: h * 0.6 });
  // subtle vignette
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.35, w * 0.5, h * 0.5, w * 0.72);
  vg.addColorStop(0, 'rgba(3,5,18,0)');
  vg.addColorStop(1, 'rgba(3,5,18,0.72)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawBg02(ctx: Ctx, w: number, h: number) {
  // Quantum Portal: a colossal ring suspended in space, left third kept calm for copy
  vGrad(ctx, w, h, [[0, '#04050f'], [0.45, '#0a0a26'], [0.8, '#121038'], [1, '#050514']]);
  rGlow(ctx, w * 0.64, h * 0.46, w * 0.4, [96, 90, 235], 0.26, 1.3, 0.95);
  rGlow(ctx, w * 0.22, h * 0.3, w * 0.24, [126, 227, 215], 0.1, 1.3, 0.9);
  paintStars(ctx, w, h, 201, 620, 1, 1);
  const px = w * 0.66;
  const py = h * 0.46;
  const R = h * 0.31;
  const tilt = -0.16;
  // vortex disc
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(tilt);
  ctx.scale(1, 0.96);
  rGlow(ctx, 0, 0, R * 1.18, [110, 90, 255], 0.5);
  rGlow(ctx, 0, 0, R * 0.86, [80, 200, 255], 0.62);
  rGlow(ctx, 0, 0, R * 0.42, [255, 255, 255], 0.92);
  // spiral arms inside
  const rnd = mulberry32(202);
  const swirlCols: RGB[] = [[126, 227, 215], [140, 150, 255], [212, 170, 255], [255, 214, 180], [255, 255, 255]];
  for (let arm = 0; arm < 5; arm++) {
    const pts: Array<[number, number]> = [];
    const base = arm * 1.256;
    const turns = 2.1 + (arm % 2) * 0.4;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const a = base + t * Math.PI * 2 * turns;
      const rr = R * (0.1 + Math.pow(t, 0.85) * 0.8);
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.94]);
    }
    glowLine(ctx, pts, swirlCols[arm % swirlCols.length], 3.2 + (arm % 2) * 1.2, 0.75);
  }
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.pow(rnd(), 0.7) * R * 0.92;
    softCircle(ctx, Math.cos(a) * rr, Math.sin(a) * rr * 0.94, between(rnd, 2, 8), pick(rnd, swirlCols), between(rnd, 0.3, 0.9));
  }
  // dark pupil ring
  ctx.strokeStyle = 'rgba(8,8,30,0.55)';
  ctx.lineWidth = R * 0.06;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // outer machined rings
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(tilt);
  ctx.scale(1, 0.96);
  for (let i = 0; i < 5; i++) {
    const rr = R * (1.0 + i * 0.075);
    const c: RGB = i % 2 === 0 ? [210, 246, 255] : [190, 170, 255];
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(c, 0.8 - i * 0.11);
    ctx.lineWidth = 7 - i * 0.9;
    ctx.shadowColor = rgba(c, 0.95);
    ctx.shadowBlur = 26;
    ctx.stroke();
  }
  // orbital particles along ring
  const r2 = mulberry32(203);
  ctx.shadowBlur = 16;
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const rr = R * (1.04 + (i % 4) * 0.075);
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    ctx.fillStyle = `rgba(255,255,255,${0.5 + r2() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, 2 + r2() * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // light pools below portal
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const yy = h * 0.82 + t * h * 0.16;
    const half = w * (0.2 - t * 0.12);
    const g = ctx.createLinearGradient(px - half, 0, px + half, 0);
    g.addColorStop(0, 'rgba(120,150,255,0)');
    g.addColorStop(0.5, `rgba(${i % 2 ? '150,226,255' : '220,190,255'},${0.22 * (1 - t)})`);
    g.addColorStop(1, 'rgba(120,150,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - half, yy, half * 2, 2 + t * 4);
  }
  // flying embers
  paintDust(ctx, w, h, 204, 120, px - w * 0.25, py - h * 0.3, px + w * 0.25, py + h * 0.34, 40, [[160, 220, 255], [210, 180, 255], [255, 220, 190]], 0.6);
  paintSparkles(ctx, w, h, 205, 16, { x: w * 0.05, y: h * 0.08, w: w * 0.9, h: h * 0.8 });
  const vg = ctx.createLinearGradient(0, 0, w * 0.42, 0);
  vg.addColorStop(0, 'rgba(3,4,14,0.82)');
  vg.addColorStop(1, 'rgba(3,4,14,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w * 0.5, h);
  const vg2 = ctx.createRadialGradient(w * 0.55, h * 0.5, h * 0.3, w * 0.5, h * 0.5, w * 0.72);
  vg2.addColorStop(0, 'rgba(2,3,12,0)');
  vg2.addColorStop(1, 'rgba(2,3,12,0.66)');
  ctx.fillStyle = vg2;
  ctx.fillRect(0, 0, w, h);
}

function drawBg03(ctx: Ctx, w: number, h: number) {
  // Two Souls, One Universe: twin celestial lights orbiting a shared ribbon
  vGrad(ctx, w, h, [[0, '#050718'], [0.5, '#10103a'], [0.82, '#22144f'], [1, '#080720']]);
  rGlow(ctx, w * 0.32, h * 0.46, w * 0.34, [255, 150, 190], 0.2, 1.2, 1);
  rGlow(ctx, w * 0.68, h * 0.42, w * 0.34, [110, 200, 255], 0.22, 1.2, 1);
  rGlow(ctx, w * 0.5, h * 0.88, w * 0.46, [130, 90, 220], 0.22, 1.5, 0.6);
  paintStars(ctx, w, h, 301, 700, 1, 0.95);
  // distant heart constellation (very faint)
  const heartPts: Array<[number, number]> = [];
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    heartPts.push([w * 0.5 + (x / 17) * w * 0.27, h * 0.5 + (y / 17) * h * 0.3]);
  }
  ctx.save();
  ctx.setLineDash([3, 12]);
  ctx.strokeStyle = 'rgba(200,190,255,0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  heartPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  const rnd = mulberry32(302);
  for (const p of heartPts) softCircle(ctx, p[0], p[1], 7, [220, 210, 255], 0.75);
  // ribbon of light connecting the two souls
  const A: [number, number] = [w * 0.33, h * 0.52];
  const B: [number, number] = [w * 0.69, h * 0.4];
  for (let lane = 0; lane < 3; lane++) {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = A[0] + (B[0] - A[0]) * t;
      const y = A[1] + (B[1] - A[1]) * t + Math.sin(t * Math.PI) * h * (-0.1 - lane * 0.05) * (lane === 1 ? 0.45 : 1);
      pts.push([x, y]);
    }
    glowLine(ctx, pts, lane === 0 ? [255, 190, 170] : lane === 1 ? [255, 236, 214] : [150, 210, 255], lane === 1 ? 2 : 4.5, 0.8);
  }
  paintDust(ctx, w, h, 303, 170, A[0], A[1], B[0], B[1], 120, [[255, 220, 200], [180, 226, 255], [255, 255, 255]], 0.75);
  // warm soul
  rGlow(ctx, A[0], A[1], h * 0.3, [255, 170, 140], 0.42);
  rGlow(ctx, A[0], A[1], h * 0.14, [255, 210, 180], 0.8);
  rGlow(ctx, A[0], A[1], h * 0.062, [255, 248, 236], 0.98);
  // cool soul
  rGlow(ctx, B[0], B[1], h * 0.27, [90, 190, 255], 0.42);
  rGlow(ctx, B[0], B[1], h * 0.12, [160, 226, 255], 0.8);
  rGlow(ctx, B[0], B[1], h * 0.054, [236, 250, 255], 0.98);
  // orbit paths around each soul
  const orbits: Array<{ c: [number, number]; r: number; col: RGB; tilt: number }> = [
    { c: A, r: h * 0.15, col: [255, 214, 180], tilt: -0.3 },
    { c: B, r: h * 0.135, col: [170, 224, 255], tilt: 0.32 },
    { c: A, r: h * 0.22, col: [255, 190, 220], tilt: 0.24 },
  ];
  for (const { c: C, r: R, col, tilt } of orbits) {
    ctx.save();
    ctx.translate(C[0], C[1]);
    ctx.rotate(tilt);
    ctx.scale(1, 0.38);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(col, 0.55);
    ctx.lineWidth = 2.2;
    ctx.shadowColor = rgba(col, 0.8);
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }
  // floating tiny orbs
  for (let i = 0; i < 16; i++) {
    const x = w * between(rnd, 0.06, 0.94);
    const y = h * between(rnd, 0.1, 0.8);
    const rr = between(rnd, 4, 13);
    const c: RGB = i % 2 ? [255, 200, 170] : [150, 214, 255];
    softCircle(ctx, x, y, rr * 4, c, 0.45);
    ctx.fillStyle = rgba([255, 255, 255], 0.9);
    ctx.beginPath();
    ctx.arc(x, y, rr * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  paintSparkles(ctx, w, h, 304, 18, { x: w * 0.08, y: h * 0.08, w: w * 0.84, h: h * 0.8 });
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.34, w * 0.5, h * 0.48, w * 0.72);
  vg.addColorStop(0, 'rgba(3,4,16,0)');
  vg.addColorStop(1, 'rgba(3,4,16,0.72)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawBg04(ctx: Ctx, w: number, h: number) {
  // Birthday Moment: warm bokeh ballroom under string lights
  vGrad(ctx, w, h, [[0, '#160a24'], [0.45, '#34112f'], [0.78, '#63243c'], [1, '#2a0e26']]);
  rGlow(ctx, w * 0.5, h * 0.52, w * 0.44, [255, 166, 120], 0.36, 1.3, 0.95);
  rGlow(ctx, w * 0.2, h * 0.3, w * 0.3, [255, 130, 190], 0.24);
  rGlow(ctx, w * 0.82, h * 0.36, w * 0.3, [150, 140, 255], 0.22);
  rGlow(ctx, w * 0.5, h * 0.56, w * 0.16, [255, 230, 190], 0.55);
  // soft bokeh field
  const rnd = mulberry32(401);
  const bokeh: RGB[] = [[255, 190, 130], [255, 150, 190], [190, 160, 255], [126, 227, 215], [255, 232, 200]];
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w;
    const y = rnd() * h * 0.92;
    const rr = 12 + Math.pow(rnd(), 1.7) * 84;
    const c = bokeh[Math.floor(rnd() * bokeh.length) % bokeh.length];
    const a = between(rnd, 0.04, 0.15);
    const g = ctx.createRadialGradient(x, y, rr * 0.1, x, y, rr);
    g.addColorStop(0, rgba(c, a * 0.6));
    g.addColorStop(0.78, rgba(c, a));
    g.addColorStop(0.93, rgba(c, a * 1.3));
    g.addColorStop(1, rgba(c, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // string lights: two catenary garlands
  const garland = (x0: number, y0: number, x1: number, y1: number, sag: number, n: number, seed: number) => {
    const r = mulberry32(seed);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,232,210,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag + 6;
      const c = bokeh[(i + seed) % bokeh.length];
      softCircle(ctx, x, y, 46, c, 0.42);
      rGlow(ctx, x, y, 12, [255, 250, 235], 0.95);
      softCircle(ctx, x, y + 2, 4, [255, 255, 255], 0.95);
      if (r() < 0.2) glowSparkle(ctx, x + between(r, -30, 30), y + between(r, -24, 24), between(r, 5, 10), [255, 250, 230], 0.8);
    }
  };
  garland(-30, h * 0.07, w * 0.56, h * 0.1, h * 0.17, 13, 2);
  garland(w * 0.44, h * 0.1, w + 30, h * 0.06, h * 0.18, 13, 4);
  garland(w * 0.18, h * 0.19, w * 0.82, h * 0.2, h * 0.08, 9, 6);
  // floating balloons (soft silhouettes)
  const balloons: Array<[number, number, number, RGB]> = [
    [w * 0.09, h * 0.42, h * 0.07, [255, 150, 196]],
    [w * 0.14, h * 0.56, h * 0.055, [126, 227, 215]],
    [w * 0.9, h * 0.4, h * 0.075, [190, 165, 255]],
    [w * 0.85, h * 0.56, h * 0.05, [255, 208, 150]],
  ];
  for (const [bx, by, br, c] of balloons) {
    softCircle(ctx, bx, by, br * 2.4, c, 0.22);
    const g = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.4, br * 0.1, bx, by, br * 1.15);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.3, rgba(c, 0.9));
    g.addColorStop(1, rgba([c[0] * 0.45, c[1] * 0.35, c[2] * 0.55] as RGB, 0.85));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(bx, by, br * 0.86, br, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,225,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx, by + br);
    ctx.quadraticCurveTo(bx + br * 0.4, by + br * 2, bx - br * 0.1, by + br * 3.2);
    ctx.stroke();
  }
  // confetti
  const ccols: RGB[] = [[126, 227, 215], [255, 185, 217], [201, 184, 255], [255, 208, 140], [255, 255, 255]];
  for (let i = 0; i < 150; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const c = ccols[Math.floor(rnd() * ccols.length) % ccols.length];
    const s = between(rnd, 3, 9);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    ctx.globalAlpha = between(rnd, 0.3, 0.85);
    ctx.fillStyle = rgba(c, 0.95);
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.roundRect(-s, -s * 0.35, s * 2.2, s * 0.75, s * 0.25);
      ctx.fill();
    } else if (i % 3 === 1) {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      heartPath(ctx, 0, 0, s * 1.6);
      ctx.fill();
    }
    ctx.restore();
  }
  paintSparkles(ctx, w, h, 402, 20, { x: 0, y: 0, w, h: h * 0.9 });
  paintDust(ctx, w, h, 403, 90, w * 0.2, h, w * 0.8, h * 0.2, 100, [[255, 214, 160], [255, 180, 200], [255, 240, 214]], 0.5);
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.36, w * 0.5, h * 0.5, w * 0.72);
  vg.addColorStop(0, 'rgba(12,4,20,0)');
  vg.addColorStop(1, 'rgba(12,4,20,0.74)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawBg05(ctx: Ctx, w: number, h: number) {
  // Our Little Galaxy: a spiral galaxy overhead + one small ringed world
  vGrad(ctx, w, h, [[0, '#04061a'], [0.5, '#0b1036'], [0.82, '#17124a'], [1, '#05061a']]);
  rGlow(ctx, w * 0.64, h * 0.36, w * 0.4, [120, 90, 240], 0.24, 1.2, 0.9);
  rGlow(ctx, w * 0.2, h * 0.76, w * 0.32, [80, 190, 240], 0.2, 1.2, 0.9);
  // milky dust diagonal
  ctx.save();
  ctx.translate(w * 0.45, h * 0.5);
  ctx.rotate(-0.36);
  const mg = ctx.createLinearGradient(0, -h * 0.16, 0, h * 0.16);
  mg.addColorStop(0, 'rgba(140,160,255,0)');
  mg.addColorStop(0.45, 'rgba(170,190,255,0.15)');
  mg.addColorStop(0.55, 'rgba(255,210,235,0.13)');
  mg.addColorStop(1, 'rgba(140,160,255,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(-w, -h * 0.16, w * 2, h * 0.32);
  ctx.restore();
  paintStars(ctx, w, h, 501, 780, 1, 1);
  // spiral galaxy
  const gx = w * 0.65;
  const gy = h * 0.37;
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(-0.42);
  ctx.scale(1, 0.55);
  rGlow(ctx, 0, 0, h * 0.34, [130, 110, 255], 0.42);
  rGlow(ctx, 0, 0, h * 0.2, [255, 190, 190], 0.42);
  const armCols: RGB[] = [[170, 200, 255], [220, 180, 255], [255, 200, 200], [150, 230, 240], [255, 225, 190]];
  const rnd = mulberry32(502);
  for (let arm = 0; arm < 4; arm++) {
    for (let lane = 0; lane < 2; lane++) {
      const pts: Array<[number, number]> = [];
      const base = arm * (Math.PI / 2) + lane * 0.22;
      for (let i = 0; i <= 34; i++) {
        const t = i / 34;
        const a = base + t * Math.PI * 1.55;
        const rr = h * (0.035 + Math.pow(t, 0.9) * 0.52) * (lane ? 1.06 : 1);
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      glowLine(ctx, pts, armCols[(arm * 2 + lane) % armCols.length], lane ? 3.2 : 6.5, lane ? 0.55 : 0.68);
      for (let k = 0; k < 26; k++) {
        const t = Math.pow(rnd(), 0.8);
        const a = base + t * Math.PI * 1.55 + between(rnd, -0.08, 0.08);
        const rr = h * (0.04 + Math.pow(t, 0.9) * 0.52);
        softCircle(ctx, Math.cos(a) * rr + between(rnd, -18, 18), Math.sin(a) * rr + between(rnd, -18, 18), between(rnd, 3, 14), pick(rnd, armCols), between(rnd, 0.35, 0.8));
      }
    }
  }
  rGlow(ctx, 0, 0, h * 0.11, [255, 246, 232], 0.95);
  rGlow(ctx, 0, 0, h * 0.04, [255, 255, 255], 1);
  ctx.restore();
  // ringed little planet
  const px = w * 0.21;
  const py = h * 0.72;
  const pr = h * 0.078;
  rGlow(ctx, px - pr * 0.3, py - pr * 0.3, pr * 2.8, [120, 210, 255], 0.26);
  const pg = ctx.createRadialGradient(px - pr * 0.45, py - pr * 0.45, pr * 0.1, px, py, pr * 1.05);
  pg.addColorStop(0, '#dff8ff');
  pg.addColorStop(0.35, '#7fd3ea');
  pg.addColorStop(0.75, '#3b5fae');
  pg.addColorStop(1, '#131a48');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  // bands
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = pr * 0.08;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(px, py + i * pr * 0.3, pr * 1.1, pr * 0.16, -0.2, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  // ring
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.34);
  ctx.scale(1, 0.3);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, pr * (1.5 + i * 0.2), 0, Math.PI * 2);
    ctx.strokeStyle = i === 1 ? 'rgba(255,214,170,0.85)' : 'rgba(160,224,255,0.7)';
    ctx.lineWidth = 4.5 - i;
    ctx.shadowColor = i === 1 ? 'rgba(255,200,140,0.9)' : 'rgba(150,220,255,0.9)';
    ctx.shadowBlur = 14;
    ctx.stroke();
  }
  ctx.restore();
  // small moon
  const mx = w * 0.31;
  const my = h * 0.62;
  rGlow(ctx, mx, my, 36, [255, 214, 180], 0.7);
  softCircle(ctx, mx, my, 15, [255, 244, 228], 0.95);
  // comets
  const r3 = mulberry32(503);
  for (let i = 0; i < 6; i++) {
    const x = w * between(r3, 0.08, 0.8);
    const y = h * between(r3, 0.08, 0.6);
    const len = between(r3, 60, 190);
    const g = ctx.createLinearGradient(x, y, x + len, y + len * 0.42);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(160,210,255,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + len * 0.42);
    ctx.stroke();
  }
  paintSparkles(ctx, w, h, 504, 18, { x: 0, y: 0, w, h }, 0.9);
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.34, w * 0.5, h * 0.5, w * 0.72);
  vg.addColorStop(0, 'rgba(3,4,16,0)');
  vg.addColorStop(1, 'rgba(3,4,16,0.74)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawBg06(ctx: Ctx, w: number, h: number) {
  // Love Through Dimensions: receding glass doorways in perspective
  vGrad(ctx, w, h, [[0, '#05071c'], [0.45, '#0d0d30'], [0.8, '#1a1348'], [1, '#06061a']]);
  rGlow(ctx, w * 0.6, h * 0.48, w * 0.4, [110, 110, 250], 0.26, 1.2, 1);
  paintStars(ctx, w, h, 601, 560, 1, 0.95);
  const vx = w * 0.6;
  const vy = h * 0.48;
  rGlow(ctx, vx, vy, h * 0.22, [255, 240, 255], 0.75);
  rGlow(ctx, vx, vy, h * 0.09, [255, 255, 255], 0.95);
  const frames: Array<{ x: number; y: number; w: number; h: number; rot: number; c: RGB; depth: number }> = [
    { x: 0.06, y: 0.52, w: 262, h: 690, rot: -0.07, c: [126, 227, 215], depth: 0.9 },
    { x: 0.25, y: 0.5, w: 200, h: 520, rot: -0.04, c: [120, 170, 255], depth: 0.75 },
    { x: 0.39, y: 0.49, w: 150, h: 400, rot: -0.02, c: [201, 184, 255], depth: 0.6 },
    { x: 0.49, y: 0.485, w: 110, h: 300, rot: 0, c: [255, 170, 214], depth: 0.48 },
    { x: 0.565, y: 0.48, w: 78, h: 220, rot: 0.015, c: [255, 208, 160], depth: 0.36 },
    { x: 0.73, y: 0.5, w: 210, h: 540, rot: 0.035, c: [255, 150, 200], depth: 0.8 },
    { x: 0.9, y: 0.53, w: 250, h: 660, rot: 0.06, c: [150, 170, 255], depth: 0.95 },
  ];
  // floor reflections first
  for (const f of frames) {
    const fx = w * f.x;
    const fy = h * f.y + f.h * 0.5;
    const g = ctx.createLinearGradient(0, fy, 0, fy + 220 * f.depth);
    g.addColorStop(0, rgba(f.c, 0.3));
    g.addColorStop(1, rgba(f.c, 0));
    ctx.fillStyle = g;
    ctx.fillRect(fx - f.w * 0.42, fy, f.w * 0.84, 230 * f.depth);
  }
  // far to near
  [...frames].sort((a, b) => a.depth - b.depth).forEach((f) => {
    const fx = w * f.x;
    const fy = h * f.y;
    const fw = f.w * (w / 1920);
    const fh = f.h * (h / 1080);
    const d = f.depth;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(f.rot);
    // glass pane
    const gg = ctx.createLinearGradient(0, -fh / 2, fw * 0.3, fh / 2);
    gg.addColorStop(0, 'rgba(255,255,255,0.2)');
    gg.addColorStop(0.4, rgba(f.c, 0.2));
    gg.addColorStop(0.7, rgba(f.c, 0.07));
    gg.addColorStop(1, 'rgba(255,255,255,0.16)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.roundRect(-fw / 2, -fh / 2, fw, fh, fw * 0.16);
    ctx.fill();
    // inner window portal
    const iw = fw * 0.72;
    const ih = fh * 0.8;
    const ig = ctx.createLinearGradient(0, -ih / 2, 0, ih / 2);
    ig.addColorStop(0, rgba(f.c, 0.75 * d + 0.15));
    ig.addColorStop(0.5, 'rgba(255,255,255,0.85)');
    ig.addColorStop(1, rgba(f.c, 0.6 * d + 0.1));
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-iw / 2, -ih / 2, iw, ih, iw * 0.2);
    ctx.clip();
    ctx.fillStyle = ig;
    ctx.fillRect(-iw / 2, -ih / 2, iw, ih);
    // swirl streaks inside window
    const rr = mulberry32(610 + Math.round(f.depth * 100));
    for (let i = 0; i < 9; i++) {
      const sx = between(rr, -iw * 0.45, iw * 0.45);
      const sy = between(rr, -ih * 0.45, ih * 0.45);
      softCircle(ctx, sx, sy, between(rr, 10, 40), [255, 255, 255], 0.35);
    }
    ctx.restore();
    // frame glow
    ctx.strokeStyle = rgba([235, 246, 255], 0.85);
    ctx.lineWidth = 3 + d * 3;
    ctx.shadowColor = rgba(f.c, 0.95);
    ctx.shadowBlur = 28 + d * 16;
    ctx.beginPath();
    ctx.roundRect(-fw / 2, -fh / 2, fw, fh, fw * 0.16);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(f.c, 0.75);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-fw * 0.435, -fh * 0.47, fw * 0.87, fh * 0.94, fw * 0.13);
    ctx.stroke();
    // glint
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-fw * 0.36, -fh * 0.4);
    ctx.lineTo(-fw * 0.3, -fh * 0.38);
    ctx.stroke();
    ctx.restore();
  });
  // streams of particles flowing toward the vanishing point
  paintDust(ctx, w, h, 602, 200, w * 0.05, h * 0.52, vx, vy, 90, [[160, 230, 255], [220, 190, 255], [255, 200, 220], [255, 240, 210]], 0.65);
  paintDust(ctx, w, h, 603, 200, w * 0.95, h * 0.52, vx, vy, 90, [[160, 230, 255], [220, 190, 255], [255, 200, 220], [255, 240, 210]], 0.65);
  paintSparkles(ctx, w, h, 604, 18, { x: w * 0.04, y: h * 0.06, w: w * 0.92, h: h * 0.84 });
  const vg = ctx.createRadialGradient(w * 0.56, h * 0.48, h * 0.3, w * 0.56, h * 0.48, w * 0.76);
  vg.addColorStop(0, 'rgba(3,4,16,0)');
  vg.addColorStop(1, 'rgba(3,4,16,0.78)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawBg07(ctx: Ctx, w: number, h: number) {
  // The Final Light: warm white-gold radiance, the closing dawn
  vGrad(ctx, w, h, [[0, '#100818'], [0.45, '#2c1338'], [0.74, '#6b2d48'], [0.88, '#b45c52'], [1, '#3a1830']]);
  rGlow(ctx, w * 0.56, h * 0.5, w * 0.5, [255, 170, 110], 0.34, 1.3, 1);
  rGlow(ctx, w * 0.25, h * 0.35, w * 0.3, [190, 120, 255], 0.18);
  rGlow(ctx, w * 0.82, h * 0.32, w * 0.24, [255, 120, 170], 0.16);
  const cx = w * 0.56;
  const cy = h * 0.47;
  // rays
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = 'lighter';
  const rnd = mulberry32(701);
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + rnd() * 0.06;
    const len = h * between(rnd, 0.55, 1.15);
    const spread = between(rnd, 0.012, 0.05);
    const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    g.addColorStop(0, `rgba(255,236,206,${between(rnd, 0.2, 0.42)})`);
    g.addColorStop(0.5, 'rgba(255,196,150,0.1)');
    g.addColorStop(1, 'rgba(255,170,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - spread) * len, Math.sin(a - spread) * len);
    ctx.lineTo(Math.cos(a + spread) * len, Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // concentric halo rings
  for (let i = 0; i < 4; i++) {
    const R = h * (0.19 + i * 0.115);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.94);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,236,210,${0.36 - i * 0.07})`;
    ctx.lineWidth = 3 - i * 0.5;
    ctx.shadowColor = 'rgba(255,210,160,0.9)';
    ctx.shadowBlur = 24;
    ctx.setLineDash([R * 0.1, R * 0.05]);
    ctx.stroke();
    ctx.restore();
  }
  rGlow(ctx, cx, cy, h * 0.3, [255, 210, 160], 0.6);
  rGlow(ctx, cx, cy, h * 0.14, [255, 244, 228], 0.92);
  rGlow(ctx, cx, cy, h * 0.06, [255, 255, 255], 1);
  // horizon warm band
  const hy = h * 0.82;
  const hg = ctx.createLinearGradient(0, hy - 30, 0, hy + 50);
  hg.addColorStop(0, 'rgba(255,190,140,0)');
  hg.addColorStop(0.45, 'rgba(255,206,160,0.42)');
  hg.addColorStop(1, 'rgba(255,170,130,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, hy - 30, w, 84);
  // rising motes and hearts
  paintStars(ctx, w, h, 702, 360, 0.7, 0.85);
  paintDust(ctx, w, h, 703, 230, w * 0.14, h * 0.98, w * 0.86, h * 0.16, 150, [[255, 224, 170], [255, 190, 200], [255, 246, 224], [200, 220, 255]], 0.72);
  for (let i = 0; i < 12; i++) {
    const a = i * 1.9;
    const rr = h * (0.28 + (i % 4) * 0.075);
    const hx = cx + Math.cos(a) * rr * 1.55;
    const hy2 = cy + Math.sin(a) * rr * 0.95;
    glowHeart(ctx, hx, hy2, between(rnd, 14, 34), i % 3 === 0 ? [255, 190, 214] : i % 3 === 1 ? [255, 216, 170] : [255, 170, 190], between(rnd, -0.4, 0.4), between(rnd, 0.55, 0.9));
  }
  paintSparkles(ctx, w, h, 704, 24, { x: w * 0.06, y: h * 0.06, w: w * 0.88, h: h * 0.84 });
  const vg = ctx.createRadialGradient(w * 0.54, h * 0.5, h * 0.36, w * 0.54, h * 0.5, w * 0.74);
  vg.addColorStop(0, 'rgba(10,4,16,0)');
  vg.addColorStop(1, 'rgba(10,4,16,0.78)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawEnvPortal01(ctx: Ctx, w: number, h: number) {
  // Inside the dimensional portal: concentric light gates rushing toward the viewer
  vGrad(ctx, w, h, [[0, '#03030d'], [0.5, '#0b0a2c'], [1, '#04040f']]);
  const cx = w * 0.5;
  const cy = h * 0.5;
  rGlow(ctx, cx, cy, h * 0.5, [120, 90, 255], 0.42);
  rGlow(ctx, cx, cy, h * 0.26, [80, 200, 255], 0.62);
  // vortex core
  const rnd = mulberry32(801);
  ctx.save();
  ctx.translate(cx, cy);
  for (let arm = 0; arm < 7; arm++) {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const a = arm * 0.9 + t * Math.PI * 1.6;
      const rr = h * 0.03 + t * h * 0.2;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    glowLine(ctx, pts, arm % 2 ? [190, 170, 255] : [140, 232, 255], 3.2, 0.75);
  }
  ctx.restore();
  rGlow(ctx, cx, cy, h * 0.09, [255, 255, 255], 0.98);
  // receding rings
  const ringDefs: Array<[number, number, number, number, RGB]> = [
    [0.14, 0.9, 1, 0.95, [255, 240, 250]],
    [0.22, 0.84, 1, 0.9, [160, 230, 255]],
    [0.33, 0.8, 1.1, 0.85, [190, 165, 255]],
    [0.47, 0.78, 1.15, 0.8, [255, 175, 215]],
    [0.64, 0.8, 1.15, 0.72, [140, 226, 240]],
    [0.85, 0.86, 1.08, 0.62, [255, 212, 170]],
  ];
  ringDefs.forEach(([rr, _sq, rot, alpha, c], idx) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((idx % 2 ? 1 : -1) * 0.12 + rot * 0.1);
    const rx = h * rr * 1.5;
    const ry = h * rr * 0.86;
    ctx.scale(1, ry / rx);
    // ring body
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    const body = ctx.createLinearGradient(-rx, -rx, rx, rx);
    body.addColorStop(0, rgba(c, alpha * 0.24));
    body.addColorStop(0.5, rgba(c, alpha * 0.05));
    body.addColorStop(1, rgba(c, alpha * 0.22));
    ctx.fillStyle = body;
    ctx.fill();
    // rim
    ctx.shadowColor = rgba(c, 0.95);
    ctx.shadowBlur = 30;
    ctx.strokeStyle = rgba(c, alpha);
    ctx.lineWidth = 10 - idx * 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.982, 0, Math.PI * 2);
    ctx.stroke();
    // dashes / tick marks along ring
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * Math.PI * 2 + idx;
      ctx.strokeStyle = rgba(c, 0.6);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rx * 0.93, Math.sin(a) * rx * 0.93);
      ctx.lineTo(Math.cos(a) * rx * 0.915, Math.sin(a) * rx * 0.915);
      ctx.stroke();
      if (k % 5 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rx * 0.97, Math.sin(a) * rx * 0.97, 5 - idx * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  });
  // speed dust radiating outward
  for (let i = 0; i < 220; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = h * (0.1 + Math.pow(rnd(), 0.8) * 0.8);
    const x = cx + Math.cos(a) * rr * 1.7;
    const y = cy + Math.sin(a) * rr;
    if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
    const c: RGB = i % 3 === 0 ? [255, 220, 190] : i % 3 === 1 ? [150, 230, 255] : [210, 180, 255];
    softCircle(ctx, x, y, between(rnd, 4, 14), c, between(rnd, 0.3, 0.8));
    if (rnd() < 0.16) glowSparkle(ctx, x, y, between(rnd, 7, 16), c, 0.85);
  }
  const vg = ctx.createRadialGradient(cx, cy, h * 0.34, cx, cy, w * 0.72);
  vg.addColorStop(0, 'rgba(2,2,10,0)');
  vg.addColorStop(1, 'rgba(2,2,10,0.82)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawEnvPortal02(ctx: Ctx, w: number, h: number) {
  // Dimensional gallery: floating glass portals suspended at different depths
  vGrad(ctx, w, h, [[0, '#04061a'], [0.45, '#0d0b30'], [0.8, '#1b1046'], [1, '#05051a']]);
  rGlow(ctx, w * 0.5, h * 0.48, w * 0.42, [110, 90, 250], 0.26, 1.3, 0.95);
  rGlow(ctx, w * 0.24, h * 0.72, w * 0.25, [126, 227, 215], 0.14);
  rGlow(ctx, w * 0.8, h * 0.28, w * 0.25, [255, 140, 200], 0.16);
  paintStars(ctx, w, h, 811, 640, 1, 0.95);
  const portals: Array<{ x: number; y: number; r: number; rot: number; c: RGB; depth: number; wide: number }> = [
    { x: 0.2, y: 0.56, r: 0.25, rot: -0.14, c: [126, 227, 215], depth: 0.95, wide: 1.12 },
    { x: 0.79, y: 0.44, r: 0.22, rot: 0.16, c: [255, 150, 200], depth: 0.9, wide: 1.05 },
    { x: 0.5, y: 0.32, r: 0.15, rot: -0.05, c: [160, 170, 255], depth: 0.62, wide: 1.3 },
    { x: 0.47, y: 0.7, r: 0.17, rot: 0.08, c: [255, 206, 150], depth: 0.7, wide: 1.15 },
    { x: 0.64, y: 0.74, r: 0.09, rot: 0.2, c: [200, 160, 255], depth: 0.4, wide: 1.0 },
    { x: 0.33, y: 0.24, r: 0.075, rot: -0.2, c: [140, 226, 240], depth: 0.36, wide: 1.0 },
    { x: 0.86, y: 0.76, r: 0.07, rot: 0.1, c: [255, 180, 210], depth: 0.32, wide: 1.0 },
    { x: 0.11, y: 0.24, r: 0.085, rot: 0.12, c: [190, 170, 255], depth: 0.34, wide: 1.0 },
  ];
  [...portals].sort((a, b) => a.depth - b.depth).forEach((p, idx) => {
    const R = h * p.r;
    ctx.save();
    ctx.translate(w * p.x, h * p.y);
    ctx.rotate(p.rot);
    // outer glass sliver
    const gw = R * 2.4 * p.wide;
    const gh = R * 2.75;
    const mg = ctx.createLinearGradient(-gw / 2, -gh / 2, gw / 2, gh / 2);
    mg.addColorStop(0, 'rgba(255,255,255,0.22)');
    mg.addColorStop(0.35, rgba(p.c, 0.16));
    mg.addColorStop(0.7, rgba(p.c, 0.05));
    mg.addColorStop(1, 'rgba(255,255,255,0.2)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.roundRect(-gw / 2, -gh / 2, gw, gh, gw * 0.18);
    ctx.fill();
    ctx.strokeStyle = rgba([240, 246, 255], 0.6);
    ctx.lineWidth = 2.2;
    ctx.shadowColor = rgba(p.c, 0.9);
    ctx.shadowBlur = 22;
    ctx.stroke();
    // vortex inside
    ctx.scale(p.wide, 1);
    rGlow(ctx, 0, 0, R * 1.15, p.c, 0.58);
    rGlow(ctx, 0, 0, R * 0.68, [90, 190, 255], 0.5);
    rGlow(ctx, 0, 0, R * 0.36, [255, 255, 255], 0.95);
    ctx.shadowBlur = 0;
    const rr = mulberry32(820 + idx * 7);
    for (let arm = 0; arm < 4; arm++) {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 22; i++) {
        const t = i / 22;
        const a = arm * 1.57 + t * Math.PI * 1.7;
        const rout = R * (0.08 + Math.pow(t, 0.85) * 0.78);
        pts.push([Math.cos(a) * rout, Math.sin(a) * rout]);
      }
      glowLine(ctx, pts, arm % 2 ? p.c : [255, 255, 255], 2.6, 0.72);
    }
    for (let i = 0; i < 26; i++) {
      const a = rr() * Math.PI * 2;
      const rout = Math.pow(rr(), 0.7) * R * 0.9;
      softCircle(ctx, Math.cos(a) * rout, Math.sin(a) * rout, between(rr, 2, 7), [255, 255, 255], between(rr, 0.35, 0.85));
    }
    // orbit rings
    ctx.scale(1 / p.wide, 1);
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, gw * (0.56 + i * 0.05), gh * (0.56 + i * 0.05), 0, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(p.c, 0.6 - i * 0.2);
      ctx.lineWidth = 2.2 - i * 0.6;
      ctx.shadowColor = rgba(p.c, 0.85);
      ctx.shadowBlur = 16;
      ctx.stroke();
    }
    ctx.restore();
  });
  // drifting shards
  const rnd = mulberry32(830);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const s = between(rnd, 4, 13);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillStyle = `rgba(${i % 2 ? '190,230,255' : '230,190,255'},${between(rnd, 0.2, 0.55)})`;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.6, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  paintSparkles(ctx, w, h, 831, 22, { x: 0, y: 0, w, h: h * 0.9 });
  paintDust(ctx, w, h, 832, 120, w * 0.1, h * 0.9, w * 0.9, h * 0.1, 140, [[160, 226, 255], [220, 190, 255], [255, 210, 180]], 0.55);
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.34, w * 0.5, h * 0.5, w * 0.72);
  vg.addColorStop(0, 'rgba(3,4,16,0)');
  vg.addColorStop(1, 'rgba(3,4,16,0.78)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawEnvCosmicTunnel(ctx: Ctx, w: number, h: number) {
  // Hyperspace tunnel: streaking light ribbons converging on a far star
  vGrad(ctx, w, h, [[0, '#04051a'], [0.5, '#0d0c34'], [1, '#06041a']]);
  const vx = w * 0.56;
  const vy = h * 0.48;
  rGlow(ctx, vx, vy, h * 0.36, [110, 90, 250], 0.4);
  rGlow(ctx, vx, vy, h * 0.16, [140, 226, 255], 0.55);
  const rnd = mulberry32(901);
  // nebula swirl bands around tunnel walls
  // concentric warp tubes around the vanishing star
  for (let i = 0; i < 6; i++) {
    const R = h * (0.34 + i * 0.1);
    const c: RGB = i % 4 === 0 ? [255, 160, 200] : i % 4 === 1 ? [126, 227, 215] : i % 4 === 2 ? [190, 170, 255] : [120, 170, 255];
    ctx.save();
    ctx.translate(vx, vy);
    ctx.scale(1.62, 0.84);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(c, 0.16 + (i % 2) * 0.05);
    ctx.lineWidth = 30 - i * 3.5;
    ctx.shadowColor = rgba(c, 0.5);
    ctx.shadowBlur = 44;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba([235, 248, 255], 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  // light streak ribbons
  const cols: RGB[] = [[126, 227, 215], [190, 170, 255], [255, 170, 210], [255, 212, 160], [140, 200, 255], [255, 255, 255]];
  for (let i = 0; i < 74; i++) {
    const a = rnd() * Math.PI * 2;
    const r0 = h * (0.12 + Math.pow(rnd(), 1.4) * 0.28);
    const len = h * between(rnd, 0.12, 0.46);
    const ex = 1.5;
    const sx = vx + Math.cos(a) * r0 * ex;
    const sy = vy + Math.sin(a) * r0 * 0.82;
    const tx = vx + Math.cos(a) * (r0 + len) * ex;
    const ty = vy + Math.sin(a) * (r0 + len) * 0.82;
    const c = cols[i % cols.length];
    const g = ctx.createLinearGradient(sx, sy, tx, ty);
    g.addColorStop(0, rgba(c, 0));
    g.addColorStop(0.45, rgba(c, between(rnd, 0.25, 0.6)));
    g.addColorStop(0.92, rgba([255, 255, 255], between(rnd, 0.6, 0.95)));
    g.addColorStop(1, rgba(c, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = g;
    ctx.lineWidth = between(rnd, 1.5, 5.5);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(
      (sx + tx) / 2 + Math.cos(a + 1.57) * between(rnd, -26, 26),
      (sy + ty) / 2 + Math.sin(a + 1.57) * between(rnd, -26, 26),
      tx,
      ty
    );
    ctx.stroke();
    ctx.restore();
    if (rnd() < 0.3) softCircle(ctx, tx, ty, between(rnd, 8, 22), c, 0.6);
  }
  // scattered stars & dust
  paintStars(ctx, w, h, 902, 300, 1, 0.8);
  for (let i = 0; i < 150; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.pow(rnd(), 0.6) * 0.72;
    softCircle(ctx, vx + Math.cos(a) * rr * w * 0.9, vy + Math.sin(a) * rr * h * 0.72, between(rnd, 3, 11), cols[i % cols.length], between(rnd, 0.25, 0.75));
  }
  // bright far star
  rGlow(ctx, vx, vy, h * 0.07, [255, 255, 255], 0.98);
  rGlow(ctx, vx, vy, h * 0.015, [255, 255, 255], 1);
  paintSparkles(ctx, w, h, 903, 20, { x: w * 0.06, y: h * 0.06, w: w * 0.88, h: h * 0.88 });
  const vg = ctx.createRadialGradient(vx, vy, h * 0.26, vx, vy, w * 0.72);
  vg.addColorStop(0, 'rgba(3,3,14,0)');
  vg.addColorStop(1, 'rgba(3,3,14,0.84)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

const DRAWERS: Record<Draw2DName, (ctx: Ctx, w: number, h: number) => void> = {
  'bg-quantum-awakening': (ctx, w, h) => drawBg01(ctx, w, h),
  'bg-quantum-portal': drawBg02,
  'bg-two-souls': drawBg03,
  'bg-birthday-moment': drawBg04,
  'bg-our-galaxy': drawBg05,
  'bg-love-dimensions': drawBg06,
  'bg-final-light': drawBg07,
  'env-portal-01': drawEnvPortal01,
  'env-portal-02': drawEnvPortal02,
  'env-cosmic-tunnel': drawEnvCosmicTunnel,
  'particles-motes': drawMotes,
  'particles-bokeh': drawBokeh,
  'particles-hearts': drawHearts,
  'particles-sparkles': drawSparkles,
  starfield: drawStarfield,
  'light-trail': drawLightTrail,
  'cosmic-energy': drawCosmicEnergy,
  'birthday-glow': drawBirthdayGlow,
  confetti: drawConfetti,
  vignette: drawVignette,
  'lens-flare': drawLensFlare,
  'light-leak': drawLightLeak,
  'film-grain': drawFilmGrain,
  constellation: drawConstellation,
  bunting: drawBunting,
  streamers: drawStreamers,
};

export function draw2D(name: Draw2DName, ctx: Ctx, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  DRAWERS[name](ctx, w, h);
}
