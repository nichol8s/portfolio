/** Seeded angular plasma field driven by the intro's clock, with no particle trails. */
export function createPlasmaIgnition(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas2D unavailable");
  const tokens = getComputedStyle(document.documentElement);
  const fallbacks = ["#F5E642", "#FFB52E", "#F4F3EC", "#B88A24"];
  const colors = ["--accent", "--accent-electric", "--text", "--emerald"].map(
    (name, idx) => tokens.getPropertyValue(name).trim() || fallbacks[idx]
  );
  let seed = 831;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const fragments = Array.from({ length: 560 }, (_, i) => ({
    angle: random() * Math.PI * 2, radius: .24 + random() * .95,
    depth: .55 + random() * .65, size: .65 + random() * 1.6,
    speed: .14 + random() * .24, phase: random() * Math.PI * 2, kind: i % 4,
  }));
  let w = 0, h = 0, quality = 1, previous = 0, slowFrames = 0, frame = 0;
  const resize = () => {
    w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, quality < 1 ? 1 : 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const draw = (t: number) => {
    if (previous && t - previous > .026) slowFrames++;
    previous = t;
    // Degrade density and resolution, never light output or the central field.
    if (slowFrames > 18 && quality === 1) { quality = .7; resize(); }
    canvas.dataset.frames = String(++frame);
    ctx.clearRect(0, 0, w, h);
    const field = Math.min(w * (w < 768 ? .56 : .27), h * .45);
    const charge = clamp(t / 3.3), compression = clamp((t - 3.3) / .85);
    const ignition = clamp((t - 4.15) / .55);
    const expansion = 1 - Math.pow(1 - ignition, 3);
    const fade = 1 - clamp((t - 4.52) / .18);
    const squeeze = 1 - compression * .7;
    const envelope = (1 - charge * .08) * squeeze;
    const pulse = 1 + Math.sin(t * 5.7) * .035;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.globalCompositeOperation = "lighter";
    // Wide atmospheric emission stays visible even in the first frame.
    const glowR = field * (1.1 * squeeze + expansion * 1.5);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
    glow.addColorStop(0, colors[2]); glow.addColorStop(.08, colors[0]);
    glow.addColorStop(.35, colors[3]); glow.addColorStop(1, "transparent");
    ctx.globalAlpha = (.3 + charge * .16) * fade * (1 - expansion * .7);
    ctx.fillStyle = glow; ctx.fillRect(-glowR, -glowR, glowR * 2, glowR * 2);
    // Compact hot core, surrounded by a narrow equatorial emission band.
    const coreR = field * (.18 + charge * .05) * squeeze * pulse + expansion * field * .3;
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
    core.addColorStop(0, colors[2]); core.addColorStop(.12, colors[0]);
    core.addColorStop(.42, colors[1]); core.addColorStop(1, "transparent");
    ctx.globalAlpha = (.65 + charge * .23) * fade * (1 - expansion);
    ctx.fillStyle = core; ctx.fillRect(-coreR, -coreR, coreR * 2, coreR * 2);
    ctx.save(); ctx.scale(2.8, .16); ctx.globalAlpha = .26 * fade * (1 - expansion);
    ctx.fillRect(-coreR, -coreR, coreR * 2, coreR * 2); ctx.restore();
    const count = Math.floor((w < 768 ? 240 : 420) * quality);
    for (let i = 0; i < count; i++) {
      const p = fragments[i];
      const angle = p.angle + t * p.speed * (i % 3 ? 1 : -1);
      const distance = p.radius * field * envelope + expansion * Math.hypot(w, h) * .65 * p.depth;
      const size = p.size * p.depth * (1 + expansion * .6);
      ctx.save();
      ctx.translate(Math.cos(angle) * distance, Math.sin(angle) * distance * (.74 + p.depth * .12));
      // All shards align to the magnetic field rather than tumbling like confetti.
      ctx.rotate(angle + Math.PI / 2 + Math.sin(t + p.phase) * .2);
      ctx.globalAlpha = (.45 + charge * .45) * (.7 + .3 * Math.sin(t * 2 + p.phase) ** 2) * fade;
      ctx.fillStyle = colors[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0];
      ctx.beginPath();
      if (p.kind === 0) { ctx.moveTo(-size * 1.8, 0); ctx.lineTo(size, -size * .55); ctx.lineTo(size * .7, size * .5); }
      else { ctx.moveTo(-size * 1.5, 0); ctx.lineTo(0, -size * .4); ctx.lineTo(size * 1.5, 0); ctx.lineTo(0, size * .4); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // Fine atmospheric dust, not stars or luminous circles.
    ctx.fillStyle = colors[1];
    for (let i = 420; i < 560; i++) {
      const p = fragments[i], a = p.angle + t * .04;
      const r = field * (p.radius * 1.65 - charge * .1);
      ctx.globalAlpha = .22 * fade;
      ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r * .8, p.size * .5, p.size * .5);
    }
    // Layered broken rings; each turns at a distinct speed and perspective.
    for (let ring = 0; ring < 6; ring++) {
      const r = field * (.4 + ring * .115) * envelope + expansion * field * 1.8;
      ctx.save(); ctx.rotate((ring - 2) * .24 + t * .035);
      ctx.scale(1, .68 + ring * .045);
      ctx.strokeStyle = colors[ring % 2]; ctx.lineWidth = ring % 2 ? .8 : 1.3;
      ctx.globalAlpha = (.28 + charge * .3) * (1 - expansion) * fade;
      for (let segment = 0; segment < 7; segment++) {
        const a = segment * Math.PI * 2 / 7 + t * (ring % 2 ? -.23 : .18) + ring;
        ctx.beginPath(); ctx.arc(0, 0, r, a, a + .18 + ring * .035); ctx.stroke();
      }
      ctx.restore();
    }
    // Organic branched plasma arcs bridging magnetic field shells (no saw-tooth zigzags).
    const arcCount = w < 768 ? 7 : 11;
    for (let i = 0; i < arcCount; i++) {
      const p = fragments[(i * 19) % 420];
      const life = (t * 1.45 + i * 0.41) % 1;
      if (life > 0.68 || ignition > 0.15) continue;
      const envAlpha = Math.sin((life / 0.68) * Math.PI) * (0.3 + charge * 0.42) * fade * (1 - ignition * 4);
      const rBase = field * (0.42 + (p.radius % 0.48)) * envelope;
      const span = 0.28 + (p.depth * 0.26);
      const segs = 12;
      const drift = p.angle + t * (i % 2 ? 0.14 : -0.11);

      const pts: Array<[number, number]> = [];
      for (let j = 0; j <= segs; j++) {
        const u = j / segs;
        const taper = Math.sin(u * Math.PI);
        const wobble =
          Math.sin(u * 13.7 + p.phase + t * 4.2) * 0.045 +
          Math.sin(u * 29.3 - p.phase * 1.7 - t * 6.8) * 0.022 +
          Math.sin(u * 5.2 + i * 2.1 + t * 1.9) * 0.035;
        const a = drift + u * span;
        const rr = rBase * (1 + wobble * taper);
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.82]);
      }

      // Soft plasma bloom pass
      ctx.beginPath();
      for (let j = 0; j < pts.length; j++) {
        if (j === 0) ctx.moveTo(pts[j][0], pts[j][1]); else ctx.lineTo(pts[j][0], pts[j][1]);
      }
      ctx.strokeStyle = colors[i % 2];
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = envAlpha * 0.26;
      ctx.stroke();

      // Hot filament core pass
      ctx.strokeStyle = i % 3 === 0 ? colors[2] : colors[0];
      ctx.lineWidth = 0.78;
      ctx.globalAlpha = envAlpha * 0.92;
      ctx.stroke();

      // Occasional short secondary spark fork off mid-arc
      if (i % 2 === 0) {
        const mid = pts[5];
        const forkAngle = drift + span * 0.45 + (p.phase > Math.PI ? 0.55 : -0.55);
        const forkLen = field * (0.08 + p.size * 0.03) * envelope;
        const fx1 = mid[0] + Math.cos(forkAngle) * forkLen * 0.52;
        const fy1 = mid[1] + Math.sin(forkAngle) * forkLen * 0.42;
        const fx2 = mid[0] + Math.cos(forkAngle + Math.sin(t * 7 + i) * 0.35) * forkLen;
        const fy2 = mid[1] + Math.sin(forkAngle + Math.sin(t * 7 + i) * 0.35) * forkLen * 0.85;
        ctx.beginPath();
        ctx.moveTo(mid[0], mid[1]);
        ctx.lineTo(fx1, fy1);
        ctx.lineTo(fx2, fy2);
        ctx.strokeStyle = colors[2];
        ctx.lineWidth = 0.55;
        ctx.globalAlpha = envAlpha * 0.58;
        ctx.stroke();
      }
    }
    if (ignition > 0) {
      for (let i = 0; i < 90 * quality; i++) {
        const p = fragments[i], r = expansion * Math.hypot(w, h) * .55 * p.depth;
        const length = (10 + p.size * 8) * (1 - ignition);
        ctx.save(); ctx.rotate(p.angle); ctx.translate(r, 0);
        ctx.globalAlpha = Math.sin(ignition * Math.PI) * fade;
        ctx.fillStyle = colors[i % 3]; ctx.beginPath();
        ctx.moveTo(0, -.8); ctx.lineTo(length, 0); ctx.lineTo(0, .8); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      for (let i = 0; i < 2; i++) {
        const wave = clamp((t - 4.15 - i * .065) / .5);
        ctx.globalAlpha = (1 - wave) * (i ? .35 : .8) * fade;
        ctx.strokeStyle = colors[i ? 1 : 0]; ctx.lineWidth = i ? 1 : 2;
        ctx.beginPath(); ctx.arc(0, 0, 12 + wave * Math.hypot(w, h) * .65, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  };
  return { draw, dispose() { window.removeEventListener("resize", resize); ctx.clearRect(0, 0, w, h); } };
}
