"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ProjectItem } from "@/config/portfolio";

interface Props {
  project: ProjectItem;
  index: number;
  onOpen: (p: ProjectItem) => void;
}

function CardArtwork({ id, accent }: { id: string; accent: string }) {
  if (id === "aakar-studio") {
    // 3D architectural perspective grid + glowing studio portal
    return (
      <svg viewBox="0 0 260 120" className="h-full w-full opacity-90" fill="none">
        <defs>
          <linearGradient id="aakarGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.45" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path d="M18 104 L130 22 L242 104" stroke="white" strokeOpacity="0.22" strokeWidth="1.2" />
        <path d="M58 104 L130 22 L202 104" stroke="white" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="18" y1="78" x2="242" y2="78" stroke="white" strokeOpacity="0.16" />
        <line x1="48" y1="54" x2="212" y2="54" stroke="white" strokeOpacity="0.16" />
        <rect x="96" y="34" width="68" height="52" rx="6" fill="url(#aakarGlow)" stroke="#93c5fd" strokeWidth="1.5" />
        <line x1="130" y1="34" x2="130" y2="86" stroke="#93c5fd" strokeOpacity="0.55" strokeDasharray="3 3" />
        <circle cx="130" cy="60" r="8" fill="#60a5fa" fillOpacity="0.9" />
      </svg>
    );
  }

  if (id === "safar") {
    // Route map curve + ₹ deterministic ledger pins
    return (
      <svg viewBox="0 0 260 120" className="h-full w-full opacity-90" fill="none">
        <path
          d="M28 92 C 74 26, 126 98, 174 44 C 198 18, 224 42, 236 32"
          stroke="#7dd3fc"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
        <circle cx="28" cy="92" r="5" fill="#38bdf8" />
        <circle cx="114" cy="64" r="5" fill="white" />
        <circle cx="174" cy="44" r="6" fill="#38bdf8" stroke="white" strokeWidth="2" />
        <rect x="176" y="66" width="68" height="32" rx="8" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.25" />
        <text x="188" y="86" fill="white" fontSize="11" fontWeight="700" fontFamily="sans-serif">
          ₹ 1,450 ✓
        </text>
      </svg>
    );
  }

  if (id === "hostel-connect") {
    // Live campus chat & notice cards
    return (
      <svg viewBox="0 0 260 120" className="h-full w-full opacity-90" fill="none">
        <rect x="22" y="20" width="132" height="28" rx="9" fill="white" fillOpacity="0.15" stroke="white" strokeOpacity="0.22" />
        <circle cx="38" cy="34" r="6" fill="#a5b4fc" />
        <rect x="52" y="29" width="76" height="4" rx="2" fill="white" fillOpacity="0.8" />
        <rect x="52" y="37" width="48" height="3" rx="1.5" fill="white" fillOpacity="0.45" />

        <rect x="92" y="56" width="144" height="30" rx="9" fill="#6366f1" fillOpacity="0.45" stroke="#c7d2fe" strokeOpacity="0.45" />
        <rect x="106" y="66" width="96" height="4" rx="2" fill="white" fillOpacity="0.9" />
        <rect x="106" y="74" width="60" height="3" rx="1.5" fill="white" fillOpacity="0.55" />

        <circle cx="36" cy="96" r="4" fill="#4ade80" />
        <text x="46" y="100" fill="white" fillOpacity="0.8" fontSize="10" fontWeight="600" fontFamily="sans-serif">
          LIVE SYNC · 124 ONLINE
        </text>
      </svg>
    );
  }

  // The Forestta — botanical editorial arch
  return (
    <svg viewBox="0 0 260 120" className="h-full w-full opacity-90" fill="none">
      <path
        d="M92 104 V54 A38 38 0 0 1 168 54 V104"
        stroke="#86efac"
        strokeWidth="1.8"
        fill="white"
        fillOpacity="0.08"
      />
      <path d="M130 92 C130 70, 146 56, 156 48 C142 52, 130 62, 130 78" stroke="#bbf7d0" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M130 84 C130 66, 114 54, 104 48 C118 52, 130 60, 130 74" stroke="#86efac" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="40" y1="104" x2="220" y2="104" stroke="white" strokeOpacity="0.25" />
    </svg>
  );
}

export function ProjectCardVisual({ project, index, onOpen }: Props) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovered: false });

  const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      mx: px * 100,
      my: py * 100,
      hovered: true,
    });
  };

  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, hovered: false })}
      style={{
        transform: tilt.hovered
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-8px)`
          : undefined,
      }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#0f172a]/10 bg-white/95 p-5 text-left shadow-[0_18px_40px_rgba(15,23,42,0.08)] backdrop-blur-sm transition-all duration-200 hover:border-[#2563eb]/45 hover:shadow-[0_24px_55px_rgba(37,99,235,0.18)] ${project.tilt}`}
    >
      {/* Dynamic cobalt spotlight sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(240px circle at ${tilt.mx}% ${tilt.my}%, rgba(37,99,235,0.12), transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        {/* Visual Preview Banner */}
        <div
          className="relative flex h-40 w-full flex-col justify-between overflow-hidden rounded-2xl p-4 text-white"
          style={{
            background: `linear-gradient(135deg, #0b1224 0%, ${project.accent} 135%)`,
          }}
        >
          {/* Bespoke animated SVG preview */}
          <div className="pointer-events-none absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <CardArtwork id={project.id} accent={project.accent} />
          </div>

          <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
            0{index + 1} · {project.tag}
          </span>
          <span className="relative z-10 text-xl font-bold tracking-tight drop-shadow-sm">
            {project.title}
          </span>
        </div>

        <p className="mt-4 text-xs font-semibold text-[#2563eb]">
          {project.subtitle}
        </p>
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#475569]">
          {project.description}
        </p>
      </div>

      <div className="relative z-10 mt-5 flex items-center justify-between border-t border-black/8 pt-3.5">
        <span className="text-[11px] font-medium text-[#64748b]">
          {project.stack.slice(0, 2).join(" · ")}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563eb] text-white transition group-hover:scale-110">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </button>
  );
}
