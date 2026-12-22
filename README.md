<div align="center">

<a href="https://akshay-portfolio-five-omega.vercel.app/" target="_blank">
  <img src="./public/og-image.png" alt="Akshay Jaiswal — Skyfall Illustrated Portfolio" width="100%" />
</a>

<br />

# AKSHAY JAISWAL — Skyfall Portfolio

**Scroll-choreographed illustrated portfolio & interactive HTML5 Canvas crowd footer**  
*Built with Next.js 16 · TypeScript · Tailwind CSS v4 · Lenis · HTML5 Canvas*

<p>
  <a href="https://akshay-portfolio-five-omega.vercel.app/"><strong>🚀 Live Site</strong></a> •
  <a href="#-flight-plan--scroll-choreography"><strong>✈️ Flight Plan</strong></a> •
  <a href="#-interactive-features"><strong>✨ Interactive Features</strong></a> •
  <a href="#-project-architecture"><strong>🗂 Architecture</strong></a> •
  <a href="#-run-locally"><strong>🛠 Run Locally</strong></a>
</p>

</div>

---

## Overview

Instead of a static grid of cards, this portfolio turns a vertical scroll into a continuous **30,000 ft → 0 ft editorial story**—starting in a studio swivel chair above daylight volumetric clouds, leaping out to glide past selected work and live-synced open-source contributions, executing a mid-air barrel roll through experience milestones, sticking a 3-point superhero landing in moonlit midnight clouds, and ending on a bustling monochrome street where pedestrians walk both behind and in front of my standing character.

---

## ✈️ Flight Plan & Scroll Choreography

| Altitude | Section | Visual & Interactive Choreography |
| :--- | :--- | :--- |
| **30,000 ft** | **01 · Hero (`AKSHAY`)** | Giant display typography over parallax daylight clouds, pulsing **"Now Building"** status pill, and custom monochrome-ink character seated in a swivel chair that swaps to a spinning empty chair on scroll. |
| **22,000 ft** | **02 · About Me** | *"A life behind the keyboard."* — concise bio, Aakar Studio link, and full-stack chips while the gliding character floats cleanly in the open right sky with scroll-velocity ink speed lines. |
| **15,000 ft** | **03 · Selected Work** | 4 mouse-reactive **3D-tilt cards** with bespoke animated SVG UI previews (*Aakar Studio 3D*, *SAFAR*, *Hostel Connect*, *The Forestta*) and a full Case-Study lightbox modal. |
| **10,000 ft** | **04 · Open Source & Shipping** | Curated PR highlights + **live GitHub API auto-sync** displaying public repo count, recently updated repos, and automatically surfacing newly merged open-source PRs. |
| **4,500 ft** | **05 · Experience Journey** | Curved dashed SVG flight path through the clouds; the gliding character weaves opposite each milestone card and performs a smooth 360° barrel-roll flip. |
| **0 ft** | **06 · Midnight Touchdown** | Daylight clouds cross-fade into moonlit midnight clouds; character sticks a 3-point superhero landing with an expanding cobalt shockwave ring + **Dual-Mode Contact Toggle** (*Hiring / Internship* vs. *Build with Aakar Studio*). |
| **Street** | **07 · Animated Crowd Footer** | Full-width `#000` nav header + white street scene with giant pale-gray `AKSHAY.` wordmark, opposing rear/front HTML5 Canvas pedestrian layers, **Chill / Rush Hour** speed toggle, `Space` pause/resume, and clickable speech-bubble quotes. |

---

## ✨ Interactive Features

<details>
<summary><strong>⌘K Command Palette & Keyboard Shortcuts</strong> — click to expand</summary>

- Press **`Cmd + K`** (macOS) or **`Ctrl + K`** (Windows/Linux) anywhere on the site to open the instant keyboard launcher.
- Jump directly to any altitude stop (`Hero`, `About`, `Work`, `Open Source`, `Journey`, `Touchdown`), launch live project deployments, open the official PDF Resume drawer, or copy `akshayjais2007@gmail.com` to clipboard with a toast confirmation.
- Press **`Space`** while the Crowd Footer is in view to pause or resume street traffic.

</details>

