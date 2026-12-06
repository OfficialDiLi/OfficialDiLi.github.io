# Features.md — Sujal Sule Liquid Glass Portfolio

A comprehensive catalogue of every implemented feature in the **Liquid-Glass-Portfolio** (sujalsule.in) — an obsidian-styled developer portfolio combining Three.js WebGPU/TSL shaders, optical `<feDisplacementMap>` Liquid Glass refraction, GSAP/Lenis choreography, and adaptive real-time FPS tiering.

---

## Table of Contents

1. [Liquid Glass Visual System](#1-liquid-glass-visual-system)
2. [Three.js WebGPU / TSL Shader Canvas System](#2-threejs-webgpu--tsl-shader-canvas-system)
3. [Adaptive Performance & FPS Tiering](#3-adaptive-performance--fps-tiering)
4. [Smooth Scroll & Scroll-Triggered Animation](#4-smooth-scroll--scroll-triggered-animation)
5. [Optical Preloader](#5-optical-preloader)
6. [Client-Side Routing & Ripple Transitions](#6-client-side-routing--ripple-transitions)
7. [Recruiter Fast-Track Command Palette](#7-recruiter-fast-track-command-palette)
8. [Sujal AI — Portfolio AI Agent](#8-sujal-ai--portfolio-ai-agent)
9. [Hardened Contact Relay](#9-hardened-contact-relay)
10. [Project Case Studies](#10-project-case-studies)
11. [Blog / Engineering Notes](#11-blog--engineering-notes)
12. [Liquid Glass Generator Tool](#12-liquid-glass-generator-tool)
13. [Studio Sound System (Web Audio API)](#13-studio-sound-system-web-audio-api)
14. [Context-Aware Liquid Cursor](#14-context-aware-liquid-cursor)
15. [Homepage Sections](#15-homepage-sections)
16. [SujalOS Spatial Command Deck](#16-sujalOS-spatial-command-deck)
17. [SEO, Structured Data & Meta](#17-seo-structured-data--meta)
18. [Accessibility & Reduced Motion](#18-accessibility--reduced-motion)
19. [Build, Deploy & DevOps](#19-build-deploy--devops)

---

## 1. Liquid Glass Visual System

### Core `LiquidGlass` Component (`src/components/LiquidGlass.tsx`)
- **Variants**: `default`, `strong`, `sheet` — controls backdrop-filter intensity and border weight.
- **Shapes**: `auto`, `pill`, `circle`, `rounded` — dynamic border-radius mapping.
- **Refraction modes**: `edge` (always-on SVG displacement), `hover` (refraction activates on pointer enter), `none` (CSS frosted fallback only).
- **Optical `<feDisplacementMap>` refraction**: Chrome/Edge/Chromium-only SVG backdrop filter that bends background pixels around the glass bezel using a canvas-synthesized SDF normal map. Falls back to `blur() saturate()` CSS frosting on Safari/Firefox via `@supports` detection.
- **Chromatic dispersion**: Separate R/G/B displacement scales (`[0.045, 0.038, 0.031]`) simulate faint color fringing at the glass rim.
- **Interactive states**: Hover scale (1.02× / 1.04× for drops), active press (0.98×), glint activation (`data-glint-active`), Fresnel overlay (`liquid-glass-fresnel`), diagonal sheen sweep (`liquid-glass-sheen`).
- **Magnetic pull**: Pointer-tracked magnetic attraction on interactive glass buttons (max 5px, requestAnimationFrame-driven).
- **Browser/device capability detection**: Caches Chromium + backdrop-filter + fine-pointer support; gracefully degrades on mobile, reduced motion, and coarse pointers.
- **`LiquidTiltSurface`**: Wrapper applying `useLiquidTilt` for 3D pointer-reactive tilting with micro-parallax children and CSS custom properties (`--rim-angle`, `--glint-x`, `--glint-y`, `--tilt-active`).
- **`useLiquidTilt` hook**: Pointer-normalized tilt (-1 to 1), GSAP `quickTo` damping (0.45s enter / 0.7s leave), configurable `maxTilt`, `perspective`, `disableTransform`, and `microParallaxSelector`.

### `LiquidGlassFilter` (`src/components/LiquidGlassFilter.tsx`)
- Hidden 0×0 SVG injecting two filter definitions: `apple-liquid-refract` and `apple-liquid-refract-thin`.
- SDF bevel map generated once on an HTML5 Canvas (256×256), encoded as RG where R = X displacement and G = Y displacement, centered on neutral gray (128).
- Multi-pass `feDisplacementMap` pipeline: SourceGraphic split into R/G/B channels, each displaced independently, then re-blended via `feBlend mode="screen"`.

### `liquidGlassCodegen` (`src/lib/liquidGlassCodegen.ts`)
- **`GlassConfig`**: refractionScale, bezelWidth, blur, saturation, tintOpacity, specularRim, borderRadius, shape, scene, mode.
- **Presets**: Obsidian Studio, Apple Vision, Frosted Pill, Crystal Lens.
- **`createCustomSdfBevelMapUrl()`**: Canvas 2D signed-distance-field bevel map generator supporting card/pill/circle shapes with configurable radius and rim width.
- **Code export generators**: `buildCssSvgCode()` (Vanilla CSS + SVG), `buildTailwindV4Code()`, `buildReactTsxCode()` — each emits copy-paste-ready production code from a `GlassConfig`.
- **`resolveEffectiveRadius()`**: Shape-aware radius fraction resolver.


## 2. Three.js WebGPU / TSL Shader Canvas System

### `createWebGPURenderer` (`src/lib/createWebGPURenderer.ts`)
- `THREE.WebGPURenderer` with `antialias`, `alpha`, `powerPreference: 'high-performance'`.
- Automatic **WebGL 2 fallback** when WebGPU is unavailable; dispatches `sujal:renderer-backend` custom event.
- Backend detection cached and exposed via `getDetectedRendererBackend()`.

### `HeroObsidianCanvas` (`src/components/HeroObsidianCanvas.tsx`)
- WebGPU orthographic-ish plane (`PlaneGeometry 18×11`, 140×100 segments) with vertex displacement.
- **Obsidian silk surface**: Layered noise (`mx_noise_float`), sine/cosine ridges, time-evolving heightfield.
- **Pointer-reactive lighting**: Mouse-normalized key light + rim light driving specular crease, broad specular, and teal rim highlights.
- **Fresnel-based edge shading** with radial vignette mask.
- Performance-tier aware DPR (`[1, 1.5]` for high, `1` for medium, off for low).
- `frameloop="never"` when out of view; GPU resources disposed on unmount.
- `CanvasErrorBoundary` wrapper gracefully hides the canvas on WebGL/WebGPU failure.

### `ContactLiquidOrb` + `LiquidRibbonMesh` (`src/components/ContactLiquidOrb.tsx`)
- WebGPU `TorusKnotGeometry` (2.2 radius, 0.55 tube) liquid ribbon.
- **Vertex displacement**: Dual octave `mx_noise_float` + mouse-distance ripple (sinusoidal wave damped by distance).
- **Perturbed normals** via tangent/bitangent finite differences for correct lighting response.
- **Pointer interaction**: Damped pointer following, impulse on click/focus, spin coupled to scroll velocity (Lenis).
- **Scroll-coupled animation**: Rotation and position damp to pointer and Lenis scroll velocity each frame.
- Tier-aware segment counts (256/64 high, 148/38 medium) and DPR.

### `ProjectsWebGLOverlay` (`src/components/ProjectsWebGLOverlay.tsx`)
- Orthographic WebGPU scene with per-project media planes.
- **Per-plane textures** loaded via `TextureLoader`, aspect-corrected inside a rounded-box SDF mask.
- **Ripple distortion**: `sin(uv distance − time) × exp(−distance)` rippleZ, velocity-coupled `bendX` sine bend.
- **Hover state**: Pointer UV coupling per slot; hover radius and ripple intensity scale on interaction.
- **Tilt vectors**: External `tiltVectorsRef` coupling (from `LiquidTiltSurface` in SujalOS) drives mouse UV and tilt activation.
- **Visibility culling**: `hiddenProjectId` hides the currently case-study-opened project plane.
- Performance-tier aware DPR and frameloop suspension when out of view.

### `LiquidRippleTransition` (`src/components/LiquidRippleTransition.tsx`)
- Full-screen orthographic WebGPU quad covering the viewport.
- **Two-phase ripple**: Cover phase (obsidian → caustic color expansion) then reveal phase (caustic → obsidian contraction).
- Noise-modulated wavefront edge (`mx_noise_float` on `uv × time`).
- Silver / emerald teal / slate indigo caustic ring colors.
- GSAP-driven `progress` (0 → 0.5 → 1.0) with `power3.inOut` / `power4.out` easing.
- Origin-aware: ripple starts at click coordinates (normalized UV).
- Automatic fallback to View Transitions API or instant navigation when WebGL is unsupported, tier is low, or reduced motion is active.


## 3. Adaptive Performance & FPS Tiering

### `PerformanceContext` (`src/context/PerformanceContext.tsx`)
- **Three tiers**: `high`, `medium`, `low` (auto mode plus manual override).
- **Real-time FPS guard**: RAF tick measuring frames per 1500ms window; auto-demotes `high → medium` at <38 FPS (2 consecutive windows) and `medium → low` at <24 FPS.
- **Hardware heuristics** on first evaluation:
  - `prefers-reduced-motion: reduce` or `navigator.connection.saveData` → `low`
  - Software rasterizer detection (SwiftShader / LLVMpipe via `WEBGL_debug_renderer_info`) → `low`
  - Coarse pointer + (cores ≤ 4 or deviceMemory ≤ 4) → `medium`
  - Otherwise → `high`
- **Override sources** (checked in order): URL `?perf=high|medium|low`, `sessionStorage` (`sujal_perf_tier`), then hardware heuristics.
- `setManualTier()` switches mode out of auto and clamps DPR/canvas behavior across all WebGPU canvases and the liquid cursor.
- **Debug HUD pill** (bottom-left, `?perf=debug`): live `FPS · TIER · WEBGPU/WEBGL2` readout; hidden unless debug mode or low tier + auto.
- Tier is propagated to: `LiquidCursor` (disabled on low), `HeroObsidianCanvas` (off on low), `ContactLiquidOrb` (lower segments/DPR on medium), `ProjectsWebGLOverlay` (lower DPR on medium), `useLiquidTilt` (disabled on low).

## 4. Smooth Scroll & Scroll-Triggered Animation

### `SmoothScrollContext` (`src/context/SmoothScrollContext.tsx`)
- **Lenis** smooth scroll (lerp 0.08, duration 1.2, smoothWheel, wheelMultiplier 0.9).
- GSAP ticker synced to Lenis RAF (`gsap.ticker.lagSmoothing(0)`).
- `ScrollTrigger.update()` on every Lenis scroll event.
- `scrollToSection()` with special targets: `portfolio` (top), `expertise` (bottom clamp on desktop), `archives` (horizontal trigger start), offset `-40px`, duration `1.4s`.
- Anchor-click interception for all `href="#..."` links.
- `scheduleScrollTriggerRefresh()` debounced RAF refresh after fonts load, route changes, and unlock events.

### Scroll-Triggered Effects (via `gsapSetup.ts`)
- **`EditorialHeading`**: GSAP `SplitText` line-by-line reveal (`yPercent: 112 → 0`, `rotateZ: 0.8`, `stagger: 0.085`, `power4.out`), scroll-triggered scrub or mount trigger, `editorial-line-mask` class added to split masks.
- **`TelemetryScramble`**: GSAP `ScrambleTextPlugin` typewriter-style reveal with custom charset (`0123456789/—_ABCDEFGHIJKLMNOPQRSTUVWXYZ`), min-width lock to prevent layout shift.
- **About section**: Clip-path reveal (`inset(10% → 0%)`), media parallax scrub (`scale: 1.14 → 1.0`, `yPercent: -6 → 6`), stagger item fade-ins, metric hairlines.
- **Experience section**: Sticky vertical liquid spine `scaleY: 0 → 1` scrub, card entrance stagger.
- **Tech Stack section**: Alternating row `xPercent` parallax scrub, heading `y: 24 → -24` scrub.
- **Expertise section**: Portal scale/zoom scroll scrub (`scale: 0.84 → 1`, `yPercent: 10 → 0`) with portal-lock sound effect at 72% progress.
- **Footer section**: Wordmark `y: 36 → 0` scrub with opacity fade.
- All scroll triggers respect `prefers-reduced-motion` (GSAP `clearProps: 'all'`).

### `ScrollProgress` (`src/components/ScrollProgress.tsx`)
- Framer Motion `useScroll` + `useSpring` top progress bar (`h-[2px]`), spring-stiffened (300/40) white gradient fill.

## 5. Optical Preloader

### `LiquidPreloader` (`src/components/LiquidPreloader.tsx`) + `PreloaderContext` (`src/context/PreloaderContext.tsx`)
- **156px convex `<feDisplacementMap>` lens**: Canvas-generated radial SDF lens map refracting the background; orbiting perimeter caustics.
- **`SS` monogram** at lens center with radial gradient and inset/outer shadows.
- **Caustic ring**: Animated SVG stroke-dashoffset progress ring (gradient white → emerald teal).
- **Telemetry bar**: Bottom milestone label ("SUJAL SULE · LOADING TYPOGRAPHY" → "INITIALIZING SHADERS" → "READY") + percentage counter + progress bar.
- **Gating**: Preloader completes only when `document.fonts.ready` resolves AND the Hero canvas fires `markHeroReady()`; 1400ms safety timer guarantees exit.
- **Scroll lock**: `document.body.style.overflow = 'hidden'`, wheel/touchmove `preventDefault`, Lenis locked during curtain.
- **Session storage**: `sujal_intro_seen` prevents replay on subsequent visits to `/`; URL `?intro=1` forces replay.
- Reduced motion skips the intro entirely.


## 6. Client-Side Routing & Ripple Transitions

### Routing (`src/main.tsx`, `src/App.tsx`)
- **React Router DOM** routes:
  - `/` — Homepage (all sections)
  - `/projects/:slug` — Dedicated project case-study page
  - `/sujalOS-spatial-command-deck` — SujalOS immersive deck
  - `/blog` — Blog index
  - `/blog/:slug` — Individual blog post
  - `/tools` → redirects to `/tools/liquid-glass-generator`
  - `/tools/liquid-glass-generator` — Interactive Liquid Glass tool

### `RouteTransitionContext` + `LiquidRippleTransition`
- `navigateWithRipple(href, origin?)`: origin-aware full-screen liquid ripple transition; closes command palette and clears case study before transitioning.
- **Fallback chain**: WebGPU ripple → View Transitions API (`document.startViewTransition`) → instant navigation.
- Lenis stopped during transition, restarted on complete; `dataset.route-transitioning` toggled to pause FPS monitoring.
- Scroll-to-top on route commit; `ScrollTrigger.refresh()` on home return.

### Static Pre-Rendering (`scripts/prerender.mjs`)
- Post-build script runs after `vite build`.
- Bundles `seoRoutes.ts` and `blogPosts.ts` via esbuild, imports them as data URLs.
- For each SEO route: replaces `<title>`, canonical, meta description/keywords, OG/Twitter tags, injects `id="route-jsonld"` JSON-LD, strips client-side app markup, writes `dist/<route>/index.html`.
- Generates `sitemap.xml` (with `image:image` on home) and `rss.xml` (from blog posts) into both `public/` and `dist/`.

## 7. Recruiter Fast-Track Command Palette

### `CommandPaletteContext` + `CommandPalette` (`src/context/CommandPaletteContext.tsx`, `src/components/CommandPalette.tsx`)
- **Keyboard triggers**: `⌘K` (macOS) / `Ctrl+K` (Windows/Linux) and `/` (when not in an editable field); `Esc` to close; `↑`/`↓` navigate; `Enter` executes.
- **WAI-ARIA**: `role="listbox"`, `role="option"`, `aria-selected`, focus restore on close, scroll lock during open.
- **Command categories**: Recruiter Fast-Track, Navigate Sections, Projects & Case Studies, Writing, Tools, Studio Controls.
- **Fuzzy keyword scoring**: matches against label, subtitle, and keywords array (e.g. `pdf`, `mail`, `fastapi`, `webrtc`, `graphics`).
- **Badge states**: success (emerald), status active (teal), default.
- **Action chips** after AI execution (see §8).
- **AI starter chips**: "30s recruiter summary", "Show real-time AI projects", "Live GitHub activity", "Match a role / JD" (JD match mode).
- **CommandTrigger** button (`src/components/CommandTrigger.tsx`): Mac/PC shortcut label detection, SujalAIGlyph with pulse animation, disabled during preloader.


## 8. Sujal AI — Portfolio AI Agent

### Backend: `api/_lib/portfolioAgent.ts` + `api/agent.ts`
- **Google Gemini** (`@google/genai`) function-calling agent with system instruction grounded in Sujal's portfolio.
- **Function declarations** the model can invoke:
  - `get_live_github_activity` — fetches @Sujal-Sule repos + public events (cached 10 min, 3.5s timeout, optional `GITHUB_TOKEN`).
  - `navigate_to_section` — scrolls to any portfolio section (hero, expertise, about, experience, tech-stack, projects, hackathons, contact).
  - `open_project_case_study` — opens any of the 6 project overlays.
  - `download_resume` — triggers `Sujal_Sule_Resume.pdf` download.
  - `copy_email` — copies `sujalsule31@gmail.com` to clipboard.
  - `prefill_contact_form` — navigates to contact and pre-fills name/email/message.
  - `switch_portfolio_mode` — toggles between editorial portfolio and SujalOS deck.
  - `control_studio_ui` — toggles sound or sets graphics tier (high/medium/low).
- **Rate limiting**: 15 requests per 60s window per IP, with bucket cleanup >1000 entries.
- **JD match mode**: role-fit evaluation prompt variant that compares JD text against verified skills/projects.
- **Conversation history**: up to 3 reasoning steps with function-response feedback loop; fallback reply if no text generated.
- **Error handling**: 429 quota message, 500 generic failure, graceful degradation.

### `sujalKnowledge.ts`
- Curated knowledge base of all 6 projects (slug, title, tagline, stack, summary, awards, live/github URLs) and Sujal's identity context (system prompt).

### Frontend: `SujalOSAgentConsole` (`src/components/SujalOSAgentConsole.tsx`)
- **Chat interface**: user/assistant turns, auto-scroll to bottom, loading spinner ("Synthesizing telemetry…"), error state.
- **Quick prompts**: default ("Summarize Sujal's engineering stack & impact in 30s", "Check live GitHub repositories…", "Compare EchoBook and SkillSwap architectures") and JD-match variants.
- **Action chips** beneath assistant replies: one-click execution of agent-proposed actions (navigate, open case study, download, copy email, prefill form, switch mode, control UI).
- **Follow-up suggestions** after each AI turn.
- **`executeAgentActions`** (`src/lib/executeAgentActions.ts`): client-side dispatcher mapping `AgentClientAction` types to handlers; returns `ExecutedActionChip[]` with human-readable labels.
- **`AgentReplyText`**: renders assistant text with `**bold**` inline strong and `•`-bullet lists with teal markers.
- **`AgentActionToast`**: bottom-center toast portal (`sujal:agent-toast` event) showing executed action messages with SujalAIGlyph.

### `SujalOSAgentConsole` integration
- Embedded on the SujalOS page; accessible from homepage via command palette.


## 9. Hardened Contact Relay

### `api/_lib/contactMailer.ts` (shared by `server.ts` and `api/contact.ts`)
- **Dual runtime**: Express (`server.ts`, pooled SMTP, `port=3000/3001`) and Vercel Serverless (`api/contact.ts`, non-pooled to avoid dangling sockets).
- **SMTP**: Nodemailer via `smtp.gmail.com:465` (SSL), dedicated relay account (`GMAIL_USER` / `GMAIL_PASS` app password).
- **Connection pooling**: `warmupContactMailer()` pre-creates a pooled transporter (max 5 connections, 100 messages) for local dev; cached by key.
- **`replyTo`**: Visitor's email set as `reply-to` so replies go directly to them; no visitor auto-replies (prevents bounce/loop spam).
- **Defense-in-depth**:
  - Server-side payload shape validation (must be object, not array).
  - Honeypot `website` field — non-empty → silent 200 discard (spam trap).
  - Email regex validation; required name/email/message.
  - CRLF/control-character stripping from headers (header-injection protection).
  - Full HTML entity escaping (`escapeHtml`) in the obsidian-styled email template.
  - Hidden inbox preheader snippet.
- **Email template**: Obsidian-themed HTML with received timestamp (IST), message block in bordered panel, "Reply to" and "View sujalsule.in" CTA buttons, footer with copyright.
- **Error codes**: Distinct messages for `EAUTH` (app password), `ECONNECTION` (timeout/port 465), `CONN` (network).

### Frontend: `ContactSection` (`src/sections/ContactSection.tsx`)
- Form fields: Name, Email, Message (+ honeypot `website`).
- All inputs wrapped in `LiquidGlass variant="sheet"` with sheen.
- States: `idle` / `loading` / `success` / `error`; `Loader2` spinner during submit.
- `aiDraftHint` ("Drafted by Sujal AI — review & send") shown when AI prefilled the form.
- `sujal:email-copied` custom event triggers `playSuccessChime()`.
- `ContactLiquidOrb` WebGPU canvas behind the form (lazy-loaded with `OrbErrorBoundary` + `StaticOrbFallback`).

## 10. Project Case Studies

### Data (`src/data/projects.ts`)
- **6 projects**: SkillSwap, SafePulse, EchoBook, SafeFlow, Origyn, AAROGYA AI.
- Each entry: id, slug, title, tagline, year, description, SEO title/description/keywords, problem, solution, features[], techStack[] (name + role), architecture text, optional hackathon {name, organizer, year, award, role}, live URL, GitHub URL, imageIndex.
- `homepageProjects` filter (only projects with images appear on the home grid).
- `getProjectBySlug(slug)` helper.

### `ProjectPage` (`src/pages/ProjectPage.tsx`)
- Dedicated SEO-optimized page per project (`/projects/:slug`).
- Tech color-coded tags (React=sky, TypeScript=blue, FastAPI=teal, Python=blue, Node=emerald, MongoDB=green, Firebase=amber, Gemini=purple, WebSocket=orange, Vercel=slate, Supabase=emerald, Mapbox/Leaflet=cyan, TensorFlow/OpenCV=rose, Expo=indigo, Web3=yellow, Recharts=purple, Express=slate).
- Hero media, problem/solution, features list, tech stack with roles, architecture, hackathon badge, live/GitHub/CTA buttons, prev/next project navigation, "Back to All Projects".

### `ProjectCaseStudyOverlay` (`src/components/ProjectCaseStudyOverlay.tsx`)
- Portal overlay opened from any project card (home grid or SujalOS).
- **GSAP Flip spatial transition**: source element bounds captured, flipped into overlay hero media (tablet+ only, no reduced motion).
- Content sections: eyebrow (`// CASE STUDY — 01 / 2026`), title, scramble-reveal body, problem/solution paragraphs, key engineering choices (tech stack + roles table), Live Demo / Source Code buttons, Back to Archives.
- `CaseStudyContext` manages `activeCaseStudy` state; `openCaseStudy(slug)` stops Lenis, plays flip transition sound, sets active study.


## 11. Blog / Engineering Notes

### Data (`src/data/blogPosts.ts`)
- **4 posts**:
  1. *Optical Liquid Glass in React: True Edge Refraction with SVG feDisplacementMap* (Graphics & Shaders, 7 min)
  2. *Three.js WebGPU & TSL Shaders in Production with Automatic WebGL 2 Fallback* (Graphics & Shaders)
  3. *Building a Real-Time Voice AI App with Gemini Live API, FastAPI & WebSockets* (AI Systems)
  4. *Static HTML Pre-Rendering for React 19 & Vite SEO Without Next.js or Puppeteer* (Frontend Architecture)
- Each: slug, title, seoTitle, description, summary, publishedAt/updatedAt, readTime, category, tags[], relatedProjectSlug?, interactiveCta, internalLinks[], sections[] (heading, paragraphs, optional code block, optional callout).

### `BlogIndexPage` (`src/pages/BlogIndexPage.tsx`)
- Category filter pills (All / Graphics & Shaders / AI Systems / Frontend Architecture).
- Post list with date (en-GB format), category chip, title, summary, read time, external link arrow.
- Hover row spotlight; dim non-hovered rows.
- `TelemetryScramble` eyebrow, `EditorialHeading` H1.

### `BlogPostPage` (`src/pages/BlogPostPage.tsx`)
- Per-post layout with `Helmet` dynamic SEO (useRouteSeo).
- **IntersectionObserver section tracking** (`rootMargin: '-18% 0px -65% 0%'`) drives active state in the sticky "On This Page" table of contents.
- `BlogCodeBlock`: syntax-highlighted (comment/string/number/keyword token regex) code blocks with line numbers, filename badge, language chip, copy button with success chime.
- Related project card when `relatedProjectSlug` is set.
- "Next post" navigation, author byline, 404 state for unknown slugs.

### Distribution
- `public/rss.xml` + `public/sitemap.xml` generated by `prerender.mjs`.
- RSS channel: "Sujal Sule — Engineering Notes", 4 items.

## 12. Liquid Glass Generator Tool

### `LiquidGlassToolPage` (`src/pages/LiquidGlassToolPage.tsx`)
- **Route**: `/tools/liquid-glass-generator`
- **Scenes** (backgrounds): Obsidian Silk, Editorial Grid, Prism Mesh, High-Contrast Checker.
- **Shapes**: Card, Pill, Circular Lens.
- **Controls**: refraction scale (0–60), bezel width (4–40), blur (0–32), saturation (100–220), tint opacity (0–30), specular rim (0–100), border radius (0–999).
- **Render mode toggle**: Optical SVG (feDisplacementMap) vs CSS Frozen Fallback.
- **Live draggable optical preview**: mouse-reactive glass card over the selected scene background.
- **Preset quick-apply**: Obsidian Studio, Apple Vision, Frosted Pill, Crystal Lens.
- **Code export tabs**: Vanilla CSS + SVG, Tailwind CSS v4, React TSX — each generated from the live config via `liquidGlassCodegen`.
- **URL query state**: `?shape=`, `?scene=`, `?mode=`, `?r=`, `?bw=`, `?b=`, `?sat=`, `?t=`, `?rim=`, `?rad=` — shareable permalinks.
- **Browser compatibility matrix**: Chrome/Edge/Brave (full optical SVG), Safari/WebKit (CSS frosted fallback), Firefox (CSS frosted fallback via @supports).
- **SEO route** registered in `seoRoutes.ts` with full JSON-LD (BreadcrumbList, HowTo-style highlights).


## 13. Studio Sound System (Web Audio API)

### `soundEngine` (`src/lib/soundEngine.ts`) — `StudioSoundEngine` class
- **AudioContext** with `DynamicsCompressorNode` (threshold −14, knee 12, ratio 4, attack 0.003, release 0.12) on the master bus.
- **SFX bus** and **ambient bus** with independent gain; per-SFX cooldown debouncing (`lastPlayed` map).
- **Generative ambient drone**: 3 oscillators + LFO (sine, 0.15 Hz) modulating lowpass filter (400 Hz, Q 1.1) + noise buffer for pad texture; auto-stops when tab hidden.
- **Ambient soundtrack**: `public/audio/ambient.mp3` via `MediaElementAudioSourceNode` at fixed 0.05 volume.
- **SFX repertoire**:
  - `playGlassHover()` — soft glass hover tick
  - `playGlassClick()` — glass click
  - `playDetentTick()` — bandpass-filtered triangular oscillator + noise burst (mechanical detent for palette navigation)
  - `playPortalLock()` — sine dive 88 → 40 Hz (portal lock / palette open)
  - `playFlipTransition()` — glass click variant for case-study flips
  - `playSuccessChime()` — two-note arpeggio (880 Hz → 1318.5 Hz)
- **Context unlock**: `pointerdown`/`keydown` first-interaction unlock; `isTabHidden` pauses ambient.

### `SoundContext` (`src/context/SoundContext.tsx`)
- `toggleAmbient()`, `toggleSfx()`, `playGlassHover()`, `playGlassClick()`, `playDetentTick()`, `playPortalLock()`, `playFlipTransition()`, `playSuccessChime()`.
- `isSoundEnabled`, `isMuted`, `isAmbientPlaying`, `ambientVolume` (fixed 0.05).
- `localStorage` key `sujal:audio:sfx` persists SFX preference.
- Document-level `pointerenter`/`pointerleave`/`pointerdown` delegation auto-plays hover/click SFX on interactive elements (`a`, `button`, `[data-cursor]`, `[data-sound="hover"]`).
- `window.dispatchEvent(new CustomEvent('sujal:email-copied'))` → success chime on email copy.

### `SoundToggle` (`src/components/SoundToggle.tsx`)
- Pill trigger + popover mixer panel: **Ambient Score ON/OFF** and **UI Micro-SFX ON/OFF** toggles, each with colored state badges.
- Hover-open mixer, Escape/outside-click to close, disabled during preloader.

## 14. Context-Aware Liquid Cursor

### `LiquidCursor` (`src/components/LiquidCursor.tsx`)
- **Modes**: `default`, `pointer` (links/buttons), `view` (`data-cursor="view"`), `copy` (`data-cursor="copy"`), `text` (inputs/textarea).
- **Visuals**: Crystal dart glass (28×28 SVG with bright rim gradient, facet highlights), droplet body with context label, micro-glint flash.
- **Magnetic pull**: Snaps to nearest interactive element when close.
- **Capability gating**: Disabled on `prefers-reduced-motion`, coarse pointer, touch-only, or performance tier `low`.
- **Context resolver**: Walks up the DOM from the pointer target to determine mode and magnetic eligibility; tracks `lastEventTargetRef` to avoid redundant mode switches.
- **Responsive listeners**: Re-evaluates capability on `matchMedia` change for hover/pointer and reduced motion.


## 15. Homepage Sections

All rendered on `/` (`src/App.tsx`), each with GSAP scroll-triggered choreography and `TelemetryScramble` / `EditorialHeading` typography.

### Navbar (`src/sections/Navbar.tsx`)
- 7 section links (Portfolio, Expertise, About, Experience, Tech Stack, Projects/Hackathons archives) + mobile drawer.
- **Active pill** with GSAP flip between link positions; hover pill precedes active pill.
- **Scroll-spy**: `ScrollTrigger` per section locks the pill (`lockedSectionRef`) while a section is in view; `interruptCleanupRef` handles manual scroll interruption (arrow keys, space, page up/down).
- Mobile drawer with spring animation (`damping: 30`, `stiffness: 300`) and "Available for Hire" ping indicator.
- "Get In Touch" CTA button with active halo (`nav-cta-contact-halo`).

### Hero (`src/sections/HeroSection.tsx`)
- `HeroObsidianCanvas` WebGPU obsidian silk background with error boundary fallback.
- Eyebrow, split-text heading, description, role chips (MERN / Python / Full-Stack).
- **Resume download** button (`Sujal_Sule_Resume.pdf`, magnetic cursor).
- **Connect** button → scrolls to contact; `LiquidGlass shape="circle"` arrow sub-button.
- Telemetry footer: "AVAILABLE FOR 2026/2027 ROLES · INDORE, IN" (emerald ping), "SCROLL TO EXPLORE" scramble, "6+ SHIPPED PRODUCTS · ODOO NATIONAL FINALIST".
- `markHeroReady()` gating for preloader completion.

### Expertise (`src/sections/ExpertiseSection.tsx`)
- 3 cards: Frontend Systems, Backend Architecture, AI & Innovation (icon + tags + description).
- **Portal scroll scrub**: cards rise and scale as the section portal locks into place (72% progress plays `playPortalLock` sound).
- `LiquidTiltSurface` (maxTilt 4) + `LiquidGlass refraction="none"` per card.

### About (`src/sections/AboutSection.tsx`)
- `FadingVideo` background stage (soft radial mask, playback-rate control).
- **Dossier metrics**: animated counter strip — 6+ shipped products, 5+ national hackathons, B.Tech CSE SDBC 2023–2027 (`tabular-nums`, serif italic).
- Parallax media scrub, hairline dividers, stagger content reveal.
- Education + social links (GitHub, LinkedIn, X) in `LiquidGlass` pills.

### Experience (`src/sections/ExperienceSection.tsx`)
- Sticky asymmetric timeline (4fr rail / 8fr content).
- **Vertical liquid spine** `scaleY` scrub; active role tracker (01 / 03).
- 3 roles:
  1. Open Source Contributor — GSSoC '26 (GirlScript)
  2. ServiceNow Virtual Intern — ServiceNow University (AICTE & SmartBridge), credential SNU2028585
  3. Vice President — Software Incubation Center (SIC), SDBC Indore
- Each: index, role, organization, period, location, credential ID, highlight bullets.
- `LiquidTiltSurface` per card with pointer-reactive tilt.


### Tech Stack (`src/sections/TechStackSection.tsx`)
- 4 rows: Languages (5), Frontend (6), Backend & Data (8), Cloud & Tools (5); total count computed dynamically.
- **Row-hover spotlight dimming**: non-hovered rows fade to 0.38 opacity with gradient highlight on hovered row.
- Each skill is a `LiquidGlass refraction="hover"` pill.
- Proof label per row (TYPE-SAFE SYSTEMS, SSR · WEBGPU · MOTION, etc.).
- Alternating row parallax scrub on desktop.

### Projects (`src/sections/ProjectsSection.tsx`)
- Featured project grid with `LiquidTiltSurface` cards.
- **WebGL overlay** (`ProjectsWebGLOverlay`, lazy + `WebGLOverlayBoundary` error boundary): per-project media planes with ripple distortion and hover tilt.
- Each card: project image (lazy, decoding async), id/year, title, tagline, tech chips, Details arrow, GitHub link.
- `WebGLOverlayBoundary` React class error boundary hides the overlay on GPU failure.

### Hackathons (`src/sections/HackathonsSection.tsx`)
- Editorial ledger of 6 entries:
  1. Glitch the Grid — GDG IIPS DAVV — 2nd Runner Up — SkillSwap
  2. Project Morpheus — SIT Lonavala — Finalist — SafePulse
  3. BGI Hackathon — Blockchain Supply Chain Challenge — Origyn
  4. Gemini Live Agent Challenge — Google Cloud — EchoBook
  5. Odoo Hackathon 2025 — Gandhinagar — Top 200 Nationwide — SkillSwap v1.0
  6. HACKATRON — IIITM Gwalior Infotsav '25 — AAROGYA AI
- Each: index, event, organizer, year, award?, project, summary, live URL, GitHub.
- **Floating liquid glass preview card** (`previewRef`, `pointer-events-none`, `z-40`, `260×164` rounded) follows hover on desktop; fades with project image + year.
- `LiquidGlass` buttons for Case Study / Live / Repo per entry.

### Contact (`src/sections/ContactSection.tsx`)
- See §9 (Hardened Contact Relay) + §13 (Sound).
- `SujalAIGlyph` beside the AI draft hint.
- Ends with `TelemetryScramble` "Indore, India · Built by Sujal Sule · 2026".

### Footer (`src/sections/FooterSection.tsx`)
- **Live Indore (IST) clock**: `Intl.DateTimeFormat(timeZone: 'Asia/Kolkata')`, updated every second.
- **Controls**: `SujalOS ◈` (ripple transition to deck) and `Back to Top ↑` (scrollToSection).
- Section link list + socials (GitHub, LinkedIn, X).
- **Email copy button** (`data-cursor="copy"`) → `navigator.clipboard` + `sujal:email-copied` + success chime + "Copied" state.
- **Wordmark**: `Sujal Sule` in Instrument Serif, clamp-scaled (4.5rem–15rem), pointer-reactive radial specular spotlight (`--fx`, `--fy` CSS vars from mouse move), scrubbed `y`/`opacity` on scroll.
- Tech credit line: `REACT · WEBGPU · GSAP · LENIS`.

## 16. SujalOS Spatial Command Deck

### `SujalOSPage` (`src/pages/SujalOSPage.tsx`)
- **Route**: `/sujalOS-spatial-command-deck`
- Lazy `HeroObsidianCanvas` background (only when WebGL available and tier ≠ low).
- **Project cards grid**: 4 featured projects in `LiquidTiltSurface` (maxTilt 3) + `LiquidGlass` tiles; remaining projects as quick chips.
- Each tile: id/year, title, tagline, tech chips (first 3), ArrowUpRight external link, `data-cursor="view"`, `onClick` → `openCaseStudy(slug)`.
- **`SujalOSAgentConsole`** embedded at bottom (AI chat).
- **Return to Portfolio** button → `navigateWithRipple('/', {x, y})` origin-aware ripple.
- **Email copy** → `sujalsule31@gmail.com` + success chime + `sujal:email-copied` event.
- `navigateWithRipple` from `RouteTransitionContext`; `canUse3D` gated on reduced motion + WebGL support.


## 17. SEO, Structured Data & Meta

### `useRouteSeo` (`src/hooks/useRouteSeo.ts`) + `seoRoutes.ts`
- Dynamic per-route meta: `document.title`, canonical link, `description`, `keywords`, `og:type/url/title/description/image`, `twitter:url/title/description/image`.
- **JSON-LD** injected via `id="route-jsonld"` script tag:
  - Home: `ProfilePage` + `Person` (name, jobTitle, email, nationality, alumniOf SDBC, awards, sameAs socials).
  - Projects: `ItemList` of 6 SoftwareApplications + individual `TechProject`/`BlogPosting` nodes.
  - Blog: `BlogPosting` per article.
  - Tool: `BreadcrumbList` + `HowTo`-style highlights.
- **SpeakableSpecification** (`cssSelector: ["h1", "h2", ".sr-only"]`) for AI answer engines (Perplexity, ChatGPT, Gemini).
- Screen-reader-only `<h1>` with role summary.

### Static SEO assets
- `public/sitemap.xml` — 14 URLs (home, blog, 4 posts, tool, 6 projects, SujalOS) with `image:image` on home.
- `public/rss.xml` — 4 blog items, atom self-link.
- `public/llms.txt` — AI-answer-engine-optimized identity, projects, stack, FAQ, availability.
- `public/robots.txt`, `index.html` meta robots (`index, follow, max-image-preview:large, max-snippet:-1`).
- Favicon set (16/32/180/192/512), apple-touch-icon, `site.webmanifest`, theme-color `#000000`.
- Open Graph + Twitter cards with 512×512 og:image.
- Geo tags: `geo.region: IN`, `geo.country: India`, `og:locale: en_IN`.
- `lang="en"`, `hreflang`-adjacent canonicals; Twitter site `@SujalSule_31`, creator `@SujalSule_31`.

### Font performance
- Preconnect to `fonts.googleapis.com` / `fonts.gstatic.com`.
- Non-blocking `rel=preload` stylesheet with `onload` rel swap; `<noscript>` fallback.
- Fonts: Instrument Serif (headings), Barlow (body).

## 18. Accessibility & Reduced Motion

- `prefers-reduced-motion: reduce` respected globally: disables cursor, tilt, scroll-parallax, SplitText/Scramble animations, Lenis-driven scrams, GSAP tweaks (`clearProps: 'all'`), ambient audio motion.
- `pointer: coarse` detection disables pointer-dependent effects (cursor, tilt, magnetic pull).
- WAI-ARIA command palette (`role="listbox"`, `aria-selected`, focus trap/restore).
- `sr-only` h1 for heading hierarchy.
- All interactive elements carry `data-cursor` hints and visible focus-visible states.
- Form inputs have associated labels/`aria-label`, required validation.
- `data-lenis-prevent=""` on scroll-sensitive elements (code blocks).
- Color contrast: white/emerald/teal on `#050507` obsidian; `text-white/60` to `text-white/95` hierarchy.

## 19. Build, Deploy & DevOps

### Stack
- **Runtime**: React 19, TypeScript ~5.8, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`).
- **3D**: Three.js `three/webgpu` + `three/tsl`, `@react-three/fiber`, `@react-three/drei`.
- **Motion**: GSAP (ScrollTrigger, SplitText, ScrambleTextPlugin, Flip) via `@gsap/react`, Lenis, Framer Motion (`motion/react`).
- **Icons**: lucide-react.
- **SEO**: react-helmet-async, @vercel/analytics, @vercel/speed-insights.
- **AI**: @google/genai (Gemini).
- **Email**: nodemailer (Gmail SMTP).
- **Server**: Express (`server.ts`) for local dev; Vercel serverless functions (`api/agent.ts`, `api/contact.ts`) for production.
- **Router**: react-router-dom 7.

### Scripts (`package.json`)
- `dev` — `tsx server.ts` (Express + Vite middleware, HMR unless `DISABLE_HMR=true`).
- `build` — `vite build && node scripts/prerender.mjs && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs`.
- `start` — `node dist/server.cjs`.
- `lint` — `tsc --noEmit`.
- `clean` — `rm -rf dist`.

### Configuration
- `vite.config.ts`: Tailwind + React plugins, `process.env.GEMINI_API_KEY` define, `@` alias, HMR toggle.
- `vercel.json`: `cleanUrls: true`, `trailingSlash: false`, SPA catch-all rewrite to `/index.html`.
- `tsconfig.json`: ES2022, `react-jsx`, `bundler` moduleResolution, `isolatedModules`, `skipLibCheck`, `@/*` paths.
- `.env`: `PORT=3001`.
- Environment variables required: `GMAIL_USER`, `GMAIL_PASS`, `CONTACT_TO_EMAIL`, `GEMINI_API_KEY`, optional `GITHUB_TOKEN`, `VITE_RESUME_URL`.

### Error boundaries
- `CanvasErrorBoundary` (Hero), `OrbErrorBoundary` (Contact orb), `WebGLOverlayBoundary` (Projects overlay) — class-component React error boundaries that gracefully hide WebGL canvases on GPU failure.

### Deployment target
- Vercel (production), with local Express dev server on `http://localhost:3001`.
- Live site: https://sujalsule.in
