# Harsh Raj — AI Developer & Creative Engineer Portfolio

A dark-themed, scroll-driven interactive portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Framer Motion**. The site opens with a full-viewport 192-frame canvas scrollytelling sequence synchronized with narrative overlays, followed by an interactive About & Skills section and an auto-cycling Projects showcase.

- **Owner:** Harsh Raj (Patna, India)
- **Education:** Computer Science & Data Analytics, Indian Institute of Technology Patna (IIT Patna)
- **Repository:** [github.com/harshraj9428-stack/Portfolio](https://github.com/harshraj9428-stack/Portfolio)
- **GitHub Profile:** [github.com/harshraj9428-stack](https://github.com/harshraj9428-stack)
- **LinkedIn Profile:** [linkedin.com/in/harsh-raj-861213338](https://www.linkedin.com/in/harsh-raj-861213338)

---

## Table of Contents

- [Tech Stack & Dependencies](#tech-stack--dependencies)
- [Project Structure](#project-structure)
- [Assets Inventory](#assets-inventory)
- [Sections & Features](#sections--features)
  - [1. Scrollytelling Canvas & Narrative Overlay](#1-scrollytelling-canvas--narrative-overlay)
  - [2. About, Stats & Skills](#2-about-stats--skills)
  - [3. Interactive Projects Showcase](#3-interactive-projects-showcase)
  - [4. Footer](#4-footer)
- [Design System & Styling](#design-system--styling)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Available Scripts & Launchers](#available-scripts--launchers)
- [Configuration Files](#configuration-files)

---

## Tech Stack & Dependencies

| Category | Package / Tool | Version / Details |
| :--- | :--- | :--- |
| Framework | `next` | `16.2.2` (App Router) |
| UI Library | `react`, `react-dom` | `19.2.4` |
| Language | `typescript` | `^5` (`strict: true`, target `ES2017`) |
| Styling | `tailwindcss`, `@tailwindcss/postcss` | `^4` |
| Animation | `framer-motion` | `^12.38.0` |
| Typography | `next/font/google` | `Geist`, `Geist_Mono`, `Syne`, `DM_Sans` |
| Linting | `eslint`, `eslint-config-next` | `^9`, `16.2.2` (`core-web-vitals`, `typescript`) |
| Type Definitions | `@types/node`, `@types/react`, `@types/react-dom` | `^20`, `^19`, `^19` |

---

## Project Structure

```text
Portfolio/
├── app/
│   ├── favicon.ico                  # Site favicon (25,931 bytes)
│   ├── globals.css                  # Tailwind v4 import, theme tokens, custom scrollbar, typing keyframes
│   ├── layout.tsx                   # Root layout, Google Fonts setup, SEO metadata
│   └── page.tsx                     # Main page assembling ScrollyCanvas, Overlay, About, Projects, Footer
├── components/
│   ├── ScrollyCanvas.tsx            # 800vh scroll-linked 192-frame HTML5 canvas renderer + grain/vignette
│   ├── Overlay.tsx                  # Sticky viewport overlays, social sidebar, 4 scroll-driven narrative beats
│   ├── About.tsx                    # Bio, 3D tilt stat cards, categorized tech stack pills
│   └── Projects.tsx                 # Auto-cycling 7-project accordion with progress bar and external links
├── public/
│   ├── sequence/                    # Desktop frame sequence (192 PNGs + 192 WebPs)
│   └── sequence-mobile/             # Mobile-optimized frame sequence (96 WebPs)
├── AGENTS.md                        # Next.js agent guidance referencing node_modules/next/dist/docs/
├── CLAUDE.md                        # Imports @AGENTS.md
├── eslint.config.mjs                # ESLint flat config (Next.js Core Web Vitals + TypeScript)
├── next.config.ts                   # Next.js configuration
├── package.json                     # Dependencies and npm scripts
├── postcss.config.mjs               # PostCSS plugin config for Tailwind CSS v4
├── run.bat                          # Windows launcher (auto-installs node_modules if missing, opens browser, runs dev)
├── start-server.bat                 # Quick Windows launcher (opens browser and runs npm run dev)
├── tsconfig.json                    # TypeScript compiler config with @/* -> ./* path alias
└── README.md                        # Project documentation
```

---

## Assets Inventory

All static visual and media assets in the repository are accounted for below:

### 1. Frame Sequences (`public/`)

| Directory | Format | File Pattern | Frame Count | Total Size | Purpose / Status |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `public/sequence/` | PNG | `frame_000_delay-0.041s.png` – `frame_191_delay-0.041s.png` | 192 | 101.77 MB | Full-resolution desktop scroll sequence (~24 fps timing metadata). Actively loaded by `components/ScrollyCanvas.tsx`. |
| `public/sequence/` | WebP | `frame_000.webp` – `frame_191.webp` | 192 | 4.03 MB | Compressed WebP version of the 192-frame sequence (~96% smaller than PNGs). |
| `public/sequence-mobile/` | WebP | `frame_000.webp` – `frame_095.webp` | 96 | 0.82 MB | Half-frame-count mobile-optimized WebP sequence for low-bandwidth / mobile rendering. |

**Combined `public/` Sequence Assets:** `480` files (`106.62 MB` total across PNG and WebP sets).

### 2. App Icon & Embedded Code Assets

| Asset | Location | Details |
| :--- | :--- | :--- |
| Favicon | `app/favicon.ico` | `25,931` bytes (~25.3 KB) browser tab icon. |
| Film Grain Texture | `components/ScrollyCanvas.tsx` | Inline SVG `<feTurbulence>` fractal noise data URI (`opacity-[0.04]`, `mix-blend-overlay`). |
| Vignette Overlay | `components/ScrollyCanvas.tsx` | CSS radial gradient (`ellipse_at_center`, `transparent 10%` to `#000000 110%`, `opacity-90`). |
| Vector Icons | `components/Overlay.tsx`, `components/Projects.tsx` | Inline SVGs for GitHub, LinkedIn, downward scroll arrow, and external link indicator. |

---

## Sections & Features

### 1. Scrollytelling Canvas & Narrative Overlay

Implemented across `components/ScrollyCanvas.tsx` and `components/Overlay.tsx` inside an `800vh` scroll container with a sticky `100dvh` stage:

- **Canvas Frame Engine (`ScrollyCanvas.tsx`):**
  - Maps `useScroll` progress `[0, 1]` across `FRAME_COUNT = 192` (`000`–`191`) with a subtle parallax scale (`1` → `1.05`).
  - **Progressive Preloading:** Immediately preloads frames `000`–`029`, then lazy-loads frames `030`–`191` after a `500ms` delay.
  - **Performance Optimizations:** `devicePixelRatio` canvas scaling, cover-fit aspect-ratio drawing, and `lastDrawnFrame` debouncing inside `requestAnimationFrame` so frames only redraw when the rounded frame index changes.
- **Narrative Overlay (`Overlay.tsx`):**
  - **Persistent Social Sidebar:** Positioned top-right horizontally on mobile and bottom-left vertically with a gradient line on desktop (`md:`+), linking to GitHub and LinkedIn.
  - **4 Scroll-Synchronized Sections** using `scrollYProgress` transforms for opacity, vertical offset, scale, and blur (`blur(0px)` ↔ `blur(12px)`):
    1. **Hero (`0%–20%`):** Displays `HARSH RAJ.`, subtitle `Building Intelligence · Shaping What Comes Next`, a `View My Work` CTA button linking to `#projects`, and an animated `Scroll` cue.
    2. **Education (`15%–50%`, peak `25%–40%`):** `Computer Science & Data Analytics — Indian Institute of Technology Patna`.
    3. **Specialization (`45%–80%`, peak `55%–70%`):** `Focused on building AI-powered applications, automation systems, and intelligent full-stack products using modern technologies and large language models.`
    4. **Tagline (`72%–92%`, peak `80%–86%`):** `Designing intelligent systems & AI-driven digital experiences.`

### 2. About, Stats & Skills

Implemented in `components/About.tsx` (`#about`):

- **Ambient Background:** Pulsing cyan blur orb (`bg-cyan-500/10`, `blur-[120px]`), automatically disabled when `useReducedMotion()` is enabled.
- **Narrative Bio:** Covers Harsh's AI-first engineering approach in Patna, India, his Computer Science & Data Analytics studies at IIT Patna, shipping products under real deadlines, digitizing his family's 25-year-old jewellery business with a custom daily billing system, and his long-term goal to found his own company.
- **Interactive 3D Tilt Cards (`TiltCard`):** Powered by Framer Motion `useMotionValue`, `useSpring`, and `useTransform` (`transformPerspective: 700`):
  - `5+` — Projects shipped
  - `Digitized` — Family business
  - `AI-first` — Build approach
  - `Solo` — Working mode
- **Categorized Tech Stack:**
  - **Frontend:** `React`, `Next.js`, `TypeScript`, `Tailwind CSS`, `Framer Motion`
  - **Backend:** `Python`, `FastAPI`, `Firebase`, `SQLite`
  - **AI / ML:** `Groq API`, `Ollama`, `OpenCV`, `Whisper`, `Edge-TTS`
  - **Tools:** `Git`, `Streamlit`, `Telegram Bots`, `ReportLab`

### 3. Interactive Projects Showcase

Implemented in `components/Projects.tsx` (`#projects`):

- **UI & Motion Mechanics:**
  - Auto-cycles every `3000ms` (`CYCLE_DURATION`) across all 7 projects; clicking any row or top-right dot indicator selects that project immediately.
  - Active row expands via `AnimatePresence` to reveal description, monospace tech tags, action pills (`Live App`, `GitHub`, `View Profile`), and an animated full-width linear progress bar along the bottom border.
  - Background radial glow subtly shifts vertically (`25 + activeIndex * 10%`) as the active project changes.

| # | Project | Status | Description | Stack Tags | Links |
| :-: | :--- | :---: | :--- | :--- | :--- |
| `01` | **Gem_Astro** | `Building` | Advanced astrological intelligence engine powered by LLMs for real-time insights based on planetary alignments. | `Next.js`, `GPT-4`, `FastAPI`, `PostgreSQL` | [LinkedIn Post](https://www.linkedin.com/posts/harsh-raj-861213338_ai-machinelearning-startup-activity-7445172452328062976-zl4m?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFS_wgkBfG5G1Wezqa7T_G8_U0CF1n1Hoa4) |
| `02` | **Sami Ai assistent** | `Building` | Personalized voice-activated AI assistant integrated with local smart home protocols and contextual memory. | `Python`, `TensorFlow`, `Whisper`, `WebSockets` | [LinkedIn Post](https://www.linkedin.com/posts/harsh-raj-861213338_ai-machinelearning-python-activity-7437763534643687424-LcTB?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFS_wgkBfG5G1Wezqa7T_G8_U0CF1n1Hoa4) |
| `03` | **AI Auto Reply Engine** | `Shipped` | Automated intent-recognition platform that drafts context-aware responses to customer support tickets in under 200ms. | `TypeScript`, `LangChain`, `Vector DB`, `Redis` | [LinkedIn Profile](https://www.linkedin.com/in/harsh-raj-861213338) |
| `04` | **InsightForge — AI Business Analytics Dashboard** | `Live` | Centralized AI-driven dashboard aggregating complex business metrics and generating predictive performance models. | `React`, `Python`, `DataSci`, `AWS` | [Live App](https://harshraj9428-stack-insightforge-app-vmrrsq.streamlit.app/) · [GitHub](https://github.com/harshraj9428-stack/insightforge) · [LinkedIn Post](https://www.linkedin.com/posts/harsh-raj-861213338_dataanalytics-python-ai-activity-7425553229435977728-ai7t?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFS_wgkBfG5G1Wezqa7T_G8_U0CF1n1Hoa4) |
| `05` | **EMI Calculator — InsightForge Finance Tool** | `Live` | Precision financial modeling utility for projecting real-time loan amortizations natively within the InsightForge ecosystem. | `Next.js`, `TypeScript`, `Tailwind`, `Math` | [Live App](https://emi-calculator-harsh.vercel.app/) · [LinkedIn Post](https://www.linkedin.com/posts/harsh-raj-861213338_webdevelopment-frontenddevelopment-reactjs-activity-7427953977373294594-5utM?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFS_wgkBfG5G1Wezqa7T_G8_U0CF1n1Hoa4) |
| `06` | **ArrowDrift — Arrow Escape Puzzle Game** | `Live` | Offline Android arrow-escape puzzle game featuring 3,000+ deterministic levels, handcrafted shaped silhouettes, and synthesized PCM audio. | `Kotlin`, `Jetpack Compose`, `Android`, `PCM Audio` | [Live App](https://puzzlehub-games.vercel.app/) |
| `07` | **Speak Flow — System-Wide Voice Dictation** | `Live` | System-wide Android voice-to-text floating capsule that types clean, filler-free dictation directly into any app without replacing your keyboard. | `Kotlin`, `Jetpack Compose`, `Whisper`, `Accessibility` | [Live App](https://speakflowwebsite.vercel.app/) |

### 4. Footer

Located in `app/page.tsx`:
- Minimal `#0b0b0b` footer separated by `border-white/5`, displaying dynamic year copyright (`© <Year> Harsh Raj • Developed by Harsh Raj. All rights reserved.`).

---

## Design System & Styling

Configured in `app/layout.tsx` and `app/globals.css`:

- **Color Palette:**
  - Primary Canvas Background: `#121212` (`--background`)
  - Secondary Section & Footer Background: `#0b0b0b`
  - Primary Text: `#ffffff` / `#ededed` (`--foreground`)
  - Muted / Inactive Text: `rgba(255, 255, 255, 0.7)` / `#272727`
  - Primary Accent: Cyan (`#00BFFF` / Tailwind `cyan-400`)
  - Live Status Accent: Emerald (`#5dffaa`)
- **Typography CSS Variables:**
  - `--font-geist-sans` (`Geist`)
  - `--font-geist-mono` (`Geist_Mono`)
  - `--font-syne` (`Syne`) — section and project headings
  - `--font-dm-sans` (`DM_Sans`) — body copy and project descriptions
- **Global CSS Features (`app/globals.css`):**
  - `scroll-behavior: smooth` and `overscroll-behavior-y: none`
  - Custom `8px` dark scrollbar (`#121212` track, `#333` thumb, `#555` hover)
  - Typing cursor utilities (`.animate-typing`, `@keyframes typing`, `@keyframes blink-caret`)

---

## Getting Started

### Prerequisites

- **Node.js** (compatible with Next.js 16 and `@types/node` v20+)
- **npm** (or yarn / pnpm / bun)

### Available Scripts & Launchers

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

| Command / Script | Purpose |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Creates an optimized production build. |
| `npm run start` | Serves the production build locally. |
| `npm run lint` | Runs ESLint (`eslint-config-next` Core Web Vitals & TypeScript rules). |
| `run.bat` | Windows batch launcher: installs `node_modules` if absent, opens `http://localhost:3000`, and starts `npm run dev`. |
| `start-server.bat` | Quick Windows batch launcher: opens `http://localhost:3000` and starts `npm run dev`. |

---

## Configuration Files

- **`next.config.ts`:** Standard Next.js `NextConfig` export ready for custom framework options.
- **`tsconfig.json`:** Strict TypeScript configuration with `moduleResolution: "bundler"`, `jsx: "react-jsx"`, and `@/*` mapped to `./*`.
- **`postcss.config.mjs`:** Enables `@tailwindcss/postcss` for Tailwind CSS v4.
- **`eslint.config.mjs`:** Flat ESLint config combining `next/core-web-vitals` and `next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- **`AGENTS.md` & `CLAUDE.md`:** Next.js 16 agent rules pointing to `node_modules/next/dist/docs/`.
