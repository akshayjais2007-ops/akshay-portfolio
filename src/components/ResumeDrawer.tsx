"use client";

import { ArrowUpRight, Download, X } from "lucide-react";
import { PROFILE } from "@/config/portfolio";

interface Props {
  open: boolean;
  onClose: () => void;
}

const RESUME_PATH = "/Akshay-Jaiswal-Resume.pdf";

export function ResumeDrawer({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${PROFILE.fullName} Official Resume`}
        className="relative flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-black/10 bg-white text-[#0f172a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-5 py-4 sm:px-7">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
              Official Resume · PDF
            </span>
            <h3 className="text-lg font-extrabold tracking-tight sm:text-xl">
              {PROFILE.fullName}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={RESUME_PATH}
              download="Akshay-Jaiswal-Resume.pdf"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
            <a
              href={RESUME_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-3.5 py-2 text-xs font-semibold text-[#0f172a] transition hover:border-black"
            >
              <span>Open Tab</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[#0f172a] transition hover:bg-black hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded Official PDF */}
        <div className="relative flex-1 bg-slate-100">
          <iframe
            src={`${RESUME_PATH}#view=FitH`}
            title={`${PROFILE.fullName} Resume PDF`}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
