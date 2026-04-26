import { useEffect, useRef } from "react";

const PHASE_CONFIG = {
  rising:   { bubbleCount: 9,  fillLevel: 0.52, speed: 1.3 },
  peak:     { bubbleCount: 18, fillLevel: 0.72, speed: 2.0 },
  declining:{ bubbleCount: 5,  fillLevel: 0.62, speed: 0.75 },
  hungry:   { bubbleCount: 1,  fillLevel: 0.32, speed: 0.35 },
};

function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function makeBubble(W, H, jl, jr, jb) {
  return {
    x:       jl + 8 + Math.random() * (jr - jl - 16),
    y:       jb - Math.random() * (H * 0.12),
    r:       1.0 + Math.random() * 3.2,
    speedY:  0.25 + Math.random() * 0.9,
    speedX:  (Math.random() - 0.5) * 0.3,
    wobble:  Math.random() * Math.PI * 2,
    wobbleSpeed: 0.015 + Math.random() * 0.025,
    opacity: 0.2 + Math.random() * 0.55,
    life:    0,
  };
}

export default function JarAnimation({ phase = "hungry", progress = 0 }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef({ bubbles: [], fillLevel: 0.32, frameId: null, tick: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W   = canvas.width;
    const H   = canvas.height;

    const cfg         = PHASE_CONFIG[phase] ?? PHASE_CONFIG.hungry;
    const targetFill  = lerp(PHASE_CONFIG.hungry.fillLevel, cfg.fillLevel, progress / 100);
    const targetCount = Math.round(lerp(1, cfg.bubbleCount, progress / 100));
    const state       = stateRef.current;

    // Geometry
    const jl    = W * 0.17;
    const jr    = W * 0.83;
    const jb    = H * 0.90;
    const jt    = H * 0.08;
    const neckH = H * 0.09;
    const neckL = W * 0.24;
    const neckR = W * 0.76;
    const jw    = jr - jl;

    // Init bubble pool
    if (state.bubbles.length === 0) {
      for (let i = 0; i < 24; i++) {
        const b = makeBubble(W, H, jl, jr, jb);
        b.y = jb - Math.random() * (jb - jt - neckH) * 0.9;
        state.bubbles.push(b);
      }
    }

    function jarClipPath(ctx) {
      ctx.beginPath();
      ctx.moveTo(neckL, jt);
      ctx.lineTo(neckR, jt);
      // Shoulder curves
      ctx.bezierCurveTo(neckR + 6, jt, jr + 2, jt + neckH * 0.6, jr, jt + neckH);
      ctx.lineTo(jr, jb - 8);
      ctx.quadraticCurveTo(jr, jb, jr - 8, jb);
      ctx.lineTo(jl + 8, jb);
      ctx.quadraticCurveTo(jl, jb, jl, jb - 8);
      ctx.lineTo(jl, jt + neckH);
      ctx.bezierCurveTo(jl - 2, jt + neckH * 0.6, neckL - 6, jt, neckL, jt);
      ctx.closePath();
    }

    function drawGlass(ctx) {
      // Outer jar tint
      jarClipPath(ctx);
      ctx.fillStyle = "rgba(200, 235, 225, 0.18)";
      ctx.fill();

      // Jar outline
      jarClipPath(ctx);
      ctx.strokeStyle = "rgba(100, 160, 140, 0.55)";
      ctx.lineWidth   = 1.8;
      ctx.stroke();

      // Left shine strip
      ctx.beginPath();
      ctx.moveTo(jl + 7, jt + neckH + 8);
      ctx.lineTo(jl + 7, jb - 16);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth   = 3.5;
      ctx.stroke();

      // Right subtle shine
      ctx.beginPath();
      ctx.moveTo(jr - 6, jt + neckH + 20);
      ctx.lineTo(jr - 6, jb - 30);
      ctx.strokeStyle = "rgba(255,255,255,0.10)";
      ctx.lineWidth   = 2;
      ctx.stroke();
    }

    function drawLid(ctx) {
      const lidH  = H * 0.048;
      const lidY  = jt - lidH;
      const bandH = H * 0.028;

      // Metal band
      ctx.fillStyle = "url(#lidBandGrad)";
      const lg1 = ctx.createLinearGradient(neckL - 3, lidY + lidH, neckR + 3, lidY + lidH + bandH);
      lg1.addColorStop(0, "#d4901a");
      lg1.addColorStop(0.5, "#f0b84a");
      lg1.addColorStop(1, "#b07010");
      ctx.fillStyle = lg1;
      ctx.beginPath();
      ctx.roundRect(neckL - 3, lidY + lidH - 2, (neckR - neckL) + 6, bandH + 4, 2);
      ctx.fill();

      // Lid top
      const lg2 = ctx.createLinearGradient(neckL, lidY, neckR, lidY + lidH);
      lg2.addColorStop(0, "#e8a030");
      lg2.addColorStop(0.4, "#f0c060");
      lg2.addColorStop(1, "#c07020");
      ctx.fillStyle = lg2;
      ctx.beginPath();
      ctx.roundRect(neckL, lidY, neckR - neckL, lidH, [4, 4, 0, 0]);
      ctx.fill();

      // Lid shine
      ctx.fillStyle = "rgba(255,255,255,0.20)";
      ctx.beginPath();
      ctx.roundRect(neckL + 6, lidY + 3, (neckR - neckL) * 0.5, lidH * 0.4, 2);
      ctx.fill();
    }

    function drawFill(ctx, fillLevel) {
      const fillTop = jb - (jb - (jt + neckH)) * fillLevel;
      const t       = state.tick / 90;
      const amp     = phase === "peak" ? 2.2 : 1.2;
      const freq    = 0.055;

      // Fill gradient
      const fillGrad = ctx.createLinearGradient(jl, fillTop, jl, jb);
      if (phase === "peak") {
        fillGrad.addColorStop(0, "rgba(120, 195, 165, 0.42)");
        fillGrad.addColorStop(1, "rgba(80, 160, 130, 0.55)");
      } else if (phase === "rising") {
        fillGrad.addColorStop(0, "rgba(130, 195, 168, 0.36)");
        fillGrad.addColorStop(1, "rgba(90, 158, 128, 0.48)");
      } else if (phase === "declining") {
        fillGrad.addColorStop(0, "rgba(145, 190, 165, 0.30)");
        fillGrad.addColorStop(1, "rgba(100, 155, 125, 0.42)");
      } else {
        fillGrad.addColorStop(0, "rgba(155, 185, 165, 0.22)");
        fillGrad.addColorStop(1, "rgba(110, 150, 130, 0.32)");
      }

      ctx.beginPath();
      ctx.moveTo(jl, jb);
      ctx.lineTo(jl, fillTop + Math.sin(t * 0.7) * amp);
      for (let x = jl; x <= jr; x += 2.5) {
        const wave = Math.sin(x * freq + t) * amp + Math.sin(x * freq * 0.5 - t * 0.6) * amp * 0.4;
        ctx.lineTo(x, fillTop + wave);
      }
      ctx.lineTo(jr, jb);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Foam/surface texture at top of fill
      if (phase !== "hungry") {
        for (let i = 0; i < 5; i++) {
          const fx = jl + (jw * (i + 0.5)) / 5;
          const fy = fillTop + Math.sin(fx * freq + t) * amp + Math.sin(state.tick * 0.02 + i) * 1.5;
          ctx.beginPath();
          ctx.arc(fx, fy, 2 + Math.sin(state.tick * 0.03 + i * 1.3) * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(180, 220, 200, 0.35)";
          ctx.fill();
        }
      }
    }

    function drawBubbles(ctx, count) {
      const fillTop = jb - (jb - (jt + neckH)) * state.fillLevel;

      state.bubbles.forEach((b, i) => {
        if (i >= count) return;

        b.wobble  += b.wobbleSpeed;
        b.life    += 1;
        b.y       -= b.speedY * cfg.speed * 0.5;
        b.x       += Math.sin(b.wobble) * b.speedX;

        // Drift back if too close to walls
        if (b.x < jl + 6) b.x += 0.4;
        if (b.x > jr - 6) b.x -= 0.4;

        // Reset when exits fill zone
        if (b.y < fillTop - 2) {
          Object.assign(b, makeBubble(W, H, jl, jr, jb));
        }

        // Fade near surface
        const distToSurface = b.y - fillTop;
        const fade = Math.min(1, distToSurface / 20);
        const op   = b.opacity * fade;

        if (op < 0.02) return;

        // Bubble body
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle   = `rgba(200, 235, 215, ${op * 0.55})`;
        ctx.fill();

        // Bubble rim
        ctx.strokeStyle = `rgba(140, 200, 175, ${op * 0.7})`;
        ctx.lineWidth   = 0.6;
        ctx.stroke();

        // Specular highlight
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${op * 0.65})`;
        ctx.fill();
      });
    }

    function drawMeasureMarks(ctx) {
      const marks = [0.25, 0.5, 0.75];
      marks.forEach(lvl => {
        const y = jb - (jb - (jt + neckH)) * lvl;
        ctx.beginPath();
        ctx.moveTo(jl + 4, y);
        ctx.lineTo(jl + 11, y);
        ctx.strokeStyle = "rgba(100, 160, 140, 0.30)";
        ctx.lineWidth   = 0.8;
        ctx.stroke();
      });
    }

    function tick() {
      state.tick++;
      ctx.clearRect(0, 0, W, H);

      // Smooth fill
      state.fillLevel += (targetFill - state.fillLevel) * 0.018;

      // Clip and draw fill + bubbles inside jar
      ctx.save();
      jarClipPath(ctx);
      ctx.clip();
      drawFill(ctx, state.fillLevel);
      drawBubbles(ctx, targetCount);
      ctx.restore();

      drawMeasureMarks(ctx);
      drawGlass(ctx);
      drawLid(ctx);

      state.frameId = requestAnimationFrame(tick);
    }

    state.frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(state.frameId);
  }, [phase, progress]);

  return (
    <canvas
      ref={canvasRef}
      width={130}
      height={190}
      style={{ display: "block", flexShrink: 0 }}
    />
  );
}
