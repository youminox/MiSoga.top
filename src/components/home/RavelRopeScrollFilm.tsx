"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a 16:9 frame (1600x900 virtual coordinates) of the MiSoga.top scroll film
 * recreating Ravel's 5-act tactile choreography adapted to jump rope training:
 * 0-3.5s: Warm cream canvas gym hills & crimson bearing sphere whipping a clean jump-rope arc
 * 3.5-6.2s: Deep cobalt steel-speed wave (#0a2a9c) with dual-bearing streaks ("Cobalto.")
 * 6.2-9.2s: Ochre/butter weighted-rope dunes (#7a4a00) with power impact rings ("Lastre.")
 * 9.2-12.2s: Rapid pull-back macro reveal of braided steel cable & knurled aluminum grip ("Espera.")
 * 12.2-15.0s: Warm editorial gym reveal: three training silhouettes framed by one crimson rope ("Una cuerda.")
 */
function renderRopeSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.save();
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const act1 = 1 - seg(t, 3.0, 4.4);
  const act2 = seg(t, 2.8, 4.3) * (1 - seg(t, 5.9, 7.1));
  const act3 = seg(t, 5.7, 7.0) * (1 - seg(t, 9.0, 10.4));
  const act4 = seg(t, 8.8, 10.3) * (1 - seg(t, 12.0, 13.4));
  const act5 = seg(t, 11.8, 13.8);

  // Subtle floor/canvas weave texture
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = "#100d0c";
  ctx.lineWidth = 1;
  for (let y = 80; y < H; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // ACT 1: Cream cable-knit training hills & crimson rope arc
  if (act1 > 0.01) {
    ctx.save();
    ctx.globalAlpha = act1;
    const shift = t * 140;

    // Distant warm mat hills
    ctx.fillStyle = "#dfd0c7";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) {
      const y = 510 + Math.sin((x + shift * 0.4) * 0.0042) * 58 + Math.cos(x * 0.002) * 26;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground cream textured hill
    ctx.fillStyle = "#efe4dc";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 30) {
      const y = 620 + Math.sin((x + shift * 0.8) * 0.0052) * 66;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Ribbed athletic floor grooves
    ctx.strokeStyle = "rgba(16,13,12,0.08)";
    ctx.lineWidth = 3;
    for (let k = 0; k < 14; k++) {
      const base = 640 + k * 22;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 60) {
        const y = base + Math.sin((x + shift * 0.8 + k * 25) * 0.0052) * 40;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Sweeping red jump rope trail
    const p1 = seg(t, 0, 3.6);
    const ballX = 480 + p1 * 920;
    const ballY = 580 - Math.sin(p1 * Math.PI) * 260;

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-40, 720);
    ctx.bezierCurveTo(260, 420, ballX - 240, ballY + 260, ballX, ballY);
    ctx.stroke();

    // Miniature jumper silhouette releasing the rope
    const jx = 240 - shift * 0.2;
    const jy = 645 - Math.abs(Math.sin(t * 6)) * 28;
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.arc(jx, jy - 68, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#100d0c";
    ctx.beginPath();
    ctx.moveTo(jx, jy - 52);
    ctx.lineTo(jx, jy - 8);
    ctx.moveTo(jx - 26, jy - 34);
    ctx.lineTo(jx + 28, jy - 34);
    ctx.moveTo(jx, jy - 8);
    ctx.lineTo(jx - 16, jy + 32);
    ctx.moveTo(jx, jy - 8);
    ctx.lineTo(jx + 18, jy + 32);
    ctx.stroke();

    // Foreground crimson yarn/bearing sphere
    drawCrimsonBearingBall(ctx, ballX, ballY, 54 - p1 * 12, t * 5.2);
    ctx.restore();
  }

  // ACT 2: Cobalt steel-speed wave ("Cobalto.")
  if (act2 > 0.01) {
    ctx.save();
    ctx.globalAlpha = act2;
    const p2 = seg(t, 3.2, 6.2);

    // Deep cobalt aerodynamic waves
    const grad = ctx.createLinearGradient(0, 340, 0, H);
    grad.addColorStop(0, "#173ec6");
    grad.addColorStop(0.55, "#0a2a9c");
    grad.addColorStop(1, "#06185c");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const wave =
        470 +
        Math.sin(x * 0.0055 - p2 * 4.5) * 110 +
        Math.cos(x * 0.012 + p2 * 3) * 32;
      ctx.lineTo(x, wave);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // High-RPM speed arcs (double-under motion streaks)
    ctx.strokeStyle = "rgba(236,224,216,0.38)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(
        480 + i * 24,
        520,
        210 + i * 32,
        125 + i * 16,
        -0.25 + p2 * 0.4,
        0.2,
        Math.PI * 1.45
      );
      ctx.stroke();
    }

    // Precision knurled speed handle on wave crest
    ctx.save();
    ctx.translate(470, 500 - Math.sin(p2 * Math.PI) * 35);
    ctx.rotate(-0.42 + p2 * 0.2);
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(-18, -95, 36, 190, 12);
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.fillRect(-18, -68, 36, 18);
    ctx.fillStyle = "#ece0d8";
    ctx.fillRect(-10, -112, 20, 20);
    ctx.restore();

    // Whipping crimson cable flying overhead
    const bx = 340 + p2 * 820;
    const by = 290 + Math.cos(p2 * Math.PI * 1.3) * 110;
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(470, 390);
    ctx.quadraticCurveTo(680, 140, bx, by);
    ctx.stroke();
    drawCrimsonBearingBall(ctx, bx, by, 42, t * 8);
    ctx.restore();
  }

  // ACT 3: Ochre / Butter weighted-rope dunes ("Lastre.")
  if (act3 > 0.01) {
    ctx.save();
    ctx.globalAlpha = act3;
    const p3 = seg(t, 6.0, 9.2);

    const duneGrad = ctx.createLinearGradient(0, 360, 0, H);
    duneGrad.addColorStop(0, "#e5b96b");
    duneGrad.addColorStop(0.55, "#b98026");
    duneGrad.addColorStop(1, "#7a4a00");
    ctx.fillStyle = duneGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 28) {
      const y = 480 + Math.sin(x * 0.0038 + p3 * 2.8) * 115 + Math.cos(x * 0.008) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Heavy braided battle-rope arcs
    ctx.strokeStyle = "#3f2400";
    ctx.lineWidth = 24;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(220, 740);
    ctx.bezierCurveTo(520, 360, 980, 420, 1280, 690);
    ctx.stroke();

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.setLineDash([28, 20]);
    ctx.beginPath();
    ctx.moveTo(220, 740);
    ctx.bezierCurveTo(520, 360, 980, 420, 1280, 690);
    ctx.stroke();
    ctx.setLineDash([]);

    // Weighted disc rolling down the dune
    const rx = 1060 - p3 * 420;
    const ry = 540 + Math.sin(p3 * 3) * 65;
    drawCrimsonBearingBall(ctx, rx, ry, 52, -t * 6.5);
    ctx.restore();
  }

  // ACT 4: Rapid pull-back macro reveal ("Espera.")
  if (act4 > 0.01) {
    ctx.save();
    ctx.globalAlpha = act4;
    const p4 = seg(t, 9.0, 12.2);

    // Stacked architectural color bands (cream, cobalt, ochre) pulling into a compact frame
    const scale = 1.65 - p4 * 0.95;
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#ece0d8";
    ctx.fillRect(-520, -320, 1040, 210);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-520, -110, 1040, 210);
    ctx.fillStyle = "#b98026";
    ctx.fillRect(-520, 100, 1040, 220);

    // Braided steel texture overlay
    ctx.strokeStyle = "rgba(16,13,12,0.16)";
    ctx.lineWidth = 6;
    for (let x = -500; x <= 500; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, -320);
      ctx.lineTo(x + 90, 320);
      ctx.stroke();
    }

    // Continuous crimson rope winding across all 3 bands
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-420, -240);
    ctx.bezierCurveTo(-120, -180, 260, -80, 320, 10);
    ctx.bezierCurveTo(380, 110, -190, 150, -60, 260);
    ctx.stroke();

    drawCrimsonBearingBall(ctx, -60, 260, 44, t * 4);
    ctx.restore();
  }

  // ACT 5: Final reveal — three athletes against warm backdrop framed by one crimson rope ("Una cuerda.")
  if (act5 > 0.01) {
    ctx.save();
    ctx.globalAlpha = act5;
    const p5 = seg(t, 12.0, 15.0);

    // Warm gym studio backdrop
    const bgGrad = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.5, 920);
    bgGrad.addColorStop(0, "#f2e7e0");
    bgGrad.addColorStop(1, "#d9cbc3");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Floor shadow ellipse
    ctx.fillStyle = "rgba(16,13,12,0.12)";
    ctx.beginPath();
    ctx.ellipse(W / 2, 785, 420, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left athlete (Cobalt speed specialist)
    drawAthleteCard(ctx, 515, 560, "#0a2a9c", "#ece0d8", -0.05);
    // Right athlete (Ochre weighted specialist)
    drawAthleteCard(ctx, 1085, 560, "#9b6414", "#ece0d8", 0.05);
    // Center athlete (Patterned triple-band jumper holding the crimson rope)
    drawCenterAthlete(ctx, 800, 540, p5);

    // Master continuous red jump rope arc circling the center jumper
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(645, 575);
    ctx.bezierCurveTo(600, 210, 1000, 210, 955, 575);
    ctx.stroke();

    // Handles in center jumper's hands
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(632, 560, 24, 56, 8);
    ctx.roundRect(944, 560, 24, 56, 8);
    ctx.fill();

    // Bearing emblem resting cleanly at apex
    drawCrimsonBearingBall(ctx, 800, 298, 30, p5 * Math.PI * 2);
    ctx.restore();
  }

  ctx.restore();
}

function drawCrimsonBearingBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Soft contact shadow
  ctx.fillStyle = "rgba(16,13,12,0.18)";
  ctx.beginPath();
  ctx.arc(4, 7, r, 0, Math.PI * 2);
  ctx.fill();

  // Main crimson body
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, "#e52b34");
  g.addColorStop(0.65, "#c8101a");
  g.addColorStop(1, "#7d070d");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Five dark-red coiled rope strokes (Ravel motif)
  ctx.strokeStyle = "#7d070d";
  ctx.lineWidth = Math.max(2, r * 0.08);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    const ang = (i * Math.PI) / 5;
    ctx.ellipse(0, 0, r * 0.84, r * (0.28 + (i % 3) * 0.16), ang, 0.2, Math.PI * 1.7);
    ctx.stroke();
  }

  ctx.restore();
}

function drawAthleteCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  torsoColor: string,
  accent: string,
  tilt: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  // Head
  ctx.fillStyle = "#1c1715";
  ctx.beginPath();
  ctx.arc(0, -145, 42, 0, Math.PI * 2);
  ctx.fill();

  // Athletic jersey
  ctx.fillStyle = torsoColor;
  ctx.beginPath();
  ctx.roundRect(-84, -92, 168, 225, 42);
  ctx.fill();

  // Technical rib accent stripe
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.22;
  ctx.fillRect(-84, -20, 168, 24);
  ctx.globalAlpha = 1;

  // Legs
  ctx.fillStyle = "#100d0c";
  ctx.beginPath();
  ctx.roundRect(-62, 125, 48, 105, 16);
  ctx.roundRect(14, 125, 48, 105, 16);
  ctx.fill();

  ctx.restore();
}

