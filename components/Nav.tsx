"use client";

import { useEffect, useState } from "react";
import { PERSONAL } from "@/lib/data";

const item = "flex h-11 items-center hover:text-ink";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`enter fixed inset-x-0 top-0 z-50 border-b bg-white ${scrolled ? "border-line" : "border-transparent"}`}
      style={{ transitionProperty: "opacity, border-color", transitionDelay: scrolled ? "0s" : ".35s, 0s" }}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4 text-[16px]">
        <a href="#top" className="flex h-11 items-center font-medium">
          {PERSONAL.name}
        </a>
        <nav aria-label="Main" className="flex items-center gap-[clamp(16px,2.4vw,32px)] text-muted">
          <a href="#projects" className={item}>Projects</a>
          <a href="#experience" className={item}>Experience</a>
          <a href="#food" className={`${item} max-[760px]:hidden`}>Food</a>
          <a href="#contact" className={item}>Contact</a>
        </nav>
      </div>
    </header>
  );
}
