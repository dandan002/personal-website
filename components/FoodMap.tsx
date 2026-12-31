"use client";

import { useEffect, useRef } from "react";
import { FOOD } from "@/lib/data";
import { TAU, createLoop, easeOut, prepareCanvas, seg, watchReducedMotion, whenNear } from "@/lib/motion";

// lib/food.json holds shorelines and saved places, in metres east and north of the map's centre
type Place = { name: string; x: number; y: number; distance: number };

const VILLAGE = { x: -1900, y: -500 }; // the dots spread out from here
const FARTHEST = 9500;
const MAP_HEIGHT = 8000; // metres shown top to bottom

/** A dot for every saved place around lower Manhattan. Pointing at one names it. */
export default function FoodMap() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let land: number[][][] = [];
    let places: Place[] = [];
    let pointed: Place | null = null;
    let drawn = "";

    const project = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      const small = w < 520;
      const scale = h / MAP_HEIGHT;
      const centre = small ? -1300 : 250;
      return { w, h, small, x: (m: number) => w / 2 + (m - centre) * scale, y: (m: number) => h / 2 - m * scale };
    };

    const loop = createLoop(() => {
      const screen = window.innerHeight;
      const { top, bottom } = canvas.getBoundingClientRect();
      if (!places.length || top > screen * 1.2 || bottom < -screen * 0.2) return false;

      const { w, h, small, x, y } = project();
      const reach = (motion.on ? 1 : seg(screen - top, screen * 0.15, screen * 0.65)) * FARTHEST;
      const key = [reach.toFixed(0), w, h, pointed?.name].join();
      if (key === drawn) return false;
      drawn = key;

      const g = prepareCanvas(canvas, w, h);
      g.fillStyle = "#f4f5f7";
      g.beginPath();
      for (const ring of land) {
        ring.forEach(([mx, my], i) => (i ? g.lineTo(x(mx), y(my)) : g.moveTo(x(mx), y(my))));
        g.closePath();
      }
      g.fill();

      const radius = small ? 2.6 : 3.4;
      g.fillStyle = "rgba(22,24,29,.72)";
      for (const p of places) {
        const grown = easeOut(seg(reach - p.distance, 0, 900));
        if (!grown || p === pointed) continue;
        g.beginPath();
        g.arc(x(p.x), y(p.y), radius * grown, 0, TAU);
        g.fill();
      }

      g.font = `500 ${small ? 14 : 16}px ${getComputedStyle(canvas).fontFamily}`;
      g.textBaseline = "middle";
      const label = (p: Place) => {
        const px = x(p.x);
        const py = y(p.y);
        const width = g.measureText(p.name).width;
        // Right of the dot, else left of it, else above or below it within the map
        const box = width + 14;
        const beside = px + 10 + box + 4 <= w ? px + 10 : px - 10 - box;
        const left = Math.max(4, Math.min(beside, w - box - 4));
        const middle = left === beside ? py : py + (py > 44 ? -26 : 26);
        g.fillStyle = "#16181d";
        g.beginPath();
        g.arc(px, py, radius + (p === pointed ? 2.6 : 1.2), 0, TAU);
        g.fill();
        g.beginPath();
        g.roundRect(left, middle - 14, box, 28, 6);
        g.fill();
        g.fillStyle = "#ffffff";
        g.fillText(p.name, left + 7, middle + 1);
      };
      if (pointed) label(pointed);
      else places.filter((p) => FOOD.labels.includes(p.name) && reach > p.distance + 900).forEach(label);
      return false;
    });
    const motion = watchReducedMotion(loop.wake);

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const { x, y } = project();
      let best: Place | null = null;
      let closest = 26;
      for (const p of places) {
        const d = Math.hypot(x(p.x) - (e.clientX - box.left), y(p.y) - (e.clientY - box.top));
        if (d < closest) {
          closest = d;
          best = p;
        }
      }
      if (best === pointed) return;
      pointed = best;
      loop.wake();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // a tapped name stays up
      pointed = null;
      loop.wake();
    };
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("pointerdown", point);
    canvas.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", loop.wake, { passive: true });
    const resize = new ResizeObserver(loop.wake);
    resize.observe(canvas);

    const stopWaiting = whenNear(canvas, () => {
      Promise.all([import("@/lib/food.json"), document.fonts.ready]).then(([m]) => {
        land = m.default.land;
        places = (m.default.pts as [string, number, number][]).map(([name, x, y]) => ({
          name,
          x,
          y,
          distance: Math.hypot(x - VILLAGE.x, y - VILLAGE.y),
        }));
        loop.wake();
      });
    });

    return () => {
      loop.stop();
      motion.stop();
      resize.disconnect();
      stopWaiting();
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerdown", point);
      canvas.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", loop.wake);
    };
  }, []);

  return (
    <div className="relative h-[clamp(300px,60vh,548px)] min-w-0 flex-[1_1_340px] overflow-hidden rounded-2xl bg-[#d9e0ea]">
      <canvas
        ref={ref}
        role="img"
        aria-label="Map of Manhattan and Brooklyn with a dot for each restaurant, cafe and bar on Daniel’s list"
        className="absolute inset-0 size-full"
      />
    </div>
  );
}
