"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Code2,
  Copy,
  FileText,
  Globe,
  Navigation,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { PROFILE, PROJECTS } from "@/config/portfolio";

interface Props {
  open: boolean;
  onClose: () => void;
  onCopyEmail: () => void;
  onOpenResume: () => void;
}

interface ActionItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({ open, onClose, onCopyEmail, onOpenResume }: Props) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const actions = useMemo<ActionItem[]>(() => {
    const jump = (hash: string) => {
      onClose();
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: "smooth" });
    };

    const items: ActionItem[] = [
      { id: "nav-hero", group: "Navigate", label: "Jump to Hero", hint: "30,000 ft", run: () => jump("#hero") },
      { id: "nav-about", group: "Navigate", label: "Jump to About Me", hint: "22,000 ft", run: () => jump("#about") },
      { id: "nav-work", group: "Navigate", label: "Jump to Selected Work", hint: "15,000 ft", run: () => jump("#work") },
      { id: "nav-os", group: "Navigate", label: "Jump to Open Source & GitHub", hint: "10,000 ft", run: () => jump("#opensource") },
      { id: "nav-exp", group: "Navigate", label: "Jump to Experience Journey", hint: "4,500 ft", run: () => jump("#experience") },
      { id: "nav-contact", group: "Navigate", label: "Jump to Contact Touchdown", hint: "0 ft", run: () => jump("#contact") },
      {
        id: "act-resume",
        group: "Quick Actions",
        label: "Open Interactive Resume / Save PDF",
        hint: "CV",
        run: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: "act-email",
        group: "Quick Actions",
        label: `Copy Email (${PROFILE.email})`,
        hint: "Clipboard",
        run: () => {
          onClose();
          onCopyEmail();
        },
      },
      {
        id: "act-github",
        group: "Links",
        label: "Open GitHub Profile",
        hint: "github.com",
        run: () => {
          onClose();
          window.open(PROFILE.github, "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-linkedin",
        group: "Links",
        label: "Open LinkedIn Profile",
        hint: "linkedin.com",
        run: () => {
          onClose();
          window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer");
        },
      },
    ];

    for (const p of PROJECTS) {
      if (p.liveUrl) {
        items.push({
          id: `proj-${p.id}`,
          group: "Live Projects",
          label: `Launch ${p.title}`,
          hint: p.subtitle,
          run: () => {
            onClose();
            window.open(p.liveUrl, "_blank", "noopener,noreferrer");
          },
        });
      }
    }
    return items;
  }, [onClose, onCopyEmail, onOpenResume]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-black/10 bg-white text-[#0f172a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/8 px-5 py-4">
          <Search className="h-4 w-4 text-[#2563eb]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && filtered[0]) filtered[0].run();
            }}
            placeholder="Jump to section, launch project, copy email, open resume..."
            className="w-full bg-transparent text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2.5">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No matching commands found.
            </p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.run}
                className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-sm transition hover:bg-[#eff6ff] hover:text-[#1d4ed8]"
              >
                <span className="flex items-center gap-2.5 font-medium">
                  {item.group === "Navigate" && <Navigation className="h-3.5 w-3.5 text-[#2563eb]" />}
                  {item.id === "act-resume" && <FileText className="h-3.5 w-3.5 text-[#2563eb]" />}
                  {item.id === "act-email" && <Copy className="h-3.5 w-3.5 text-[#2563eb]" />}
                  {item.id === "act-github" && <Code2 className="h-3.5 w-3.5 text-[#2563eb]" />}
                  {item.id === "act-linkedin" && <Globe className="h-3.5 w-3.5 text-[#2563eb]" />}
                  {item.group === "Live Projects" && <Sparkles className="h-3.5 w-3.5 text-[#2563eb]" />}
                  <span>{item.label}</span>
                </span>
                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                  {item.hint}
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-black/8 bg-slate-50 px-5 py-2.5 text-[11px] text-slate-500">
          <span>Press Enter to run top match</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