<details>
<summary><strong>HTML5 Canvas Animated Crowd Engine (<code>CrowdFooter.tsx</code>)</strong> — click to expand</summary>

- Slices a 5×3 monochrome ink sprite sheet (`public/art/crowd.png`) at runtime with an automatic border flood-fill alpha cleaner (`src/lib/cleanArt.ts`) so every pedestrian renders crisp on Retina displays.
- Renders a 4-layer depth stack: **Giant `AKSHAY.` Wordmark → Rear Crowd Canvas (crossing right) → Stationary Character (clickable for witty speech-bubble quotes) → Foreground Crowd Canvas (crossing left)**.
- Automatically pauses when scrolled out of view (`IntersectionObserver`), when the browser tab is hidden (`document.hidden`), or when `prefers-reduced-motion: reduce` is active.
- Includes a live **Chill / Rush Hour** speed toggle (`1×` vs `1.85×`).

</details>

<details>
<summary><strong>Live GitHub PR & Activity Sync (<code>OpenSourceSection.tsx</code>)</strong> — click to expand</summary>

- Queries GitHub's public REST API on load for `@akshayjais2007-ops` profile stats, top 3 recently updated repositories, and latest merged pull requests (`type:pr is:merged`).
- Automatically merges newly landed open-source PRs ahead of curated highlights (deduped by URL) and falls back cleanly to static config if GitHub rate-limits.

</details>

<details>
<summary><strong>Official Embedded PDF Resume & Dual-Mode Contact</strong> — click to expand</summary>

- Clicking **Resume** in the top pill navbar (or via `⌘K`) opens `ResumeDrawer.tsx` with `public/Akshay-Jaiswal-Resume.pdf` embedded directly, plus 1-click **Download PDF** and **Open Tab** actions.
- The Midnight Contact section toggles seamlessly between **Hiring / Internship** and **Build with Aakar Studio**, dynamically updating the pitch copy and pre-filled WhatsApp message.

</details>

---

## 🗂 Project Architecture

```text
akshay-portfolio/
├── public/
│   ├── Akshay-Jaiswal-Resume.pdf   # Official 1-page PDF resume
│   ├── og-image.png                # 1200×630 custom Open Graph social preview
│   └── art/                        # Custom monochrome-ink character PNGs, 5×3 crowd sheet & volumetric day/night clouds
└── src/
    ├── app/
    │   ├── layout.tsx              # Plus Jakarta Sans, asset preloads, OG & Twitter metadata
    │   ├── globals.css             # Tailwind CSS v4 theme config
    │   ├── icon.svg                # Custom AJ cobalt favicon
    │   └── page.tsx                # Entry point
    ├── config/
    │   └── portfolio.ts            # Single source of truth for profile, projects, experience, open source & HUD stops
    ├── lib/
    │   └── cleanArt.ts             # BFS corner flood-fill alpha cleaner & 5×3 tight crowd sprite extractor
    └── components/
        ├── SkyfallExperience.tsx   # Lenis scroll engine, volumetric clouds, flight path, Altitude HUD & Contact
        ├── ProjectCardVisual.tsx   # Mouse-reactive 3D-tilt cards with bespoke animated SVG UI previews
        ├── OpenSourceSection.tsx   # Curated PRs + live GitHub API auto-sync
        ├── CrowdFooter.tsx         # Dual-canvas pedestrian engine, Rush Hour toggle & speech bubbles
        ├── CommandPalette.tsx      # Cmd+K / Ctrl+K keyboard launcher
        └── ResumeDrawer.tsx        # Official PDF resume viewer & download modal
```

---

## 🛠 Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

To customize projects, bio, skills, or links, edit **`src/config/portfolio.ts`**—the entire site, Altitude HUD, and Command Palette update automatically.

---

## 📬 Connect

- **Live Portfolio:** [akshay-portfolio-five-omega.vercel.app](https://akshay-portfolio-five-omega.vercel.app/)
- **Agency:** [Aakar Studio 3D](https://aakar-studio-3d.vercel.app)
- **GitHub:** [github.com/akshayjais2007-ops](https://github.com/akshayjais2007-ops)
- **LinkedIn:** [linkedin.com/in/akshayjais](https://www.linkedin.com/in/akshayjais/)
- **Email:** `akshayjais2007@gmail.com`
