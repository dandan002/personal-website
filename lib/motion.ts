export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** How far p is from a to b, as 0 to 1. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/** Share of the remaining distance to cover this frame, whatever the refresh rate. */
export const follow = (keep: number, dt: number) => 1 - Math.pow(keep, dt / 16.7);

/** An animation loop that sleeps: `frame` runs after wake() and keeps going while it returns true. */
export function createLoop(frame: (now: number, dt: number) => boolean) {
  let raf = 0;
  let last = 0;
  const run = (now: number) => {
    raf = 0;
    const dt = clamp(now - last, 0, 50);
    last = now;
    if (frame(now, dt)) raf = requestAnimationFrame(run);
  };
  return {
    wake() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(run);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

/** Tracks prefers-reduced-motion. */
export function watchReducedMotion(onChange: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return {
    get on() {
      return query.matches;
    },
    stop: () => query.removeEventListener("change", onChange),
  };
}

/** Runs `load` once, when `el` is within about a screen and a half of view. */
export function whenNear(el: Element, load: () => void) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      load();
    },
    { rootMargin: "150% 0px" }
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/** Sizes a canvas for the screen's pixel density and returns a context that draws in CSS pixels. */
export function prepareCanvas(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const g = canvas.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  return g;
}
