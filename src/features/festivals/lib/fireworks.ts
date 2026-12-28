interface Burst {
  /** Launch column and burst point, px. */
  from: number;
  x: number;
  y: number;
  r: number;
  color: string;
  tip: string;
  sparks: { angle: number; reach: number }[];
  /** Seconds since the shell burst; negative while the rocket is still climbing. */
  age: number;
}

const COLORS = ["#F2C75C", "#FF5C8A", "#5CC8F2", "#B39BFF", "#FFE9B8"];
const LIFE = 2.6;
/** Seconds a bloom stays at full brightness before it fades. */
const HOLD = 1;
const CLIMB = 0.9;
/** Moment of the bloom shown when motion is reduced. */
const STILL_AGE = 0.75;
const SPARKS = 54;

const pick = (list: string[]): string => list[Math.floor(Math.random() * list.length)] ?? "#FFE9B8";

function makeBurst(slot: number, slots: number, w: number, h: number): Burst {
  const r = Math.min(Math.min(w, h) * (0.24 + Math.random() * 0.16), 150);
  // Each slot owns a column, so bursts spread out instead of piling up.
  const lane = Math.max(0, w - r * 2) / slots;
  const x = r + lane * (slot + Math.random());
  return {
    from: x + (Math.random() - 0.5) * 60,
    x,
    y: r + Math.random() * Math.max(0, h * 0.72 - r * 2),
    r,
    color: pick(COLORS),
    tip: pick(COLORS),
    sparks: Array.from({ length: SPARKS }, (_, i) => ({
      angle: (i / SPARKS) * Math.PI * 2 + Math.random() * 0.1,
      reach: i % 3 === 0 ? 0.5 + Math.random() * 0.15 : 0.85 + Math.random() * 0.15,
    })),
    age: -CLIMB - slot * 0.8 - Math.random() * 0.6,
  };
}

function drawRocket(ctx: CanvasRenderingContext2D, b: Burst, h: number): void {
  const t = (b.age + CLIMB) / CLIMB;
  if (t < 0) return;
  const at = (k: number): [number, number] => {
    const ease = 1 - (1 - k) ** 2;
    return [b.from + (b.x - b.from) * ease, h + (b.y - h) * ease];
  };
  ctx.globalAlpha = 0.8 * (1 - t * 0.6);
  ctx.strokeStyle = "#FFE9B8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(...at(Math.max(0, t - 0.1)));
  ctx.lineTo(...at(t));
  ctx.stroke();
}

function drawBloom(ctx: CanvasRenderingContext2D, b: Burst): void {
  const at = (angle: number, reach: number, t: number): [number, number] => {
    const d = b.r * reach * (1 - Math.exp(-3.4 * t));
    return [b.x + Math.cos(angle) * d, b.y + Math.sin(angle) * d + 9 * t * t];
  };
  const fade = Math.min(1, Math.max(0, (LIFE - b.age) / (LIFE - HOLD)));
  ctx.lineWidth = 2.4;
  b.sparks.forEach(({ angle, reach }, i) => {
    const inner = reach < 0.7;
    ctx.globalAlpha = fade * (inner ? 0.75 : 1);
    ctx.strokeStyle = inner ? b.tip : b.color;
    const [x, y] = at(angle, reach, b.age);
    ctx.beginPath();
    ctx.moveTo(...at(angle, reach, Math.max(0, b.age - 0.22)));
    ctx.lineTo(x, y);
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.fillStyle = "#FFF6DC";
      ctx.beginPath();
      ctx.arc(x, y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Runs fireworks on a canvas sized by CSS. Pauses off screen; one still frame on reduced motion. */
export function startFireworks(canvas: HTMLCanvasElement, slots: number): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0;
  let h = 0;
  let bursts: Burst[] = [];
  let raf = 0;
  let last = 0;
  let visible = true;

  const draw = (): void => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (const b of bursts) {
      if (calm.matches) drawBloom(ctx, { ...b, age: STILL_AGE });
      else if (b.age < 0) drawRocket(ctx, b, h);
      else drawBloom(ctx, b);
    }
  };

  const tick = (now: number): void => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    bursts = bursts.map((b, i) => {
      if (b.age > LIFE) return makeBurst(i, slots, w, h);
      b.age += dt;
      return b;
    });
    draw();
    raf = requestAnimationFrame(tick);
  };

  const run = (): void => {
    cancelAnimationFrame(raf);
    last = 0;
    if (calm.matches) draw();
    else if (visible) raf = requestAnimationFrame(tick);
  };

  const resize = (): void => {
    if (canvas.clientWidth === w && canvas.clientHeight === h) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    bursts = Array.from({ length: slots }, (_, i) => makeBurst(i, slots, w, h));
    draw();
  };

  const sizes = new ResizeObserver(resize);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    run();
  });
  sizes.observe(canvas);
  views.observe(canvas);
  calm.addEventListener("change", run);
  resize();

  return () => {
    cancelAnimationFrame(raf);
    sizes.disconnect();
    views.disconnect();
    calm.removeEventListener("change", run);
  };
}
