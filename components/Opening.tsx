"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/data";
import { RAD, TAU, clamp, createLoop, easeInOut, follow, mix, seg, watchReducedMotion } from "@/lib/motion";

const LOAD_MS = 1500; // shortest time the loader shows
const GIVE_UP_MS = 4000; // open anyway if pictures are slow
const OPEN_MS = 1500;
const AUTO_TURN_MS = 3800;

type Controls = { turn: (by: number) => void; pick: (index: number, e: React.MouseEvent) => void };

/**
 * The first screen. A ring of dots counts up while the card pictures load, then the dots
 * unfold into a wheel of project cards that can be dragged, stepped or clicked.
 * `children` is the introduction above the wheel.
 */
export default function Opening({ projects, children }: { projects: Project[]; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const percent = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const [front, setFront] = useState(0);
  const [touched, setTouched] = useState(false);
  const count = projects.length;

  useEffect(() => {
    const hero = root.current!;
    const ring = wheel.current!;
    const pct = percent.current!;
    const cards = [...ring.querySelectorAll<HTMLElement>("[data-card]")].map((el) => ({
      el,
      face: el.querySelector<HTMLElement>("[data-face]")!,
      img: el.querySelector("img")!,
      clip: "",
    }));

    let load = 0; // 0 to 1, dots appearing
    let open = 0; // 0 to 1, dots unfolding into cards
    let spin = 0; // card at the front, as a fraction
    let target = 0;
    let shown = 0;
    let scroll = window.scrollY;
    let cardW = 0, cardH = 0, cx = 0, cy = 0, dotRing = 74;
    let stopped = false; // auto-turn ends at the first interaction
    let drag: { x: number; spin: number; id: number; moved: boolean } | null = null;
    let draggedAt = -Infinity;
    const startedAt = performance.now();
    const wrap = (k: number) => {
      const m = ((k % count) + count) % count;
      return m > count / 2 ? m - count : m;
    };

    const measure = () => {
      const W = hero.clientWidth;
      const narrow = W < 860;
      const top = intro.current!.offsetTop + intro.current!.offsetHeight;
      const space = hero.clientHeight - caption.current!.offsetHeight - (narrow ? 26 : 44) - top;
      cardW = narrow ? Math.min(W * 0.62, 300) : Math.min(W * 0.27, space * 0.92, 430);
      cardH = cardW * 0.625;
      cx = W / 2;
      cy = top + space * 0.57;
      dotRing = narrow ? 62 : 74;
      for (const { el } of cards) {
        el.style.width = `${cardW}px`;
        el.style.height = `${cardH}px`;
        el.style.margin = `${-cardH / 2}px 0 0 ${-cardW / 2}px`;
      }
      ring.style.perspectiveOrigin = `${cx}px ${cy}px`;
      pct.style.top = `${cy}px`;
    };

    const draw = (at: number) => {
      const R = cardW * 1.4;
      cards.forEach((c, i) => {
        const k = wrap(i - at);
        const a = (k / count) * TAU;
        const t = easeInOut(clamp(open * 1.55 - (Math.abs(k) / count) * 1.1));
        const dotAngle = (i / count) * TAU - Math.PI / 2 + load * TAU * 0.75;
        const dot = (9 / cardH) * clamp(load * (count + 2) - i);
        const x = cx + mix(Math.cos(dotAngle) * dotRing, R * Math.sin(a), t);
        const y = cy + mix(Math.sin(dotAngle) * dotRing, -(1 - Math.cos(a)) * R * 0.15, t);
        const z = (R * Math.cos(a) - R) * t;
        c.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(1)}px) rotateY(${((a / RAD) * t).toFixed(2)}deg) scale(${mix(dot, 1, t).toFixed(4)})`;
        c.el.style.zIndex = String(Math.round(1000 + z / 2));
        c.el.style.pointerEvents = open < 1 ? "none" : "auto";
        c.el.tabIndex = open === 1 && Math.abs(k) < 0.5 ? 0 : -1;
        const e = clamp(t * 1.7);
        const clip = e < 1 ? `inset(0 ${(((cardW - cardH) / 2) * (1 - e)).toFixed(1)}px round ${mix(cardH / 2, 12, e).toFixed(1)}px)` : "none";
        if (c.clip !== clip) c.face.style.clipPath = c.clip = clip;
        c.img.style.opacity = String(clamp(t * 2.4 - 0.7));
      });
    };

    const reveal = () => {
      document.documentElement.dataset.ready = "";
    };
    const skip = () => {
      load = open = 1;
      reveal();
    };

    const loop = createLoop((now, dt) => {
      let busy = false;
      if (load < 1) {
        const waited = now - startedAt;
        const loaded = cards.filter((c) => c.img.complete).length / count;
        const goal = waited > GIVE_UP_MS ? 1 : Math.min(waited / LOAD_MS, loaded);
        load = Math.max(load, mix(load, goal, 0.18));
        if (goal >= 1 && load > 0.985) load = 1;
        pct.textContent = String(Math.round(load * 100));
        if (load === 1) reveal();
        busy = true;
      } else if (open < 1) {
        open = Math.min(1, open + dt / OPEN_MS);
        busy = true;
      }
      pct.style.opacity = String(load < 1 ? 1 : 1 - seg(open, 0, 0.12));

      const height = hero.clientHeight;
      const y = window.scrollY;
      if (motion.on || Math.abs(y - scroll) < 0.4) scroll = y;
      else {
        scroll += (y - scroll) * follow(0.84, dt);
        busy = true;
      }
      if (scroll > height) return busy;

      const left = target - spin;
      if (motion.on || Math.abs(left) < 0.0005) spin = target;
      else {
        spin += left * follow(0.9, dt);
        busy = true;
      }
      const nowFront = ((Math.round(spin) % count) + count) % count;
      if (nowFront !== shown) setFront((shown = nowFront));
      draw(motion.on ? spin : spin + (scroll / height) * 1.6);
      return busy;
    });
    const motion = watchReducedMotion(loop.wake);

    const touch = () => {
      if (stopped) return;
      stopped = true;
      setTouched(true);
    };
    const turn = (by: number) => {
      touch();
      target = Math.round(target) + by;
      loop.wake();
    };
    controls.current = {
      turn,
      pick(index, e) {
        // The end of a drag also fires a click, and a side card comes forward before it opens
        if (performance.now() - draggedAt < 250) return e.preventDefault();
        const k = wrap(index - Math.round(target));
        if (!k) return;
        e.preventDefault();
        turn(k);
      },
    };

    const down = (e: PointerEvent) => {
      if (open < 1) return;
      touch();
      drag = { x: e.clientX, spin, id: e.pointerId, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        ring.setPointerCapture(drag.id);
        ring.style.cursor = "grabbing";
      }
      if (!drag.moved) return;
      target = drag.spin - dx / (cardW * 0.75);
      loop.wake();
    };
    const up = () => {
      if (drag?.moved) {
        draggedAt = performance.now();
        target = Math.round(target);
        loop.wake();
      }
      drag = null;
      ring.style.cursor = "";
    };
    ring.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("scroll", loop.wake, { passive: true });

    const resize = new ResizeObserver(() => {
      measure();
      loop.wake();
    });
    resize.observe(hero);
    resize.observe(intro.current!);

    const auto = setInterval(() => {
      if (stopped || motion.on || open < 1 || window.scrollY > 40 || document.hidden) return;
      target += 1;
      loop.wake();
    }, AUTO_TURN_MS);

    measure();
    // No loader when motion is reduced, or when the page opens further down
    if (motion.on || window.scrollY > hero.clientHeight / 2 || location.hash.length > 1) skip();
    loop.wake();

    return () => {
      loop.stop();
      motion.stop();
      resize.disconnect();
      clearInterval(auto);
      ring.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", loop.wake);
    };
  }, [count]);

  const current = projects[front];

  return (
    <section ref={root} id="top" className="relative h-svh min-h-[620px] overflow-hidden">
      <div ref={intro} className="enter enter-up pointer-events-none relative z-10 pt-[clamp(96px,14vh,136px)] delay-[450ms] [&_a]:pointer-events-auto">
        {children}
      </div>

      <div ref={wheel} className="absolute inset-0 cursor-grab touch-pan-y select-none [perspective:1800px]">
        {projects.map((p, i) => (
          <a
            key={p.name}
            data-card=""
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            draggable={false}
            aria-label={`${p.name}, open on GitHub`}
            onClick={(e) => controls.current?.pick(i, e)}
            className="absolute left-0 top-0 block will-change-transform [transform-style:preserve-3d]"
            style={{ transform: "scale(0)" }}
          >
            <span className="absolute inset-0 rounded-xl bg-[#e9ebef] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
            <span
              data-face=""
              className="absolute inset-0 overflow-hidden rounded-xl bg-ink shadow-[0_0_0_1px_rgba(22,24,29,.08),0_18px_36px_-20px_rgba(22,24,29,.35)] [backface-visibility:hidden]"
            >
              <Image src={p.image} alt={p.alt} fill unoptimized loading="eager" draggable={false} className="object-cover" />
            </span>
          </a>
        ))}
      </div>

      <div
        ref={percent}
        aria-hidden="true"
        className="absolute left-1/2 top-[60%] -translate-1/2 text-muted tabular-nums opacity-0"
      >
        0
      </div>

      <div
        ref={caption}
        className="enter enter-up pointer-events-none absolute inset-x-5 bottom-[clamp(20px,4vh,40px)] z-10 flex items-center justify-center gap-5 delay-[900ms]"
      >
        <Arrow label="Previous project" path="M12.5 4 6.5 10l6 6" onClick={() => controls.current?.turn(-1)} />
        {/* Announced only once someone is turning the wheel themselves */}
        <div aria-live={touched ? "polite" : "off"} className="min-h-[76px] w-[330px] text-center">
          <h2>{current.name}</h2>
          <p className="text-[16px] leading-[1.4] text-balance text-muted">{current.summary}</p>
        </div>
        <Arrow label="Next project" path="m7.5 4 6 6-6 6" onClick={() => controls.current?.turn(1)} />
      </div>
    </section>
  );
}

function Arrow({ label, path, onClick }: { label: string; path: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="pointer-events-auto grid size-11 flex-none place-items-center rounded-full transition-colors duration-200 hover:bg-[#eceef1]"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}
