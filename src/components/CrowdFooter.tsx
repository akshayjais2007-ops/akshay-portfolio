"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Copy, Gauge } from "lucide-react";
import { CROWD_LINES, PROFILE } from "@/config/portfolio";
import { extractCrowdSprites, loadCleanSingleArt, CrowdSprite } from "@/lib/cleanArt";

interface Walker {
  spriteIdx: number;
  x: number;
  speed: number;
  height: number;
  bobAmp: number;
  bobFreq: number;
  phase: number;
  layer: "rear" | "front";
  dir: 1 | -1;
  cropBottom: number;
}

interface Props {
  onCopyEmail?: () => void;
}

export function CrowdFooter({ onCopyEmail }: Props) {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const rearRef = useRef<HTMLCanvasElement | null>(null);
  const frontRef = useRef<HTMLCanvasElement | null>(null);

  const [paused, setPaused] = useState(false);
  const [rushHour, setRushHour] = useState(false);
  const [bubbleIdx, setBubbleIdx] = useState<number | null>(null);
  const [copiedHere, setCopiedHere] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [characterSrc, setCharacterSrc] = useState<string | null>(null);

  const pausedRef = useRef(false);
  const speedMultRef = useRef(1);
  const visibleRef = useRef(true);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    speedMultRef.current = rushHour ? 1.85 : 1;
  }, [rushHour]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    loadCleanSingleArt("/art/character-stand.png").then(setCharacterSrc);
  }, []);

  // Keyboard Space shortcut pauses/resumes crowd when footer is in view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || !visibleRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      e.preventDefault();
      setPaused((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let cancelled = false;
    let sprites: CrowdSprite[] = [];
    let walkers: Walker[] = [];
    let lastTime = performance.now();
    let elapsed = 0;

    const buildWalkers = (width: number, sceneH: number) => {
      if (sprites.length === 0) return [];
      const isMobile = width < 640;
      const rearCount = isMobile ? 5 : 12;
      const frontCount = isMobile ? 2 : 5;
      const list: Walker[] = [];

      const pickSprite = (prev: number) => {
        let next = Math.floor(Math.random() * sprites.length);
        if (sprites.length > 1 && next === prev) next = (next + 1) % sprites.length;
        return next;
      };

      let lastIdx = -1;
      for (let i = 0; i < rearCount; i++) {
        const sIdx = pickSprite(lastIdx);
        lastIdx = sIdx;
        const h = sceneH * (isMobile ? 0.54 : 0.58) * (0.92 + Math.random() * 0.14);
        const crossSec = 12 + Math.random() * 6;
        list.push({
          spriteIdx: sIdx,
          x: (i / rearCount) * (width + 280) - 140 + (Math.random() - 0.5) * 35,
          speed: (width + 280) / crossSec,
          height: h,
          bobAmp: 2 + Math.random() * 4,
          bobFreq: 1.7 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          layer: "rear",
          dir: 1,
          cropBottom: h * 0.04,
        });
      }

      lastIdx = -1;
      for (let i = 0; i < frontCount; i++) {
        const sIdx = pickSprite(lastIdx);
        lastIdx = sIdx;
        const h = sceneH * (isMobile ? 0.74 : 0.78) * (0.94 + Math.random() * 0.12);
        const crossSec = 10.5 + Math.random() * 4.5;
        list.push({
          spriteIdx: sIdx,
          x: (i / frontCount) * (width + 420) - 210 + (Math.random() - 0.5) * 40,
          speed: (width + 420) / crossSec,
          height: h,
          bobAmp: 2.5 + Math.random() * 5,
          bobFreq: 1.8 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          layer: "front",
          dir: -1,
          cropBottom: h * 0.22,
        });
      }
      return list;
    };

    const resize = () => {
      const box = sceneRef.current;
      const rear = rearRef.current;
      const front = frontRef.current;
      if (!box || !rear || !front) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = box.clientWidth;
      const h = box.clientHeight;
      for (const c of [rear, front]) {
        c.width = Math.max(1, Math.floor(w * dpr));
        c.height = Math.max(1, Math.floor(h * dpr));
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
        const ctx = c.getContext("2d");
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      walkers = buildWalkers(w, h);
    };

    const drawFrame = (dt: number) => {
      const box = sceneRef.current;
      const rear = rearRef.current;
      const front = frontRef.current;
      if (!box || !rear || !front || sprites.length === 0) return;

      const w = box.clientWidth;
      const h = box.clientHeight;
      const rctx = rear.getContext("2d")!;
      const fctx = front.getContext("2d")!;
      rctx.clearRect(0, 0, w, h);
      fctx.clearRect(0, 0, w, h);

      const mult = speedMultRef.current;
      const active =
        !reducedMotion && !pausedRef.current && visibleRef.current && !document.hidden;
      if (active) elapsed += dt * mult;

      for (const wk of walkers) {
        const sp = sprites[wk.spriteIdx];
        if (!sp) continue;
        const drawW = wk.height * sp.aspect;

        if (active) {
          wk.x += wk.dir * wk.speed * mult * dt;
          const margin = drawW + 60;
          if (wk.dir === 1 && wk.x > w + margin) wk.x = -margin;
          if (wk.dir === -1 && wk.x < -margin) wk.x = w + margin;
        }

        const bob = reducedMotion
          ? 0
          : Math.abs(Math.sin(elapsed * Math.PI * wk.bobFreq + wk.phase)) * wk.bobAmp;
        const y = h - wk.height + wk.cropBottom - bob;
        const targetCtx = wk.layer === "rear" ? rctx : fctx;
        targetCtx.drawImage(sp.canvas, wk.x - drawW / 2, y, drawW, wk.height);
      }
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    if (sceneRef.current) observer.observe(sceneRef.current);

    extractCrowdSprites("/art/crowd.png", 5, 3).then((loaded) => {
      if (cancelled) return;
      sprites = loaded;
      resize();
      lastTime = performance.now();
      drawFrame(0);
      rafId = requestAnimationFrame(tick);
    });

    window.addEventListener("resize", resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const handleCopyEmail = () => {
    if (onCopyEmail) {
      onCopyEmail();
    } else {
      navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    }
    setCopiedHere(true);
    setTimeout(() => setCopiedHere(false), 1800);
  };

  const cycleSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBubbleIdx((prev) => (prev === null ? 0 : (prev + 1) % CROWD_LINES.length));
  };

  return (
    <footer className="relative z-20 w-full bg-black text-[#f8f7f4] min-h-[620px] md:min-h-[640px] flex flex-col justify-between overflow-x-clip">
      {/* Top Black Navigation & Contact Grid */}
      <div className="mx-auto w-full max-w-[1180px] px-6 pt-14 pb-8 sm:px-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
          <div>
            <p className="text-xl font-bold tracking-tight text-[#f8f7f4]">
              {PROFILE.firstName}.
            </p>
            <p className="mt-2 max-w-[230px] text-sm leading-relaxed text-[#b5b5b5]">
              {PROFILE.role}.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b5b5b5]">
              Explore
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#f8f7f4]/90">
              <li><a href="#about" className="hover:text-[#60a5fa] transition">About</a></li>
              <li><a href="#work" className="hover:text-[#60a5fa] transition">Work</a></li>
              <li><a href="#opensource" className="hover:text-[#60a5fa] transition">Open Source</a></li>
              <li><a href="#experience" className="hover:text-[#60a5fa] transition">Experience</a></li>
              <li><a href="#contact" className="hover:text-[#60a5fa] transition">Contact</a></li>
              <li>
                <a href={PROFILE.agencyUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#60a5fa] transition">
                  Aakar Studio ↗
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b5b5b5]">
              Get in touch
            </p>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#f8f7f4] hover:text-[#60a5fa] transition"
            >
              <span>{PROFILE.email}</span>
              {copiedHere ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5 opacity-60" />
              )}
            </button>
            <div className="mt-2 flex items-center gap-4 text-xs text-[#b5b5b5]">
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">GitHub</a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">LinkedIn</a>
              <a href={`https://wa.me/${PROFILE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">WhatsApp</a>
            </div>
            <p className="mt-3 text-xs text-[#7a7a7a]">
              © {new Date().getFullYear()} {PROFILE.fullName}
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-end justify-between border-t border-white/12 pt-6">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            See you around.
          </h2>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-[#f8f7f4] transition hover:border-white hover:bg-white hover:text-black"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated White Crowd Scene */}
      <div
        ref={sceneRef}
        role="button"
        tabIndex={0}
        onClick={() => setPaused((p) => !p)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setPaused((p) => !p);
          }
        }}
        aria-pressed={paused}
        aria-label={paused ? "Resume animated crowd scene" : "Pause animated crowd scene"}
        className="group relative block h-[360px] w-full cursor-pointer overflow-hidden bg-white text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2563eb] sm:h-[440px]"
      >
        {/* Layer 1: Giant pale-gray uppercase first name riding cleanly above the crowd */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[40%] -translate-y-1/2 select-none text-center font-black uppercase leading-none tracking-[-0.045em] text-[#e5e7eb]"
          style={{ fontSize: "clamp(92px, 21.5vw, 355px)" }}
        >
          {PROFILE.firstName}.
        </span>

        {/* Layer 2: Rear crowd canvas */}
        <canvas
          ref={rearRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        {/* Layer 3: Stationary personal character + Interactive Speech Bubble */}
        {characterSrc && (
          <div className="absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center">
            {bubbleIdx !== null && (
              <div className="mb-1 whitespace-nowrap rounded-full border border-[#0f172a]/12 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0f172a] shadow-lg">
                {CROWD_LINES[bubbleIdx]}
              </div>
            )}
            <img
              src={characterSrc}
              alt={`${PROFILE.fullName} standing in the crowd`}
              onClick={cycleSpeech}
              title="Click Akshay for a quote"
              className="pointer-events-auto max-h-[325px] w-auto cursor-pointer object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.16)] transition-transform duration-200 hover:scale-[1.03] select-none sm:max-h-[395px]"
            />
          </div>
        )}

        {/* Layer 4: Foreground crowd canvas */}
        <canvas
          ref={frontRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />

        {/* Top-Right Crowd Controls (Speed + Pause) */}
        <div className="absolute right-4 top-3 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRushHour((r) => !r);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition hover:bg-[#2563eb]"
          >
            <Gauge className="h-3 w-3" />
            <span>{rushHour ? "Rush Hour" : "Chill"}</span>
          </button>
          <span
            className={`pointer-events-none rounded-full bg-black/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition ${
              paused ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {paused ? "Paused · Click or Space" : "Click or Space to pause"}
          </span>
        </div>
      </div>

      {/* Bottom Caption Strip */}
      <div className="bg-black py-4 text-center text-[13px] tracking-wide text-[#b5b5b5]">
        Finally, some traffic on my website.
      </div>
    </footer>
  );
}
