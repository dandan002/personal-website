"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { FEATURED } from "@/lib/data";
import { clocks, drawGlobe, type Land } from "@/lib/globe";
import { clamp, createLoop, easeInOut, easeOut, follow, mix, prepareCanvas, seg, watchReducedMotion, whenNear } from "@/lib/motion";

// The robot clip is 36 frames on one 9 by 4 sheet
const ROBOT = { src: "/work/robot-frames.webp", columns: 9, frames: 36, w: 360, h: 640 };
// Size of the town picture and where its hall door sits in it, which the camera flies into
const TOWN = { w: 2560, h: 1600, doorX: 0.5325, doorY: 0.697 };

const view = "absolute inset-0 overflow-hidden";
const start = clocks(0);

/** "What I built": a pinned list beside one frame, whose picture plays as the page scrolls. */
export default function Built() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current!;
    const stage = section.firstElementChild as HTMLElement;
    const get = <T extends HTMLElement = HTMLElement>(name: string) => section.querySelector<T>(`[data-part="${name}"]`)!;
    const items = [...section.querySelectorAll<HTMLElement>("[data-item]")].map((el) => ({
      button: el.querySelector("button")!,
      bar: el.querySelector<HTMLElement>("[data-bar]")!,
      fold: el.querySelector<HTMLElement>(".fold")!,
    }));
    const views = [...section.querySelectorAll<HTMLElement>("[data-view]")];
    const frame = get("frame");
    const town = get("town"), hall = get("hall"), hallImage = get("hall-image");
    const globe = get<HTMLCanvasElement>("globe");
    const robot = get<HTMLCanvasElement>("robot");
    const light = get("mail-light"), dark = get("mail-dark"), night = get("night");
    const time = { newYork: get("new-york"), london: get("london"), tokyo: get("tokyo"), answer: get("answer") };

    let land: Land | null = null;
    let sheet: HTMLImageElement | null = null;
    let W = 0, H = 0, font = "";
    let active = -1;
    let robotFrame = -1;
    let scroll = window.scrollY;
    const n = items.length;

    const drawTown = (u: number) => {
      const near = Math.pow(seg(u, 0.3, 0.62), 3);
      const cover = Math.max(W / TOWN.w, H / TOWN.h);
      const x = (W - TOWN.w * cover) / 2 + TOWN.doorX * TOWN.w * cover;
      const y = (H - TOWN.h * cover) / 2 + TOWN.doorY * TOWN.h * cover;
      town.style.transformOrigin = `${x}px ${y}px`;
      town.style.transform = motion.on
        ? "none"
        : `translate(${(W / 2 - x) * near}px,${(H / 2 - y) * near}px) scale(${(1 + seg(u, 0, 0.4) * 0.08 + near * 11).toFixed(4)})`;
      hall.style.opacity = String(seg(u, 0.575, 0.635));
      hallImage.style.transform = `scale(${(motion.on ? 1 : mix(1.45, 1, easeOut(seg(u, 0.56, 1)))).toFixed(4)})`;
    };

    const drawClocks = (q: number) => {
      const now = clocks(q);
      time.newYork.textContent = now.newYork;
      time.london.textContent = now.london;
      time.tokyo.textContent = now.tokyo;
      time.answer.textContent = now.answer;
      drawGlobe(prepareCanvas(globe, W, H), W, H, q, land, font);
    };

    const drawRobot = (q: number) => {
      const f = Math.round(q * (ROBOT.frames - 1));
      if (f === robotFrame || !sheet?.complete || !sheet.naturalWidth) return;
      robotFrame = f;
      const { columns, w, h } = ROBOT;
      robot.getContext("2d")!.drawImage(sheet, (f % columns) * w, Math.floor(f / columns) * h, w, h, 0, 0, robot.width, robot.height);
    };

    // Pull back from the chart to the whole dashboard, then sweep into dark mode
    const drawMail = (u: number) => {
      const zoom = motion.on ? 1 : mix(2, 1, easeInOut(seg(u, -0.05, 0.5)));
      light.style.transform = dark.style.transform = `scale(${zoom.toFixed(4)})`;
      night.style.clipPath = `inset(0 0 0 ${((1 - easeInOut(seg(u, 0.58, 0.88))) * 100).toFixed(2)}%)`;
    };

    const draw = (p: number) => {
      const u = Math.min(n - 0.0001, p * n);
      const current = Math.floor(u);
      items.forEach((item, i) => {
        item.bar.style.transform = `scaleX(${(i === current ? u - i : 0).toFixed(4)})`;
      });
      if (current !== active) {
        active = current;
        items.forEach(({ button, fold }, i) => {
          const on = i === current;
          fold.style.gridTemplateRows = on ? "1fr" : "0fr";
          fold.style.opacity = on ? "1" : "0";
          fold.inert = !on;
          button.style.color = on ? "" : "var(--color-muted)";
          button.setAttribute("aria-expanded", String(on));
        });
      }
      // Each picture slides up over the last one
      views.forEach((el, i) => {
        const t = i === 0 ? 1 : motion.on ? Number(u >= i) : easeInOut(seg(u, i - 0.1, i + 0.1));
        el.style.visibility = t > 0 && u <= i + 1.12 ? "visible" : "hidden";
        el.style.clipPath = t < 1 ? `inset(${((1 - t) * 100).toFixed(2)}% 0 0 0)` : "none";
      });
      if (u < 1.15) drawTown(u);
      if (u > 0.85 && u < 2.15) drawClocks(clamp(u - 1));
      if (u > 1.85 && u < 3.15) drawRobot(clamp(u - 2));
      if (u > 2.85) drawMail(u - 3);
    };

    const loop = createLoop((_, dt) => {
      const y = window.scrollY;
      const settled = motion.on || Math.abs(y - scroll) < 0.4;
      scroll = settled ? y : scroll + (y - scroll) * follow(0.84, dt);
      const top = section.getBoundingClientRect().top + y;
      const p = (scroll - top) / Math.max(1, section.offsetHeight - stage.offsetHeight);
      if (active < 0 || (p > -0.25 && p < 1.25)) draw(clamp(p));
      return !settled;
    });
    const motion = watchReducedMotion(loop.wake);

    const measure = () => {
      W = frame.clientWidth;
      H = frame.clientHeight;
      font = getComputedStyle(section).fontFamily;
      loop.wake();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(frame);
    document.fonts.ready.then(loop.wake);

    const stopWaiting = whenNear(section, () => {
      sheet = new window.Image();
      sheet.onload = loop.wake;
      sheet.src = ROBOT.src;
      import("@/lib/land.json").then((m) => {
        land = m.default;
        loop.wake();
      });
    });

    window.addEventListener("scroll", loop.wake, { passive: true });
    measure();
    return () => {
      loop.stop();
      motion.stop();
      resize.disconnect();
      stopWaiting();
      window.removeEventListener("scroll", loop.wake);
    };
  }, []);

  const go = (i: number) => {
    const section = root.current!;
    const range = section.offsetHeight - (section.firstElementChild as HTMLElement).offsetHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    // A little way in, so the picture has finished arriving
    window.scrollTo({ top: top + (i ? (i + 0.14) / FEATURED.length : 0) * range });
  };

  return (
    <section ref={root} id="projects" className="built relative h-[620svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="wrap flex h-full flex-col-reverse justify-end gap-[18px] pt-20 wide:flex-row wide:items-center wide:justify-start wide:gap-[clamp(36px,5vw,64px)] wide:pt-16">
          <div className="w-full flex-none wide:w-[290px] min-[1100px]:w-[340px]">
            <h2 className="mb-[22px] font-normal text-muted max-wide:sr-only">What I built</h2>
            {FEATURED.map((project, i) => (
              <article key={project.name} data-item="" className="border-t border-line">
                <h3>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    className="relative block min-h-[46px] w-full text-left text-[20px] font-medium wide:min-h-14"
                  >
                    {project.name}
                    <i data-bar="" aria-hidden="true" className="absolute inset-x-0 -top-px h-px origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
                  </button>
                </h3>
                <div
                  className="fold grid transition-[grid-template-rows,opacity] duration-500 ease-settle"
                  style={{ gridTemplateRows: i ? "0fr" : "1fr", opacity: i ? 0 : 1 }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="pb-[22px] text-muted">
                      <p>
                        {project.description}
                        {project.name === "globetime" && (
                          <>
                            {" "}
                            <span data-part="answer" className="font-medium text-ink">{start.answer}</span>
                          </>
                        )}
                      </p>
                      {project.name === "globetime" && (
                        <dl className="mt-3.5 flex gap-6 tabular-nums">
                          <Clock city="New York" part="new-york" time={start.newYork} />
                          <Clock city="London" part="london" time={start.london} />
                          <Clock city="Tokyo" part="tokyo" time={start.tokyo} />
                        </dl>
                      )}
                      <p className="mt-3">
                        <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} on GitHub`} className="link text-ink">
                          GitHub
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div
            data-part="frame"
            className="relative aspect-5/4 w-full flex-none overflow-hidden rounded-2xl bg-panel max-wide:[@media(max-height:760px)]:aspect-3/2 wide:aspect-16/11 wide:max-h-[calc(100svh-112px)] wide:w-auto wide:min-w-0 wide:flex-1"
          >
            <div data-view="" className={`${view} bg-[#b3dcf0]`}>
              <Image data-part="town" src="/work/town.webp" alt="scholes: a walled hill town" fill unoptimized className="object-cover" />
              <div data-part="hall" className={`${view} bg-[#160e0a] opacity-0`}>
                <Image data-part="hall-image" src="/work/hall.webp" alt="scholes: inside the trading hall" fill unoptimized className="object-cover" />
              </div>
            </div>
            <div data-view="" className={`${view} invisible bg-panel`}>
              <canvas data-part="globe" role="img" aria-label="Globe turning from New York to Tokyo as the day passes" className="absolute inset-0 size-full" />
            </div>
            <div data-view="" className={`${view} invisible bg-[#e4e2de]`}>
              <canvas
                data-part="robot"
                role="img"
                aria-label="Demo video: the robot car following a blue target block"
                width={ROBOT.w * 2}
                height={ROBOT.h * 2}
                className="absolute left-1/2 top-0 aspect-9/16 h-full max-w-none -translate-x-1/2"
              />
            </div>
            <div data-view="" className={`${view} invisible bg-panel`}>
              <Image data-part="mail-light" src="/work/dashboard.webp" alt="CopyRoom dashboard with an email chart and recent messages" fill unoptimized className="origin-[38%_24%] object-cover object-left-top" />
              <div data-part="night" className={view}>
                <Image data-part="mail-dark" src="/work/dashboard-dark.webp" alt="The same dashboard in dark mode" fill unoptimized className="origin-[38%_24%] object-cover object-left-top" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Clock({ city, part, time }: { city: string; part: string; time: string }) {
  return (
    <div>
      <dt className="text-[14px]">{city}</dt>
      <dd data-part={part} className="whitespace-nowrap text-ink">{time}</dd>
    </div>
  );
}
