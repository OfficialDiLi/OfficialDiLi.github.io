# Implementation Plan — OfficialDiLi Portfolio Enhancements

Adapted from `FEATURES.md` and `case-study/Liquid-Glass-Portfolio` for **OfficialDiLi.github.io** (Astro 7 static islands + React 19 + Tailwind CSS v4 + `@ui-sdk` + custom `liquid-glass` WebGL2 engine + GitHub Pages).

> **Target Feature Scope**: §3, §4, §6, §7, §13, §14, §16, §17, §18 — with **§8 (Portfolio AI Agent)** scheduled **last**.

---

## Architectural Context & Constraints

| Aspect | Reference (`case-study/Liquid-Glass-Portfolio`) | Our Portfolio (`OfficialDiLi.github.io`) |
| --- | --- | --- |
| **Framework** | React 19 SPA (`react-router-dom`) + Vite | Astro 7 (`output: 'static'`) + React 19 islands |
| **Glass Engine** | SVG `<feDisplacementMap>` + Three.js WebGPU/TSL | Custom WebGL2 `liquid-glass` engine (`src/components/liquid-glass/`) |
| **State Sharing** | Single React root (`Context` providers in `App.tsx`) | Cross-island state via lightweight pub/sub stores (`nanostores` or custom `EventTarget`/module stores) |
| **Hosting** | Express (`server.ts`) / Vercel Serverless (`api/*.ts`) | **GitHub Pages** now → **Cloudflare Workers** (`@astrojs/cloudflare`) later |
| **Theme** | Obsidian (`#050507`) + Teal | Emerald (`#022c22`), Off-white (`#f9f7f1`), Golden (`#c8b273`) |

### Cloudflare Workers Compatibility Guidelines (Future Migration)
To ensure a frictionless migration from GitHub Pages (`output: 'static'`) to **Cloudflare Workers** (`@astrojs/cloudflare`):
- **Web-Standard APIs Only**: All runtime/endpoint logic must use `fetch`, `Request`, `Response`, `crypto`, and `Intl`—never Node-only APIs (`node:fs`, `node:net`, or `nodemailer` SMTP).
- **SSR-Safe Client Modules**: Guard every browser global (`window`, `document`, `navigator`, `localStorage`, `AudioContext`, `matchMedia`) inside `typeof window !== 'undefined'` or `useEffect` / `astro:page-load` so islands hydrate cleanly under both static and Worker SSR modes.
- **Native Worker API Routes Later**: When migrating to `@astrojs/cloudflare`, `src/pages/api/agent.ts` (§8) and `src/pages/api/contact.ts` (HTTP email API like Resend/Mailgun via `fetch`) can live directly inside this Astro repo using Worker `env` bindings (`AI`, `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`).
- **Asset Hygiene**: Keep `dist/` lean (exclude `case-study/` and stray `.tar` files) to stay well within Cloudflare Workers asset limits.

### Housekeeping Prerequisites
1. Remove stray archive `src/pages/workspace-6d613492-5ff4-4969-bc36-489b2059a81e.tar`.
2. Consolidate duplicate GitHub Actions workflows (`.github/workflows/deploy.yml` vs `main.yml`) and standardize on one lockfile (`bun.lock` or `pnpm-lock.yaml`).
3. Ensure `case-study/` is excluded from lint/typecheck/deploy if kept locally as reference.

---

## Phase 1 — Foundation: Accessibility, Performance & Motion Core

### 1.1 Accessibility & Reduced Motion (§18)
- **Goal**: Guarantee keyboard, screen-reader, and motion-sensitive usability across all new interactive islands.
- **Files**:
  - `src/styles/global.css` (already has base `prefers-reduced-motion` rules; add `data-cursor` / focus ring utilities)
  - `src/lib/capabilities.ts` — shared client-side capability detector:
    - `prefersReducedMotion()` (live `matchMedia('(prefers-reduced-motion: reduce)')` listener)
    - `isCoarsePointer()` (`matchMedia('(hover: none), (pointer: coarse)')`)