function drawCenterAthlete(ctx: CanvasRenderingContext2D, cx: number, cy: number, p: number) {
  ctx.save();
  const bounce = -Math.abs(Math.sin(p * Math.PI * 2)) * 14;
  ctx.translate(cx, cy + bounce);

  // Head
  ctx.fillStyle = "#100d0c";
  ctx.beginPath();
  ctx.arc(0, -155, 46, 0, Math.PI * 2);
  ctx.fill();

  // Patterned sweater/jersey uniting the 3 worlds (cream, cobalt, ochre)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-102, -98, 204, 248, 48);
  ctx.clip();
  ctx.fillStyle = "#efe4dc";
  ctx.fillRect(-102, -98, 204, 82);
  ctx.fillStyle = "#0a2a9c";
  ctx.fillRect(-102, -16, 204, 84);
  ctx.fillStyle = "#b98026";
  ctx.fillRect(-102, 68, 204, 82);
  ctx.strokeStyle = "#c8101a";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-102, -32);
  ctx.bezierCurveTo(-20, -70, 30, 90, 102, 42);
  ctx.stroke();
  ctx.restore();

  // Legs
  ctx.fillStyle = "#100d0c";
  ctx.beginPath();
  ctx.roundRect(-72, 142, 54, 105, 18);
  ctx.roundRect(18, 142, 54, 105, 18);
  ctx.fill();

  ctx.restore();
}

