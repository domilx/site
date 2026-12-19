"use client";

import { useEffect, useRef, useState } from "react";
import { field, type WavePath } from "@/lib/field";

const still = field(220, 60, 0);

function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export default function Hero() {
  const art = useRef<HTMLPreElement>(null);
  const [playing, setPlaying] = useState(false);
  const playback = useRef<(active: boolean) => void>(() => {});

  useEffect(() => {
    const node = art.current!;
    const slot = node.parentElement!;
    const landing = document.querySelector<HTMLElement>(".landing")!;
    const intro = document.querySelector<HTMLElement>(".intro p")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let columns = 220,
      rows = 60,
      time = 0,
      last = 0,
      pulse = -1;
    let x = 0.5,
      y = 0.5,
      targetX = x,
      targetY = y;
    let active = false,
      animation = 0,
      dirty = true;
    let path: WavePath | undefined, goal: WavePath | undefined;
    // Springs let the streams lag behind the scroll, then settle with a little overshoot.
    let gather = 0,
      gatherSpeed = 0,
      center = 0.19,
      centerSpeed = 0,
      lastScroll = scrollY,
      flow = 0;

    function layout() {
      dirty = false;
      const { width, height } = node.getBoundingClientRect();
      if (!width || !height) return;
      columns = Math.min(340, Math.max(100, Math.floor(width / 4.7)));
      const size = width / columns / 0.6;
      rows = Math.min(160, Math.max(16, Math.floor(height / size)));
      goal = active ? wavePath(width, height, size) : undefined;
      if (!goal) path = undefined;
      node.style.fontSize = size + "px";
      node.style.lineHeight = height / rows + "px";
    }

    function wavePath(width: number, height: number, size: number): WavePath {
      const start = slot.getBoundingClientRect();
      const end = landing.getBoundingClientRect();
      const distance = (scrollY + start.bottom) * 0.56;
      const arriving = end.top < height;
      const area = arriving ? end : start;
      const visible = (height - end.top) / Math.max(end.height, 1);
      const travel = scrollY / Math.max(1, scrollY + end.top - height);
      return {
        top: (area.top + size) / height,
        bottom: (area.bottom - size) / height,
        gather: arriving ? 1 - ease(visible) : ease(scrollY / distance),
        center: 0.19 + 0.54 * ease(travel),
        gutter: Math.max(
          3,
          Math.floor(
            ((intro.getBoundingClientRect().left - 7) * columns) / width,
          ),
        ),
        landing: arriving,
      };
    }

    function step(dt: number) {
      if (!goal) return;
      const speed = (scrollY - lastScroll) / Math.max(dt, 1e-3) / innerHeight;
      lastScroll = scrollY;
      flow += (Math.min(3, Math.abs(speed)) - flow) * Math.min(1, dt * 5);
      gatherSpeed += (90 * (goal.gather - gather) - 19 * gatherSpeed) * dt;
      gather += gatherSpeed * dt;
      centerSpeed += (70 * (goal.center - center) - 10 * centerSpeed) * dt;
      center += centerSpeed * dt;
      path = {
        ...goal,
        gather: Math.min(1, Math.max(0, gather)),
        center,
        stretch: Math.min(0.5, flow * 0.25),
      };
    }

    function paint() {
      if (dirty) layout();
      if (!active) path = goal;
      node.textContent = field(columns, rows, time, x, y, pulse, path);
    }

    function frame(now: number) {
      // Render every display frame (60–120 Hz); dt keeps motion speed independent of it.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (dirty) layout();
      step(dt);
      time += dt * (Math.PI / 4) * (1 + flow * 0.6);
      x += (targetX - x) * Math.min(1, dt * 6);
      y += (targetY - y) * Math.min(1, dt * 6);
      if (pulse >= 0) pulse = pulse > 1.4 ? -1 : pulse + dt * 1.1;
      node.textContent = field(columns, rows, time, x, y, pulse, path);
      animation = requestAnimationFrame(frame);
    }

    function sync() {
      cancelAnimationFrame(animation);
      if (active && !document.hidden) {
        last = performance.now();
        animation = requestAnimationFrame(frame);
      }
    }
    playback.current = (play) => {
      active = play;
      setPlaying(play);
      node.classList.toggle("travel", play);
      dirty = true;
      paint();
      sync();
    };
    const change = () => playback.current(!motion.matches);

    function follow(clientX: number, clientY: number) {
      const area = path?.landing ? landing : slot;
      const box = area.getBoundingClientRect();
      const local = Math.min(1, Math.max(0, (clientY - box.top) / box.height));
      const mix = path?.gather ?? 0;
      targetX = 0.5 + (clientX / innerWidth - 0.5) * 0.72;
      targetY =
        0.5 + (local * (1 - mix) + (clientY / innerHeight) * mix - 0.5) * 0.8;
    }
    function rest() {
      targetX = targetY = 0.5;
    }
    function pointer(event: PointerEvent) {
      if (!active || event.pointerType === "touch") return;
      follow(event.clientX, event.clientY);
      if (event.type === "pointerdown") pulse = 0;
    }
    // Pointer events are cancelled when the browser starts scrolling. Passive
    // touch events keep tracking the finger without taking over pan or pinch.
    function touch(event: TouchEvent) {
      if (!active || event.touches.length !== 1) return rest();
      const finger = event.touches[0];
      follow(finger.clientX, finger.clientY);
      if (event.type === "touchstart") pulse = 0;
    }
    function invalidate() {
      dirty = true;
      if (!active) paint();
    }
    function scroll() {
      if (active) dirty = true;
    }
    const resize = new ResizeObserver(invalidate);
    resize.observe(node);
    resize.observe(document.body);
    change();
    motion.addEventListener("change", change);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", pointer);
    window.addEventListener("pointerdown", pointer);
    document.addEventListener("pointerleave", rest);
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", rest);
    window.addEventListener("touchcancel", rest);
    return () => {
      motion.removeEventListener("change", change);
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(animation);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("pointerdown", pointer);
      document.removeEventListener("pointerleave", rest);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchmove", touch);
      window.removeEventListener("touchend", rest);
      window.removeEventListener("touchcancel", rest);
    };
  }, []);

  return (
    <section id="top" aria-labelledby="name">
      <header>
        <h1 id="name">Domenico Valentino</h1>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="https://github.com/domilx" className="github">
            GitHub ↗
          </a>
          <a href="mailto:domenico2727@icloud.com">Email ↗</a>
        </nav>
      </header>
      <div className="field-slot" aria-hidden="true">
        <pre ref={art} className="field">
          {still}
        </pre>
      </div>
      <div className="intro">
        <p>
          I build machines for pathology labs, firmware for DJ gear and anything
          else that sounds hard or cool.
        </p>
        <a href="#work" className="down" aria-label="See selected work">
          ↓
        </a>
        <button
          type="button"
          onClick={() => playback.current(!playing)}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? "[ pause ]" : "[ play ]"}
        </button>
      </div>
    </section>
  );
}
