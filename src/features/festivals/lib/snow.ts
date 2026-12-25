interface Flake {
  x: number;
  y: number;
  /** Depth: 1 far and small, 2 middle, 3 near crystals. */
  z: 1 | 2 | 3;
  r: number;
  speed: number;
  sway: number;
  spin: number;
}

export interface SnowControls {
  /** Briefly whips the snow up, e.g. when a globe is shaken. Settles by itself. */
  gust: () => void;
  stop: () => void;
}

const SPEED = { 1: 16, 2: 30, 3: 46 } as const;
const ALPHA = { 1: 0.5, 2: 0.75, 3: 0.9 } as const;
const PX_PER_FLAKE = 5200;
const GUST = 9;

function makeFlake(i: number, w: number, h: number): Flake {
  const z = i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
  const rand = Math.random();
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    z,
    r: z === 3 ? 4 + rand * 4 : z === 2 ? 1.8 + rand * 1.6 : 0.7 + rand,
    speed: SPEED[z],
    sway: Math.random() * Math.PI * 2,
    spin: Math.random() * Math.PI * 2,
  };
}

function drawCrystal(ctx: CanvasRenderingContext2D, f: Flake): void {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.spin);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -f.r);
    for (const side of [-0.3, 0.3]) {
      ctx.moveTo(0, -f.r * 0.55);
      ctx.lineTo(f.r * side, -f.r * 0.85);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** Runs snowfall on a canvas sized by CSS. Pauses off screen; still under reduced motion. */
export function startSnow(canvas: HTMLCanvasElement, maxFlakes: number): SnowControls {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { gust: () => {}, stop: () => {} };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0;
  let h = 0;
  let flakes: Flake[] = [];
  let wind = 0;
  let windTarget = 0;
  let boost = 1;
  let raf = 0;
  let last = 0;
  let visible = true;

  const draw = (): void => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.1;
    for (const f of flakes) {
      ctx.globalAlpha = ALPHA[f.z];
      if (f.z === 3) {
        drawCrystal(ctx, f);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const tick = (now: number): void => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    wind += (windTarget - wind) * dt * 1.5;
    boost += (1 - boost) * dt * 0.8;
    for (const f of flakes) {
      f.sway += dt;
      f.spin += dt * 0.4;
      f.y += f.speed * dt * boost;
      f.x += (Math.sin(f.sway) * 9 * boost + wind * f.z * 14) * dt;
      if (f.y > h + 9) {
        f.y = -9;
        f.x = Math.random() * w;
      }
      if (f.x > w + 9) f.x = -9;
      else if (f.x < -9) f.x = w + 9;
    }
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
    const nextW = canvas.clientWidth;
    const nextH = canvas.clientHeight;
    if (nextW === w && nextH === h) return;
    w = nextW;
    h = nextH;
    canvas.width = w;
    canvas.height = h;
    const count = Math.min(maxFlakes, Math.round((w * h) / PX_PER_FLAKE));
    flakes = Array.from({ length: count }, (_, i) => makeFlake(i, w, h));
    draw();
  };

  const onPointer = (e: PointerEvent): void => {
    if (e.pointerType === "mouse") windTarget = (e.clientX / window.innerWidth - 0.5) * 4;
  };

  const sizes = new ResizeObserver(resize);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    run();
  });
  sizes.observe(canvas);
  views.observe(canvas);
  calm.addEventListener("change", run);
  window.addEventListener("pointermove", onPointer, { passive: true });
  resize();

  return {
    gust: () => {
      if (!calm.matches) boost = GUST;
    },
    stop: () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      views.disconnect();
      calm.removeEventListener("change", run);
      window.removeEventListener("pointermove", onPointer);
    },
  };
}