export default function RavelRopeScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railBallRef = useRef<HTMLDivElement | null>(null);
  const sayRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtual = document.createElement("canvas");
    virtual.width = 1600;
    virtual.height = 900;
    const vctx = virtual.getContext("2d");
    if (!vctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const OVERLAYS: [number, number, number, number][] = [
      [-1, -0.5, 0.3, 0.55],
      [1.4, 1.65, 2.05, 2.25],
      [2.85, 3.1, 3.55, 3.75],
      [4.2, 4.32, 4.55, 4.68],
      [5.15, 5.5, 9, 10],
    ];

    let stageH = window.innerHeight || 1;
    let cw = window.innerWidth || 1;
    let ch = window.innerHeight || 1;
    let dpr = 1;
    let isMobile = false;
    let railTravel = 200;
    let s = 0;
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!stage || !canvas) return;
      const rect = stage.getBoundingClientRect();
      stageH = Math.max(1, rect.height);
      cw = Math.max(1, rect.width);
      ch = Math.max(1, rect.height);
      isMobile = cw <= 760 || (ch > cw && cw <= 900);
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);

      if (railRef.current) {
        railTravel = Math.max(40, railRef.current.clientHeight - 22);
      }
      lastDrawnS = -999;
    }

    function drawFrame(currentS: number) {
      if (!ctx || !vctx) return;

      let t: number;
      if (reducedMotion) {
        if (currentS < 0.9) t = 0;
        else if (currentS < 2.5) t = 5.04;
        else if (currentS < 4.0) t = 7.62;
        else if (currentS < 5.0) t = 11.0;
        else t = 15.0;
      } else {
        t = evalFilmTime(clamp(currentS, 0, 6));
      }

      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      renderRopeSceneToVirtual(vctx, t);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (isMobile) {
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        const z = evalZoom(t);
        const pan = evalPan(t);
        const drawW = cw / z;
        const drawH = (drawW * 900) / 1600;
        const dx = clamp(cw / 2 - pan * drawW, cw - drawW, 0);
        const dy = ch - drawH;
        ctx.drawImage(virtual, dx, dy, drawW, drawH);

        // Seamless top 13% sky fade
        const fadeH = drawH * 0.13;
        const grad = ctx.createLinearGradient(0, dy, 0, dy + fadeH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, dy, cw, fadeH + 2);
      } else {
        const scale = Math.max(cw / 1600, ch / 900);
        const dw = 1600 * scale;
        const dh = 900 * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.drawImage(virtual, dx, dy, dw, dh);
      }
      ctx.restore();
    }

    function updateOverlays(currentS: number) {
      for (let idx = 0; idx < OVERLAYS.length; idx++) {
        const el = sayRefs.current[idx];
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = OVERLAYS[idx];
        const visible = currentS >= inFrom && currentS <= outTo;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(currentS, inFrom + gap, inTo + gap));
          const b = seg(currentS, outFrom, outTo);
          const ty = (1 - a - b * b) * 112;
          span.style.transform = `translate3d(0, ${ty.toFixed(2)}%, 0)`;
        });

        const fadeEls = el.querySelectorAll<HTMLElement>("[data-fade]");
        fadeEls.forEach((btn) => {
          const a = easeOutCubic(seg(currentS, inFrom, inTo));
          const b = seg(currentS, outFrom, outTo);
          btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        });
      }
    }

    function updateRail(currentS: number) {
      if (railRef.current) {
        railRef.current.style.opacity = currentS > 6.3 ? "0" : "1";
      }
      if (railBallRef.current) {
        const p = clamp(currentS / 6, 0, 1);
        const y = p * railTravel;
        const deg = p * 900;
        railBallRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)`;
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const goal = window.scrollY / stageH;
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) {
          s = goal;
        } else {
          s += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        if (s <= 7.1) {
          drawFrame(s);
          updateOverlays(s);
        }
        updateRail(s);
        window.dispatchEvent(new CustomEvent("misoga-film-scroll", { detail: { s } }));
        lastDrawnS = s;
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    s = window.scrollY / stageH;
    drawFrame(s);
    updateOverlays(s);
    updateRail(s);
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right Progress Rail */}
      <div className="ravel-rail" ref={railRef} aria-hidden="true">
        <div className="ravel-rail-line" />
        <div className="ravel-rail-disc" ref={railBallRef}>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M4 9 C8 5, 16 5, 20 9" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M3 13 C8 9, 16 15, 21 11" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M5 17 C10 13, 15 19, 19 15" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M8 3 C11 8, 9 16, 13 21" fill="none" stroke="#7d070d" strokeWidth="1.1" />
            <path d="M15 3 C12 9, 16 15, 11 21" fill="none" stroke="#7d070d" strokeWidth="1.1" />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll-Scrubbed Film */}
      <div id="top" className="ravel-film-wrap" ref={wrapRef}>
        <div className="ravel-stage" ref={stageRef}>
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Animación interactiva de una cuerda para saltar roja atravesando velocidad en acero, lastre de potencia y entrenamiento cardiovascular"
          />

          {/* s0: Opening headline */}
          <div
            id="s0"
            className="ravel-say"
            ref={(el) => {
              sayRefs.current[0] = el;
            }}
          >
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza con</span>
                </span>
                <span className="ln">
                  <span>un solo giro.</span>
                </span>
              </h1>
              <p className="sub mt-[0.9em] text-[#100d0c]">
                <span className="ln">
                  <span>Cuerdas para saltar, boxeo y cardio real.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt beat */}
          <div
            id="s1"
            className="ravel-say"
            ref={(el) => {
              sayRefs.current[1] = el;
            }}
          >
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Acero y doble rodamiento para volar.</span>
                </span>
              </p>
              <a href="#velocidad" className="more" data-fade>
                Ver velocidad
              </a>
            </div>
          </div>

          {/* s2: Ochre weighted beat */}
          <div
            id="s2"
            className="ravel-say"
            ref={(el) => {
              sayRefs.current[2] = el;
            }}
          >
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Lastre.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Potencia pura en hombros y agarre.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Wait beat */}
          <div
            id="s3"
            className="ravel-say"
            ref={(el) => {
              sayRefs.current[3] = el;
            }}
          >
            <div
              className="ravel-say-s3 absolute font-black text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                letterSpacing: "-0.055em",
                lineHeight: 0.88,
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </div>
          </div>

          {/* s4: Reveal hold */}
          <div
            id="s4"
            className="ravel-say"
            ref={(el) => {
              sayRefs.current[4] = el;
            }}
          >
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-baseline justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Una</span>
              </span>
              <span className="ln">
                <span>cuerda.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute max-w-[12em] text-[#100d0c]"
              style={{ left: "var(--pad)", bottom: "36px" }}
            >
              <span className="ln">
                <span>Tu gimnasio entero cabe en la mochila.</span>
              </span>
            </p>

            <button
              type="button"
              onClick={() => scrollToCalculator()}
              className="ravel-say-s4-btn btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
              data-fade
            >
              Calcular mi cuerda
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
