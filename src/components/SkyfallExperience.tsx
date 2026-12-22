"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  FileText,
  Mail,
  MessageCircle,
  X,
} from "lucide-react";
import {
  ALTITUDE_STOPS,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SKILLS,
} from "@/config/portfolio";
import { loadCleanSingleArt } from "@/lib/cleanArt";
import { CommandPalette } from "./CommandPalette";
import { CrowdFooter } from "./CrowdFooter";
import { OpenSourceSection } from "./OpenSourceSection";
import { ProjectCardVisual } from "./ProjectCardVisual";
import { ResumeDrawer } from "./ResumeDrawer";

export function SkyfallExperience() {
  const [art, setArt] = useState<{
    chair: string | null;
    emptyChair: string | null;
    fall: string | null;
    land: string | null;
  }>({ chair: null, emptyChair: null, fall: null, land: null });

  const [progress, setProgress] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [contactMode, setContactMode] = useState<"hire" | "agency">("hire");
  const [toast, setToast] = useState<string | null>(null);

  const skySectionRef = useRef<HTMLDivElement | null>(null);
  const lastScrollY = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    showToast(`Copied ${PROFILE.email}`);
  }, [showToast]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Load & auto-clean all 4 transparent character PNGs
  useEffect(() => {
    let alive = true;
    Promise.all([
      loadCleanSingleArt("/art/character-chair.png"),
      loadCleanSingleArt("/art/chair-empty.png"),
      loadCleanSingleArt("/art/character-fall.png"),
      loadCleanSingleArt("/art/character-land.png"),
    ]).then(([chair, emptyChair, fall, land]) => {
      if (alive) setArt({ chair, emptyChair, fall, land });
    });
    return () => {
      alive = false;
    };
  }, []);

  // Lenis smooth scroll + normalized progress & scroll velocity across skyfall journey
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      const loop = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    let velReset: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      const el = skySectionRef.current;
      if (!el) return;
      const y = window.scrollY;
      const dv = Math.min(1, Math.abs(y - lastScrollY.current) / 48);
      lastScrollY.current = y;
      setVelocity(dv);

      if (velReset) clearTimeout(velReset);
      velReset = setTimeout(() => setVelocity(0), 140);

      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / total));
      setProgress(p);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      if (velReset) clearTimeout(velReset);
      lenis?.destroy();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Skyfall choreography phases
  const hasLeaped = progress > 0.035;
  const hasLanded = progress > 0.865;

  // Piecewise flight path staying in open sky opposite every section's content
  const fallNorm = Math.min(1, Math.max(0, (progress - 0.035) / (0.865 - 0.035)));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const smooth = (t: number) => t * t * (3 - 2 * t);

  let gliderX = 28;
  let gliderY = -10;
  let gliderScale = 1;

  if (fallNorm < 0.24) {
    const t = smooth(fallNorm / 0.24);
    gliderX = lerp(14, 28, t);
    gliderY = lerp(-40, -6, t);
  } else if (fallNorm < 0.54) {
    const t = smooth((fallNorm - 0.24) / 0.30);
    gliderX = lerp(28, 36, Math.sin(t * Math.PI));
    gliderY = lerp(-6, -155, Math.sin(t * Math.PI));
    gliderScale = lerp(1, 0.76, Math.sin(t * Math.PI));
  } else if (fallNorm < 0.68) {
    const t = smooth((fallNorm - 0.54) / 0.14);
    gliderX = lerp(28, 25, t);
    gliderY = lerp(-6, 10, t);
  } else if (fallNorm < 0.82) {
    const t = smooth((fallNorm - 0.68) / 0.14);
    gliderX = lerp(25, -26, t);
    gliderY = lerp(10, -14, t);
  } else {
    const t = smooth((fallNorm - 0.82) / 0.18);
    gliderX = lerp(-26, 24, t);
    gliderY = lerp(-14, 28, t);
  }

  // Smooth barrel-roll flip through middle of Experience
  const flipProgress = smooth(Math.min(1, Math.max(0, (fallNorm - 0.68) / 0.14)));
  const gliderRot = -8 + Math.sin(fallNorm * Math.PI * 5) * 10 + flipProgress * 360;

  // Smooth sky-to-midnight background blend
  const nightBlend = Math.min(1, Math.max(0, (progress - 0.74) / 0.15));

  // Current Altitude HUD readout
  const currentAltFt = Math.max(0, Math.round((1 - Math.min(1, progress / 0.9)) * 30000));
  const activeStop =
    ALTITUDE_STOPS.find((s) => progress >= s.range[0] && progress < s.range[1]) ??
    ALTITUDE_STOPS[ALTITUDE_STOPS.length - 1];

  const waText =
    contactMode === "hire"
      ? "Hi Akshay! Saw your portfolio and would love to discuss a software engineering role or internship."
      : "Hi Akshay! I'd love to build a flagship website with Aakar Studio.";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#eef6ff] text-[#0f172a] selection:bg-[#2563eb] selection:text-white">
      {/* Floating Top Pill Navbar */}
      <header className="fixed top-4 left-1/2 z-40 w-max max-w-[95vw] -translate-x-1/2">
        <nav className="flex items-center gap-0.5 sm:gap-1 rounded-full border border-black/10 bg-white/85 px-2 py-1.5 text-xs font-medium text-[#0f172a] shadow-sm backdrop-blur-md">
          <a
            href="#hero"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0f172a] text-[11px] font-bold text-white transition hover:bg-[#2563eb]"
          >
            AJ
          </a>
          <a href="#about" className="hidden rounded-full px-2.5 py-1.5 hover:bg-black/5 transition sm:inline">
            About
          </a>
          <a href="#work" className="rounded-full px-2.5 py-1.5 hover:bg-black/5 transition">
            Work
          </a>
          <a href="#opensource" className="hidden rounded-full px-2.5 py-1.5 hover:bg-black/5 transition md:inline">
            Open Source
          </a>
          <a href="#experience" className="rounded-full px-2.5 py-1.5 hover:bg-black/5 transition">
            Journey
          </a>
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 hover:bg-black/5 transition"
          >
            <FileText className="h-3.5 w-3.5 text-[#2563eb]" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette"
            className="hidden items-center gap-1 rounded-full border border-black/10 bg-slate-100/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#2563eb] hover:text-[#2563eb] sm:inline-flex"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>
          <a
            href="#contact"
            className="rounded-full bg-[#2563eb] px-3 py-1.5 font-semibold text-white transition hover:bg-[#1d4ed8]"
          >
            Contact
          </a>
        </nav>
      </header>

      {/* Right-Edge Interactive Altitude / Flight HUD (Desktop) */}
      <aside
        aria-label="Flight altitude navigation"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
      >
        <div
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] uppercase backdrop-blur-md transition ${
            nightBlend > 0.5
              ? "border border-white/15 bg-white/10 text-blue-200"
              : "border border-black/10 bg-white/75 text-[#2563eb]"
          }`}
        >
          {currentAltFt.toLocaleString()} ft
        </div>
        <div className="flex flex-col items-end gap-2">
          {ALTITUDE_STOPS.map((stop) => {
            const isCurrent = activeStop.id === stop.id;
            return (
              <a
                key={stop.id}
                href={`#${stop.id}`}
                className="group flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em]"
              >
                <span
                  className={`transition ${
                    isCurrent
                      ? nightBlend > 0.5
                        ? "text-white opacity-100"
                        : "text-[#0f172a] opacity-100"
                      : nightBlend > 0.5
                      ? "text-white/50 opacity-0 group-hover:opacity-100"
                      : "text-slate-500 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {stop.label}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isCurrent
                      ? "h-2.5 w-2.5 bg-[#2563eb] ring-4 ring-[#2563eb]/25"
                      : nightBlend > 0.5
                      ? "h-1.5 w-1.5 bg-white/40 group-hover:bg-white"
                      : "h-1.5 w-1.5 bg-slate-400/70 group-hover:bg-[#2563eb]"
                  }`}
                />
              </a>
            );
          })}
        </div>
      </aside>

      {/* Main Skyfall Scroll World */}
      <div ref={skySectionRef} className="relative">
        {/* Sticky Atmospheric Sky & Real Volumetric Clouds Backdrop */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#d9ecff]">
          <img
            src="/art/clouds-day.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover select-none"
            style={{
              opacity: 1 - nightBlend,
              transform: `scale(1.14) translate3d(${-progress * 32}px, ${-progress * 28}px, 0)`,
            }}
          />
          <img
            src="/art/clouds-night.png"
            alt=""
            className="absolute inset-0 h-full w-full object-cover select-none"
            style={{
              opacity: nightBlend,
              transform: `scale(1.14) translate3d(${(1 - progress) * 24}px, ${-progress * 20}px, 0)`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(238,246,255,0.18) 0%, rgba(255,255,255,0.32) 60%, rgba(238,246,255,0.22) 100%)",
              opacity: 1 - nightBlend,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,13,26,0.36) 0%, rgba(11,19,43,0.28) 55%, rgba(0,0,0,0.65) 100%)",
              opacity: nightBlend,
            }}
          />
        </div>

        {/* Fixed Gliding Character Layer + Scroll-Velocity Ink Speed Lines */}
        {art.fall && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[15] flex items-center justify-center transition-opacity duration-300"
            style={{
              opacity: hasLeaped && !hasLanded ? 1 : 0,
            }}
          >
            <div
              className="relative"
              style={{
                transform: `translate3d(${gliderX}vw, ${gliderY}px, 0) scale(${gliderScale}) rotate(${gliderRot}deg)`,
                transition: "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* Subtle hand-drawn motion speed lines when scrolling fast */}
              <svg
                viewBox="0 0 220 120"
                className="pointer-events-none absolute -top-16 left-1/2 w-44 -translate-x-1/2 transition-opacity duration-150"
                style={{ opacity: velocity * 0.7 }}
                fill="none"
              >
                <line x1="60" y1="8" x2="60" y2="85" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeDasharray="16 10" />
                <line x1="110" y1="0" x2="110" y2="96" stroke="#0f172a" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="20 12" />
                <line x1="160" y1="14" x2="160" y2="82" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeDasharray="14 10" />
              </svg>

              <img
                src={art.fall}
                alt=""
                className="w-[155px] sm:w-[250px] md:w-[300px] drop-shadow-[0_24px_30px_rgba(15,23,42,0.18)] select-none"
              />
            </div>
          </div>
        )}

        {/* 1. HERO — Giant Name + Sitting in Swivel Chair + Now Building Status Pill */}
        <section
          id="hero"
          className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 pt-20 pb-12"
        >
          {/* Live "Now Building" Status Pill */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#0f172a]/10 bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold text-[#0f172a] shadow-sm backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563eb] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563eb]" />
            </span>
            <span className="text-[#475569]">Now building:</span>
            <span>{PROFILE.nowBuilding}</span>
          </div>

          <div className="relative flex w-full max-w-6xl flex-col items-center justify-center">
            <h1
              className="select-none text-center font-black uppercase leading-[0.86] tracking-[-0.055em] text-[#0f172a]"
              style={{ fontSize: "clamp(72px, 19.5vw, 275px)" }}
            >
              {PROFILE.firstName}
            </h1>

            <div className="relative -mt-12 flex h-[300px] items-center justify-center sm:-mt-28 sm:h-[430px] md:-mt-36 md:h-[490px]">
              {art.chair && (
                <img
                  src={art.chair}
                  alt={`${PROFILE.fullName} sitting in studio chair`}
                  className="h-full w-auto object-contain drop-shadow-[0_24px_28px_rgba(15,23,42,0.18)] transition-all duration-300"
                  style={{
                    opacity: hasLeaped ? 0 : 1,
                    transform: hasLeaped ? "scale(0.92) translateY(20px)" : "scale(1)",
                  }}
                />
              )}
              {art.emptyChair && (
                <img
                  src={art.emptyChair}
                  alt="Empty swivel chair"
                  className="pointer-events-none absolute inset-0 mx-auto h-full w-auto object-contain transition-all duration-500"
                  style={{
                    opacity: hasLeaped ? 1 : 0,
                    transform: hasLeaped
                      ? `rotate(${Math.min(18, progress * 180)}deg) translateY(-10px)`
                      : "rotate(0deg)",
                  }}
                />
              )}
            </div>
          </div>

          <div className="mt-4 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0f172a]/55">
            <span>01 / {PROFILE.role}</span>
            <span className="animate-bounce text-[#2563eb]">Scroll to leave the chair ↓</span>
          </div>
        </section>

        {/* 2. ABOUT — "A life behind the keyboard." */}
        <section
          id="about"
          className="relative z-10 mx-auto flex min-h-[82vh] max-w-5xl flex-col justify-center px-6 py-24"
        >
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2563eb]">
              02 / About Me
            </span>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0f172a] sm:text-6xl">
              A life behind the keyboard.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-[#1e293b]/85 sm:text-xl">
              I&apos;m <strong className="font-semibold text-[#0f172a]">{PROFILE.fullName}</strong>, a
              software engineer, creative developer, and founder of{" "}
              <a
                href={PROFILE.agencyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#2563eb] decoration-2 underline-offset-4 hover:text-[#2563eb]"
              >
                Aakar Studio
              </a>
              . {PROFILE.tagline}
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[#0f172a]/10 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#0f172a]/85 shadow-sm backdrop-blur-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SELECTED WORK — 3D-Tilt Cards with Bespoke Visual Previews */}
        <section id="work" className="relative z-20 mx-auto max-w-6xl px-6 py-24">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2563eb]">
                03 / Selected Work
              </span>
              <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0f172a] sm:text-6xl">
                Selected work.
              </h2>
            </div>
            <p className="max-w-xs text-sm text-[#334155]">
              From interactive 3D agency flagships to deterministic AI planners and campus platforms.
            </p>
          </div>

          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECTS.map((proj, idx) => (
              <ProjectCardVisual
                key={proj.id}
                project={proj}
                index={idx}
                onOpen={setActiveProject}
              />
            ))}
          </div>
        </section>

        {/* 4. OPEN SOURCE & LIVE GITHUB PROOF */}
        <OpenSourceSection />

        {/* 5. EXPERIENCE — Curved Dashed Flight Path Through the Clouds */}
        <section id="experience" className="relative z-20 mx-auto max-w-5xl px-6 py-24">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2563eb]">
            05 / Journey
          </span>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0f172a] sm:text-6xl">
            Experience.
          </h2>

          <div className="relative mt-16">
            <svg
              aria-hidden="true"
              viewBox="0 0 600 760"
              fill="none"
              className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-[520px] -translate-x-1/2 md:block"
            >
              <path
                d="M 300 10 C 520 130, 80 260, 300 390 C 520 520, 100 630, 300 750"
                stroke="#2563eb"
                strokeOpacity="0.35"
                strokeWidth="3"
                strokeDasharray="10 10"
                strokeLinecap="round"
              />
            </svg>

            <div className="space-y-12 md:space-y-14">
              {EXPERIENCE.map((item) => (
                <div
                  key={item.role}
                  className={`relative flex w-full ${
                    item.side === "right" ? "md:justify-end" : "md:justify-start"
                  }`}
                >
                  <div className="w-full max-w-md rounded-3xl border border-[#0f172a]/10 bg-white/92 p-6 shadow-md backdrop-blur-md">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2563eb]">
                      {item.period}
                    </span>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#0f172a]">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 text-sm font-semibold text-[#475569]">
                      {item.org}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {item.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.badges.map((b) => (
                        <span
                          key={b}
                          className="rounded-full bg-[#eff6ff] px-3 py-1 text-[11px] font-semibold text-[#1d4ed8]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. MIDNIGHT CONTACT — Dual-Mode Toggle + Superhero Landing Shockwave */}
        <section
          id="contact"
          className="relative z-20 flex min-h-screen flex-col items-center justify-center px-6 py-28 text-white"
        >
          <div className="mx-auto grid w-full max-w-5xl items-center gap-12 md:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#60a5fa]">
                06 / Touchdown
              </span>
              <h2 className="mt-3 text-5xl font-black tracking-tight sm:text-6xl">
                Let&apos;s build something.
              </h2>

              {/* Dual-Mode Toggle: Hiring vs Agency Client */}
              <div className="mt-6 inline-flex rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setContactMode("hire")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    contactMode === "hire"
                      ? "bg-[#2563eb] text-white shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Hiring / Internship
                </button>
                <button
                  type="button"
                  onClick={() => setContactMode("agency")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    contactMode === "agency"
                      ? "bg-[#2563eb] text-white shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Build with Aakar Studio
                </button>
              </div>

              <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300">
                {contactMode === "hire" ? (
                  <>
                    Looking for a <strong className="text-white">Full-Stack / Creative Engineer</strong> who
                    ships fast, writes clean TypeScript & Python, and sweats the details? Let&apos;s talk.
                  </>
                ) : (
                  <>
                    Want a custom, mobile-first or 3D flagship website built for your business with{" "}
                    <strong className="text-white">Aakar Studio</strong>? Direct founder reply within 24 hours.
                  </>
                )}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-[#1d4ed8]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{contactMode === "hire" ? "WhatsApp Me" : "Scope a Project"}</span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-black"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy Email</span>
                </button>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-white hover:text-white"
                  aria-label="Open default mail client"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-6 flex items-center gap-5 text-xs font-medium text-slate-400">
                <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                  GitHub ↗
                </a>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                  LinkedIn ↗
                </a>
                <a href={PROFILE.agencyUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                  Aakar Studio 3D ↗
                </a>
              </div>
            </div>

            {/* 3-Point Superhero Landing Character + Expanding Cobalt Shockwave Ring */}
            <div className="relative flex flex-col items-center justify-center">
              {/* Ambient Cobalt Glow */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 h-14 w-72 rounded-full bg-[#2563eb]/50 blur-2xl transition-all duration-500"
                style={{
                  transform: hasLanded ? "scale(1.15)" : "scale(0.5)",
                  opacity: hasLanded ? 1 : 0.2,
                }}
              />
              {/* Expanding Impact Shockwave Ring */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1 h-12 w-60 rounded-full border-2 border-[#60a5fa]/70 transition-all duration-700 ${
                  hasLanded ? "scale-125 opacity-0" : "scale-50 opacity-70"
                }`}
              />

              {art.land && (
                <img
                  src={art.land}
                  alt={`${PROFILE.fullName} superhero landing`}
                  className="relative z-10 w-[270px] sm:w-[350px] object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)] transition-all duration-500"
                  style={{
                    transform: hasLanded ? "translateY(0) scale(1)" : "translateY(-44px) scale(0.92)",
                    opacity: hasLanded ? 1 : 0.72,
                  }}
                />
              )}
              <div className="relative z-0 -mt-3 h-1.5 w-48 rounded-full bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent" />
            </div>
          </div>
        </section>
      </div>

      {/* 7. ANIMATED CROWD FOOTER */}
      <CrowdFooter onCopyEmail={copyEmail} />

      {/* Interactive Project Case-Study Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border border-black/10 bg-white p-7 text-[#0f172a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project details"
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[#0f172a] hover:bg-black hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
              {activeProject.tag}
            </span>
            <h3 className="mt-2 text-3xl font-extrabold tracking-tight">
              {activeProject.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#64748b]">
              {activeProject.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#334155]">
              {activeProject.description}
            </p>

            <div className="mt-4 rounded-2xl bg-[#eff6ff] px-4 py-3 text-xs font-semibold text-[#1d4ed8]">
              {activeProject.impact}
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {activeProject.stack.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-black/10 bg-slate-50 px-3 py-1 text-xs font-medium text-[#334155]"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
                >
                  <span>Open Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {activeProject.githubUrl && (
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-5 py-2.5 text-xs font-semibold text-[#0f172a] transition hover:border-black"
                >
                  <span>View Source</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onCopyEmail={copyEmail}
        onOpenResume={() => setResumeOpen(true)}
      />

      {/* Interactive Recruiter Resume Drawer */}
      <ResumeDrawer open={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* Global Copy Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0f172a] px-4 py-2.5 text-xs font-semibold text-white shadow-xl"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