- **Checklist**:
  - [ ] Every interactive island (`CommandPalette`, `MobileMenu`, `NavbarTabs`, `SoundToggle`) supports full keyboard navigation (`Esc`, `↑`/`↓`, `Enter`, focus restore).
  - [ ] Custom cursor, tilt, smooth scroll, and heavy animations auto-disable when `prefersReducedMotion()` or `isCoarsePointer()` is true.
  - [ ] Preserve `h1` → `h2` → `h3` hierarchy and WCAG AA contrast on both `#f9f7f1` and `#022c22` surfaces.

### 1.2 Adaptive Performance & FPS Tiering (§3)
- **Goal**: Monitor frame rate and hardware capability so glass/motion effects degrade gracefully on low-power devices.
- **Files**:
  - `src/lib/performanceStore.ts` — framework-agnostic store (`high` | `medium` | `low`, `auto` | `manual`):
    - Hardware heuristics: `saveData`, `prefers-reduced-motion`, software rasterizer check (`SwiftShader` / `LLVMpipe`), `deviceMemory <= 4`, `hardwareConcurrency <= 4`.
    - Override priority: `?perf=high|medium|low` → `sessionStorage('dili_perf_tier')` → hardware heuristics.
    - 1500ms `requestAnimationFrame` FPS guard: auto-demote `high → medium` (<38 FPS for 2 windows) and `medium → low` (<24 FPS).
  - `src/components/portfolio/PerformanceHud.tsx` — optional `?perf=debug` pill showing live `FPS · TIER · WEBGL2`.
- **Integration**:
  - Gate `LiquidCursor` (off on `low`), scroll parallax (off on `low`), and optionally `setGlassTempo('quick')` or reduced blur on `medium`/`low`.

### 1.3 Smooth Scroll & Scroll-Triggered Choreography (§4)
- **Goal**: Editorial scroll feel, scroll-linked GSAP choreography, and top progress feedback—synced cleanly with Astro View Transitions.
- **Dependencies**: `lenis`, `gsap` (`ScrollTrigger`, `SplitText`, `ScrambleTextPlugin` — no `framer-motion` needed).
- **Files**:
  - `src/lib/gsapSetup.ts` — registers `ScrollTrigger`, `SplitText`, `ScrambleTextPlugin` once (SSR-safe `typeof window !== 'undefined'`), with `prefers-reduced-motion` bypass (`gsap.set(..., { clearProps: 'all' })`).
  - `src/lib/smoothScroll.ts` — Lenis singleton synced to `gsap.ticker` (`lagSmoothing(0)`) and `ScrollTrigger.update()`; disabled on `prefers-reduced-motion` or `low` perf tier; exposes `scrollToTarget(selectorOrId)` and `scheduleScrollTriggerRefresh()` on `astro:page-load`.
  - `src/components/portfolio/ScrollProgress.tsx` — top `2px` golden/emerald progress bar (`#c8b273` → `#10b981`) driven by Lenis/scroll progress (`requestAnimationFrame`).
  - `src/components/portfolio/EditorialHeading.tsx` & `TelemetryScramble.tsx` — reusable SplitText line reveals and ScrambleText telemetry labels for section headers.

### 1.4 Route & View Transitions (§6)
- **Goal**: Smooth, app-like transitions across `/`, `/projects/[slug]`, `/techstack`, and `/dili-deck`.
- **Approach (Astro-native)**:
  - Enable Astro `<ClientRouter />` (`astro:transitions`) in `src/layouts/Layout.astro` with `transition:persist` on the sticky header (`NavbarTabs`, `NavbarAction`, `MobileMenu`) and `SoundToggle`.
  - Re-initialize `smoothScroll` and `NavbarTabs` active route sync on `astro:page-load`.
  - Optional: add a lightweight CSS/canvas emerald-gold ripple overlay (`RouteTransitionOverlay.tsx`) triggered on programmatic navigation (`CommandPalette` / `ProjectCard`), falling back to native View Transitions when reduced motion is active.

---

## Phase 2 — Navigation, Discovery & SEO

