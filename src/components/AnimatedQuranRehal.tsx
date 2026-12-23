import React, { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

const IMG_W = 387;
const IMG_H = 292;
const PAD_TOP = 34; // Extra headroom so the arching page crest never clips
const CANVAS_W = IMG_W;
const CANVAS_H = IMG_H + PAD_TOP;

// Exact measured pixel coordinates matching public/assets/quran-rehal.png
const SPINE_TOP: Point = { x: 197, y: 64 + PAD_TOP };
const SPINE_BOT: Point = { x: 197, y: 176 + PAD_TOP };

const R_TOP: Point = { x: 302, y: 6 + PAD_TOP };
const R_BOT: Point = { x: 327, y: 104 + PAD_TOP };

const L_TOP: Point = { x: 90, y: 6 + PAD_TOP };
const L_BOT: Point = { x: 65, y: 104 + PAD_TOP };

const STRIPS = 22;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Computes the 3D-projected turning page outer edge (top & bottom) along a
 * symmetrical arc strictly centered on the real open Mushaf spine.
 * progress: 0 = resting on Right page, 0.5 = upright above spine, 1 = resting on Left page.
 */
function getEdgeAtProgress(progress: number): { top: Point; bot: Point } {
  const theta = progress * Math.PI;
  const c = Math.cos(theta); // 1 -> 0 -> -1
  const s = Math.sin(theta); // 0 -> 1 -> 0

  // Smooth X interpolation across spine (right -> center -> left)
  const midTopX = (R_TOP.x + L_TOP.x) / 2;
  const halfTopW = (R_TOP.x - L_TOP.x) / 2;
  const midBotX = (R_BOT.x + L_BOT.x) / 2;
  const halfBotW = (R_BOT.x - L_BOT.x) / 2;

  // Lift smoothly upward at mid-turn while remaining strictly vertical over the spine
  const baseTopY = lerp(R_TOP.y, L_TOP.y, progress);
  const baseBotY = lerp(R_BOT.y, L_BOT.y, progress);

  return {
    top: {
      x: midTopX + halfTopW * c,
      y: baseTopY - s * 30,
    },
    bot: {
      x: midBotX + halfBotW * c,
      y: baseBotY - s * 22,
    },
  };
}

/**
 * Draws a single textured quad slice using a 2-triangle affine transform,
 * producing zero blanks and razor-sharp perspective matching the real Mushaf photo.
 */
function drawQuadSlice(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx: number,
  sw: number,
  sh: number,
  p0: Point, // top-left (closer to spine or outer)
  p1: Point, // top-right
  p2: Point, // bot-right
  p3: Point  // bot-left
) {
  // Small horizontal overlap (0.45px) prevents sub-pixel hairline seams between strips
  const drawTri = (
    u0: number, v0: number,
    u1: number, v1: number,
    u2: number, v2: number,
    a: Point, b: Point, c: Point
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.clip();

    const denom = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
    if (Math.abs(denom) < 0.0001) {
      ctx.restore();
      return;
    }

    const m11 = (a.x * (v1 - v2) + b.x * (v2 - v0) + c.x * (v0 - v1)) / denom;
    const m12 = (a.y * (v1 - v2) + b.y * (v2 - v0) + c.y * (v0 - v1)) / denom;
    const m21 = (a.x * (u2 - u1) + b.x * (u0 - u2) + c.x * (u1 - u0)) / denom;
    const m22 = (a.y * (u2 - u1) + b.y * (u0 - u2) + c.y * (u1 - u0)) / denom;
    const dx =
      (a.x * (u1 * v2 - u2 * v1) +
        b.x * (u2 * v0 - u0 * v2) +
        c.x * (u0 * v1 - u1 * v0)) /
      denom;
    const dy =
      (a.y * (u1 * v2 - u2 * v1) +
        b.y * (u2 * v0 - u0 * v2) +
        c.y * (u0 * v1 - u1 * v0)) /
      denom;

    ctx.transform(m11, m12, m21, m22, dx, dy);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  };

  drawTri(sx, 0, sx + sw, 0, sx + sw, sh, p0, p1, p2);
  drawTri(sx, 0, sx + sw, sh, sx, sh, p0, p2, p3);
}

export const AnimatedQuranRehal: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rightImg = new Image();
    const leftImg = new Image();
    let loaded = 0;
    let rafId = 0;
    let stopped = false;

    const REST_MS = 1100;
    const TURN_MS = 2400;
    const CYCLE_MS = REST_MS + TURN_MS;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (stopped) return;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed >= REST_MS) {
        const rawT = (elapsed - REST_MS) / TURN_MS;
        const p = easeInOutCubic(rawT);
        const s = Math.sin(p * Math.PI);
        const edge = getEdgeAtProgress(p);

        // 1. Cast soft grounded shadow across the resting page underneath the lifted leaf
        ctx.save();
        if (p < 0.5) {
          ctx.beginPath();
          ctx.moveTo(SPINE_TOP.x, SPINE_TOP.y);
          ctx.lineTo(R_TOP.x, R_TOP.y);
          ctx.lineTo(R_BOT.x, R_BOT.y);
          ctx.lineTo(SPINE_BOT.x, SPINE_BOT.y);
          ctx.closePath();
          ctx.clip();
          const grad = ctx.createLinearGradient(SPINE_TOP.x, SPINE_TOP.y, R_TOP.x, R_TOP.y);
          grad.addColorStop(0, `rgba(62, 34, 10, ${0.28 * s})`);
          grad.addColorStop(0.55, `rgba(62, 34, 10, ${0.1 * s})`);
          grad.addColorStop(1, 'rgba(62, 34, 10, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(SPINE_TOP.x, 0, 150, CANVAS_H);
        } else {
          ctx.beginPath();
          ctx.moveTo(L_TOP.x, L_TOP.y);
          ctx.lineTo(SPINE_TOP.x, SPINE_TOP.y);
          ctx.lineTo(SPINE_BOT.x, SPINE_BOT.y);
          ctx.lineTo(L_BOT.x, L_BOT.y);
          ctx.closePath();
          ctx.clip();
          const grad = ctx.createLinearGradient(SPINE_TOP.x, SPINE_TOP.y, L_TOP.x, L_TOP.y);
          grad.addColorStop(0, `rgba(62, 34, 10, ${0.28 * s})`);
          grad.addColorStop(0.55, `rgba(62, 34, 10, ${0.1 * s})`);
          grad.addColorStop(1, 'rgba(62, 34, 10, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(50, 0, 155, CANVAS_H);
        }
        ctx.restore();

        // 2. Choose REAL Mushaf texture for front (right page) vs back (left page)
        const isFront = p < 0.5;
        const tex = isFront ? rightImg : leftImg;
        const tw = tex.naturalWidth;
        const th = tex.naturalHeight;

        // Compute gently arched spine -> outer curve points (natural paper bow)
        const topPts: Point[] = [];
        const botPts: Point[] = [];
        const bowDir = isFront ? -1 : -1; // Always bows gently upward like real thin paper
        const bowAmp = s * 14;

        for (let i = 0; i <= STRIPS; i++) {
          const u = i / STRIPS; // 0 = spine, 1 = outer edge
          const bow = Math.sin(u * Math.PI) * bowAmp * bowDir;
          // Subtle soft lag near outer edge for lifelike paper whip
          const lagX = Math.sin(u * Math.PI) * (p < 0.5 ? -6 : 6) * s;
          topPts.push({
            x: lerp(SPINE_TOP.x, edge.top.x, u) + lagX,
            y: lerp(SPINE_TOP.y, edge.top.y, u) + bow,
          });
          botPts.push({
            x: lerp(SPINE_BOT.x, edge.bot.x, u) + lagX,
            y: lerp(SPINE_BOT.y, edge.bot.y, u) + bow,
          });
        }

        // Draw textured strips along the curve
        // Keep slight fade only at very start/end (first/last 6%) so transition into photo is invisible
        const edgeFade = Math.min(1, rawT / 0.06, (1 - rawT) / 0.06);
        ctx.save();
        ctx.globalAlpha = edgeFade;

        for (let i = 0; i < STRIPS; i++) {
          const u0 = i / STRIPS;
          const u1 = (i + 1) / STRIPS;

          // Front (right page): u=0 (spine) maps to tex x=0, u=1 (outer) maps to tex x=tw
          // Back (left page): u=0 (spine) maps to tex x=tw, u=1 (outer) maps to tex x=0
          const sx0 = isFront ? u0 * tw : (1 - u0) * tw;
          const sx1 = isFront ? u1 * tw : (1 - u1) * tw;
          const sx = Math.min(sx0, sx1);
          const sw = Math.max(1, Math.abs(sx1 - sx0) + 0.5);

          const pA = topPts[i];
          const pB = topPts[i + 1];
          const pC = botPts[i + 1];
          const pD = botPts[i];

          // When drawing left page back (reversed horizontal mapping), swap left/right quad corners
          if (isFront) {
            drawQuadSlice(ctx, tex, sx, sw, th, pA, pB, pC, pD);
          } else {
            drawQuadSlice(ctx, tex, sx, sw, th, pB, pA, pD, pC);
          }

          // Subtle natural light/shadow shading across the curving leaf
          const shadeAlpha = isFront
            ? (1 - u0) * 0.22 * s + Math.max(0, Math.sin(u0 * Math.PI) - 0.5) * 0.06
            : (1 - u0) * 0.2 * s;
          if (shadeAlpha > 0.005) {
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.lineTo(pC.x, pC.y);
            ctx.lineTo(pD.x, pD.y);
            ctx.closePath();
            ctx.fillStyle = `rgba(74, 42, 16, ${shadeAlpha})`;
            ctx.fill();
          }
        }

        // Crisp subtle warm-gold page outer rim highlight so the moving sheet reads clearly
        ctx.beginPath();
        ctx.moveTo(topPts[STRIPS].x, topPts[STRIPS].y);
        ctx.lineTo(botPts[STRIPS].x, botPts[STRIPS].y);
        ctx.strokeStyle = `rgba(148, 92, 42, ${0.55 * s})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const onLoad = () => {
      loaded += 1;
      if (loaded === 2 && !stopped) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rightImg.onload = onLoad;
    leftImg.onload = onLoad;
    rightImg.src = '/assets/quran-page-right.png';
    leftImg.src = '/assets/quran-page-left.png';

    return () => {
      stopped = true;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="anim-quran-float relative select-none">
      {/* Base crisp transparent Quran on carved wooden rehal */}
      <img
        src="/assets/quran-rehal.png"
        alt="المصحف الشريف على حامل خشبي"
        className="relative z-10 w-full h-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.32)]"
        draggable={false}
      />
      {/* Exact spine-aligned perspective canvas animating the REAL Quran pages turning RTL */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute left-0 right-0 z-20 w-full"
        style={{
          top: `${(-PAD_TOP / IMG_H) * 100}%`,
          height: `${(CANVAS_H / IMG_H) * 100}%`,
        }}
        aria-hidden="true"
      />
    </div>
  );
};
