// Interactive 3D Rotating Minimal Smartphone & Adaptive Grid Wireframe for Twilight
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0.42;
  const targetSpeed = 0.007;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.016;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(236, 240, 250, 0.22)'
      : 'rgba(16, 20, 32, 0.22)';
    const strokeAccent = isDark
      ? 'rgba(110, 127, 243, 0.85)'
      : 'rgba(67, 83, 216, 0.85)';

    const cx = w * 0.66;
    const cy = h * 0.46;
    const phoneH = Math.min(w, h) * 0.68;
    const phoneW = phoneH * 0.48;
    const depth = phoneW * 0.14;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const tilt = 0.26;

    const project = (x: number, y: number, z: number) => {
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;
      const ry = y * Math.cos(tilt) - rz * Math.sin(tilt);
      return {
        x: cx + rx,
        y: cy + ry,
      };
    };

    const drawRect3D = (hw: number, hh: number, z: number, color: string, lineWidth: number) => {
      const pts = [
        project(-hw, -hh, z),
        project(hw, -hh, z),
        project(hw, hh, z),
        project(-hw, hh, z),
      ];
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.stroke();
      return pts;
    };

    const lw = Math.max(1.2, w / 420);
    const front = drawRect3D(phoneW * 0.5, phoneH * 0.5, depth * 0.5, strokeAccent, lw * 1.25);
    const back = drawRect3D(phoneW * 0.5, phoneH * 0.5, -depth * 0.5, strokeMain, lw);

    ctx.beginPath();
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = lw;
    for (let i = 0; i < 4; i++) {
      ctx.moveTo(front[i].x, front[i].y);
      ctx.lineTo(back[i].x, back[i].y);
    }
    ctx.stroke();

    const innerW = phoneW * 0.42;
    const innerH = phoneH * 0.42;
    drawRect3D(innerW, innerH, depth * 0.52, strokeMain, lw * 0.85);

    const rows = [-0.14, 0.08, 0.28];
    ctx.beginPath();
    ctx.strokeStyle = strokeAccent;
    ctx.lineWidth = lw * 0.9;
    for (const ry of rows) {
      const p1 = project(-innerW * 0.78, phoneH * ry, depth * 0.54);
      const p2 = project(innerW * 0.78, phoneH * ry, depth * 0.54);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.stroke();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