### 2.1 Fast-Track Command Palette (§7)
- **Goal**: `⌘K` (macOS) / `Ctrl+K` (Win/Linux) / `/` quick launcher for visitors and recruiters.
- **Files**:
  - `src/lib/commandRegistry.ts` — indexed actions & fuzzy keyword matcher:
    - **Sections**: Vision (`/#vision`), About (`/#about`), Focus (`/#projects`), Projects (`/#featured-projects`), Contact (`/#contact`).
    - **Pages**: Tech Stack (`/techstack`), DiLi Spatial Deck (`/dili-deck`), and all project case studies from `src/data/projects.ts` (`/projects/[slug]`).
    - **Quick Actions**: Copy Email (`minkailibrahimyahya@gmail.com` + `toast.success`), Open GitHub, Open LinkedIn, Toggle UI Sound, Switch Performance Tier (`high`/`medium`/`low`).
    - **AI Starter Chips** *(disabled/hidden until Phase 4 §8 is implemented)*.
  - `src/components/portfolio/CommandPalette.tsx` — built on `GlassDialog` (`src/components/liquid-glass/glass-dialog.tsx`), WAI-ARIA `role="listbox"` / `role="option"`, keyboard `↑`/`↓`/`Enter`/`Esc`, grouped results.
  - `src/components/portfolio/CommandTrigger.tsx` — compact `⌘K` / `Ctrl+K` glass pill button placed in `Layout.astro` header (Zone 3).

### 2.2 SEO, Structured Data & Meta (§17)
- **Goal**: Rich search & AI-answer-engine discoverability for Yahaya Minkail Ibrahim / DiLi.
- **Files**:
  - `src/layouts/Layout.astro` — accept optional `jsonLd` prop and `canonical` URL; add `<link rel="canonical">`, `og:url`, `og:image`, and `<script type="application/ld+json">`.
  - `src/data/seo.ts` — structured data builders:
    - Home (`/`): `ProfilePage` + `Person` (`Yahaya Minkail Ibrahim`, `OfficialDiLi`, `sameAs` GitHub/X/LinkedIn) + `SpeakableSpecification`.
    - Projects (`/projects/[slug]`): `CreativeWork` / `SoftwareSourceCode` + `BreadcrumbList`.
    - Tech Stack (`/techstack`): `CollectionPage`.
  - Static assets in `public/`:
    - `public/robots.txt`
    - `public/llms.txt` (concise machine-readable bio, DiLi mission, projects, and contact info)
    - `public/og-image.png` (512×512 or 1200×630 branded card)
  - Sitemap: add `@astrojs/sitemap` in `astro.config.mjs` (auto-generates `sitemap-index.xml` on `astro build` since `site: 'https://OfficialDiLi.github.io'` is already configured).

---

## Phase 3 — Sensory Polish & Spatial Experience

### 3.1 Studio Sound System — Web Audio API (§13)
- **Goal**: Subtle, opt-in tactile glass micro-SFX using pure Web Audio synthesis (zero external audio asset dependencies).
- **Files**:
  - `src/lib/soundEngine.ts`:
    - Lazy `AudioContext` unlocked on first `pointerdown`/`keydown`, routed through a `DynamicsCompressorNode`.
    - Per-SFX cooldown debouncing (`lastPlayed` map).
    - Synthesized effects: `playGlassHover()`, `playGlassClick()`, `playDetentTick()` (for `CommandPalette` / `GlassTabs`), `playSuccessChime()` (two-note arpeggio for form submit / email copy).
    - `localStorage('dili:audio:sfx')` persistence; pauses cleanly when tab is hidden (`visibilitychange`).
  - `src/components/portfolio/SoundToggle.tsx` — compact `GlassButton` + `GlassPopover` toggle in footer/header.

### 3.2 Context-Aware Liquid Cursor (§14)
- **Goal**: Desktop-only emerald/gold glass cursor that adapts to hovered elements.
- **Files**:
  - `src/components/portfolio/LiquidCursor.tsx`:
    - Modes via DOM walk: `default`, `pointer` (`a`, `button`, `[role=radio]`), `view` (`[data-cursor="view"]` on `ProjectCard`), `copy` (`[data-cursor="copy"]`), `text` (`input`, `textarea`).
    - Strictly gated: disabled on `prefers-reduced-motion`, `isCoarsePointer()`, and `performanceTier === 'low'`.
    - Mounted once in `Layout.astro` with `transition:persist`.

### 3.3 DiLi Spatial Command Deck (§16)
- **Goal**: A dedicated interactive workspace/overview route (`/dili-deck`, adapted from `SujalOSPage`).
- **Files**:
  - `src/pages/dili-deck.astro` + `src/components/portfolio/DiLiDeck.tsx`:
    - Bento/spatial grid of `GlassCard` tiles:
      - **DiLi Identity & Live Local Time** (`Africa/Lagos` WAT clock).
      - **Featured Projects Quick-Launch** (links to `/projects/[slug]` with `data-cursor="view"`).
      - **Research Pillars & Tech Stack Shortcut** (`/techstack`).
      - **Quick Actions** (Copy Email, Open Command Palette, Toggle Sound, Return to Portfolio `/`).
      - **AI Console Slot** (reserved for Phase 4).

---

## Phase 4 — Last to Do: DiLi AI Portfolio Assistant (§8)

> **Why Last**: Everything in Phases 1–3 runs 100% statically on GitHub Pages. §8 requires a backend proxy to keep `GEMINI_API_KEY` secret and enforce rate limiting.

### 4.1 Multi-Provider Cloudflare Worker / Edge AI Endpoint
- **Runtime**:
  - **On GitHub Pages**: Deploy a standalone Cloudflare Worker (`wrangler`) and point `PUBLIC_DILI_AGENT_URL` to it.
  - **After Cloudflare Workers Migration**: Move the handler directly into `src/pages/api/agent.ts` using `@astrojs/cloudflare` (`export const prerender = false`), reading bindings from `locals.runtime.env`.
- **Multi-Provider Free-Tier Router & Fallback Chain**:
  - Unified Web-standard `fetch` provider interface (zero Node SDKs) supporting tool/function calling and `AbortSignal.timeout(8000)`:
    1. **Groq** (`GROQ_API_KEY`, OpenAI-compatible endpoint, fast free tier)
    2. **Google Gemini** (`GEMINI_API_KEY`, REST `generateContent`)
    3. **OpenRouter** (`OPENROUTER_API_KEY`, OpenAI-compatible `:free` models)
    4. **Cloudflare Workers AI** (`env.AI` binding — native, zero external key)
  - Configurable order via `AI_PROVIDER_ORDER`; automatically fails over to the next configured provider on HTTP `429` (free-tier rate/quota limit), `5xx`, or timeout.
  - Per-IP rate limiting (`CF-Connecting-IP`, 15 req / 60s).
- **Tool Declarations**:
  - `get_live_github_activity` (fetches `@OfficialDiLi` repos/events, cached 10 min)
  - `navigate_to_section` (`vision`, `about`, `projects`, `featured-projects`, `contact`)
  - `open_project` (opens `/projects/[slug]`)
  - `copy_email` / `prefill_contact_form`
  - `control_studio_ui` (sound toggle, performance tier)
- **Knowledge Grounding**:
  - `src/data/diliKnowledge.ts` — shared prompt context derived from `src/data/projects.ts`, Yahaya's bio, DiLi mission, African NLP, and AgriTech focus.

### 4.2 Frontend Console & Command Palette Integration
- **Files**:
  - `src/lib/executeAgentActions.ts` — maps returned tool calls to client actions (`scrollToTarget`, `navigate`, clipboard copy, `ContactSection` prefill event, `soundEngine`, `performanceStore`) + `toast` feedback.
  - `src/components/portfolio/DiLiAgentConsole.tsx` — chat UI embedded in `/dili-deck` and launchable from `CommandPalette` starter chips.
  - Graceful fallback when `PUBLIC_DILI_AGENT_URL` is unset or offline (falls back to local keyword search / direct links).

---

## Recommended Execution Order

1. **Housekeeping** — remove stray `.tar`, unify CI workflow.
2. **Phase 1** — `capabilities.ts` (§18) → `performanceStore.ts` (§3) → `ScrollProgress` + `smoothScroll` (§4) → Astro `<ClientRouter />` (§6).
3. **Phase 2** — `CommandPalette` (§7) → SEO JSON-LD, `@astrojs/sitemap`, `robots.txt`, `llms.txt` (§17).
4. **Phase 3** — `soundEngine` + `SoundToggle` (§13) → `LiquidCursor` (§14) → `/dili-deck` (§16).
5. **Phase 4 (Last)** — Edge AI worker + `DiLiAgentConsole` + `CommandPalette` AI chips (§8).
