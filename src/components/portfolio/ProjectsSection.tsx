'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'
import { ProjectCard, type ProjectCategory, type ProjectItem } from './ProjectCard'
import ProjectCaseStudyOverlay, { type ActiveCaseStudyState } from './ProjectCaseStudyOverlay'
import { getProjectSchematicDataUrl } from './projectSchematics'

type FilterKey = 'all' | ProjectCategory

const PROJECTS: ProjectItem[] = [
  {
    id: 'nigtica-3mtt',
    index: '01',
    title: 'Nigtica',
    category: 'ai',
    categoryLabel: 'AI & NLP',
    year: '2026',
    role: 'Creator & Full-Stack AI Engineer',
    scope: 'Nigerian Voice AI Platform',
    tagline: 'Browser TTS and STT for Yoruba, Igbo, Hausa, Nigerian Pidgin, and English',
    summary:
      'Accessible Nigerian-language voice app routing Yoruba, Igbo, Hausa, and Pidgin through YarnGPT and English/foreign audio through Groq Whisper right from the browser.',
    description:
      'giving blind users, students, and builders natural-sounding voices with 16+ live voices, translation into 18 target languages, and responsible AI controls.',
    problem:
      'Mainstream voice assistants mispronounce Nigerian languages—missing tones and accents—and rarely support Nigerian Pidgin at all, locking out visually impaired users and students.',
    solution:
      'Built a unified browser voice platform pairing YarnGPT for Nigerian languages with Groq Whisper for English and global audio, complete with auth, rate limits, and feedback tracking.',
    architecture:
      'Python web backend served via Gunicorn with session auth, CSRF protection, per-user hourly caps, idempotency keys, legacy progressive-enhancement routes, and self-pinging health checks on Render.',
    highlights: [
      'Text-to-speech across Yoruba, Igbo, Hausa, Pidgin, and English with 16+ live voices, 18-language translation, speed control, and audio downloads.',
      'Microphone speech-to-text routing Nigerian audio to YarnGPT and global audio to Groq Whisper with spoken-language hints.',
      'Privacy-first design: no audio or text stored server-side, hashed passwords, metadata-only audit logs, and thumbs-up/down quality feedback.',
    ],
    stack: ['Python', 'YarnGPT', 'Groq Whisper', 'HTML/CSS', 'JavaScript', 'Gunicorn'],
    engineeringChoices: [
      {
        name: 'Dual Speech Routing',
        role: 'Pairs YarnGPT for tonal Nigerian languages with Groq Whisper for English and global speech',
      },
      {
        name: 'No-Audio-Retention Privacy',
        role: 'Stores metadata only with self-serve account deletion and anonymized audit history',
      },
      {
        name: 'Unified Error Contract',
        role: 'Branches cleanly on stable upstream codes with idempotency keys and hourly rate caps',
      },
      {
        name: 'Progressive Enhancement',
        role: 'Retains lightweight HTML-fragment routes alongside JSON polling endpoints',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/nigtica_3mtt',
    visual: 'nlp',
  },
  {
    id: 'batu',
    index: '02',
    title: 'Batu',
    category: 'systems',
    categoryLabel: 'Systems & Speech',
    year: '2026',
    role: 'Creator & Go Engineer',
    scope: 'Offline Cross-Platform App',
    tagline: 'Private, 100% offline on-device speech-to-text built in Go',
    summary:
      'Native Go application built with NSGo and the Cactus Whistle engine for local microphone and WAV transcription across 7 languages with zero cloud uploads.',
    description:
      'delivering private desktop, mobile, and web transcription with live waveform capture, local history, and checksum-verified releases.',
    problem:
      'Most speech-to-text tools require constant internet access and stream sensitive voice recordings to remote servers.',
    solution:
      'Engineered a native cross-platform app running the Cactus Whistle speech model lazily on-device with full offline processing and local history.',
    architecture:
      'Go core powered by NSGo compiles to Windows, Linux, macOS (universal), Android, and Web; resamples 8/16/24/32-bit PCM and 32-bit float WAV files down to 16 kHz mono locally.',
    highlights: [
      '100% offline transcription across 7 languages: English, German, French, Spanish, Italian, Dutch, and Polish.',
      'Live microphone recording with waveform preview plus multi-format WAV file import.',
      'Stores up to 20 local transcriptions with obsidian/cactus themes, clipboard copy, and SHA256-verified cross-platform releases.',
    ],
    stack: ['Go', 'NSGo', 'Cactus Whistle', 'HTML'],
    engineeringChoices: [
      {
        name: 'Lazy Model Loading',
        role: 'Keeps startup instant by initializing Cactus Whistle only on first transcription',
      },
      {
        name: 'Built-In Audio Pipeline',
        role: 'Handles 8/16/24/32-bit PCM and 32-bit float downmixing/resampling to 16 kHz mono',
      },
      {
        name: 'Cross-Platform Packaging',
        role: 'Ships installers and archives for Windows, Linux, macOS universal, Android, and Web',
      },
      {
        name: 'Zero Network Dependency',
        role: 'Processes every frame locally so audio never leaves the user’s device',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/batu',
    liveUrl: 'https://officialdili.github.io/batu/',
    previewImage: '/assets/aistudio/batu_7c904830.png',
    visual: 'optics',
  },
  {
    id: 'farmconnect',
    index: '03',
    title: 'FarmConnect',
    category: 'agritech',
    categoryLabel: 'AgriTech',
    year: '2025 – 2026',
    role: 'Full-Stack & ML Engineer',
    scope: 'Marketplace & Recommender',
    tagline: 'ML-powered recommendation system connecting smallholder farmers with buyers',
    summary:
      'Flask marketplace matching small and medium farmers with markets and aggregators using KNN collaborative and content-based recommendations.',
    description:
      'combining crop listing workflows, buyer filtering, nutritional enrichment via Open Food Facts, and personalized matching.',
    problem:
      'Small and medium farmers struggle to reach the right buyers and markets while buyers lack personalized discovery across crop quality, price, and harvest timing.',
    solution:
      'Built a dual-sided web app with farmer dashboards, buyer search/filtering, and a Scikit-Learn Nearest Neighbors recommender with popular-product fallbacks.',
    architecture:
      'Python Flask and SQLAlchemy over SQLite serve auth-protected farmer and buyer flows, paired with offline-trained KNN recommendation models and Open Food Facts API lookups.',
    highlights: [
      'Farmer dashboards for listing, editing, and managing crop type, quantity, price, quality, and harvest dates.',
      'Buyer search, multi-filter browsing, purchase workflows, and product pages enriched with Open Food Facts nutrition data.',
      'Hybrid collaborative + content-based recommendation engine powered by Scikit-Learn Nearest Neighbors.',
    ],
    stack: ['Python', 'Flask', 'Scikit-Learn', 'SQLAlchemy', 'SQLite', 'Bootstrap'],
    engineeringChoices: [
      {
        name: 'Hybrid KNN Recommender',
        role: 'Blends collaborative interaction signals and content similarity with cold-start fallback',
      },
      {
        name: 'Open Food Facts API',
        role: 'Enriches crop detail pages with structured nutritional context automatically',
      },
      {
        name: 'SQLAlchemy + SQLite',
        role: 'Lightweight relational persistence ideal for low-cost deployment and local demos',
      },
      {
        name: 'Role-Split Dashboards',
        role: 'Streamlines distinct farmer inventory and buyer procurement workflows',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/FarmConnect',
    visual: 'agritech',
  },
  {
    id: 'revunion-ai-service',
    index: '04',
    title: 'RevUnion AI Service',
    category: 'ai',
    categoryLabel: 'AI Service',
    year: '2026',
    role: 'Backend & AI Architect',
    scope: 'Fault-Isolated Microservice',
    tagline: 'Standalone HTTP AI layer that assists developers without taking the product down',
    summary:
      'Decoupled FastAPI microservice routing focused code-explanation and task-assistance requests through LiteLLM across multiple LLM providers.',
    description:
      'preserving fault isolation, vendor flexibility, and measurable cost control for a long-running Node/Go backend.',
    problem:
      'Calling LLM providers directly inside a core application couples product uptime to third-party AI latency, outages, and vendor lock-in.',
    solution:
      'Isolated all AI traffic behind a calm, replaceable FastAPI service backed by LiteLLM routing to HuggingFace, Groq, Together AI, and OpenRouter.',
    architecture:
      'Web/mobile clients talk only to the main Node/Go backend, which calls the internal FastAPI AI service over HTTPS; LiteLLM handles provider abstraction and fallback logic.',
    highlights: [
      'Complete fault isolation so AI downtime or timeouts never block core platform workflows.',
      'Unified multi-provider LLM abstraction via LiteLLM covering HuggingFace, Groq, Together AI, and OpenRouter.',
      'Clear versioned HTTP contracts designed for observability, future caching, RAG, and budget-aware routing.',
    ],
    stack: ['Python', 'FastAPI', 'LiteLLM', 'HuggingFace', 'Groq', 'OpenRouter'],
    engineeringChoices: [
      {
        name: 'LiteLLM Provider Broker',
        role: 'Enables seamless fallback and model swaps without changing backend callers',
      },
      {
        name: 'Fault-Isolated Boundary',
        role: 'Ensures product workflows keep running cleanly if upstream inference degrades',
      },
      {
        name: 'FastAPI Async Contracts',
        role: 'Typed request/response schemas with automatic OpenAPI documentation',
      },
      {
        name: 'Scoped Non-Chat Design',
        role: 'Focuses strictly on deterministic developer utility tasks rather than open-ended chat',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/revunion-ai-service',
    visual: 'ml',
  },
  {
    id: 'dataclean-pro',
    index: '05',
    title: 'DataClean Pro',
    category: 'ai',
    categoryLabel: 'Data Science',
    year: '2025',
    role: 'Creator & Data Engineer',
    scope: 'Data Cleaning Co-Pilot',
    tagline: 'Streamlit workspace for profiling, fuzzy deduplication, outlier removal, and ML prep',
    summary:
      'Interactive Streamlit co-pilot streamlining CSV, Excel, and ODS ingestion, automated profiling, SQL-like filtering, visualizations, and ML preprocessing.',
    description:
      'turning repetitive tabular cleanup into a reversible, browser-based workflow with full undo/redo history and exportable reports.',
    problem:
      'Cleaning messy real-world datasets—missingness, near-duplicates, outliers, and inconsistent encoding—consumes hours of boilerplate notebook code.',
    solution:
      'Built an all-in-one visual workflow combining ydata-profiling, missing-value heatmaps, exact/fuzzy dedupe, IQR outlier handling, scaling, and one-click exports.',
    architecture:
      'Modular Python Streamlit application powered by Pandas, Scikit-Learn preprocessors, interactive charting, auth gates, and stateful undo/redo action stacks.',
    highlights: [
      'Multi-format ingestion (CSV, .xlsx, .xls, .ods) with automated ydata-profiling HTML reports.',
      'Exact and fuzzy duplicate removal, missing-data heatmaps, IQR outlier detection, and SQL-like query filtering.',
      'ML preprocessing (Standard/MinMax scaling, Label/OneHot encoding), interactive charts, and full undo/redo history.',
    ],
    stack: ['Python', 'Streamlit', 'Pandas', 'ydata-profiling', 'Scikit-Learn'],
    engineeringChoices: [
      {
        name: 'Action-Stack Undo/Redo',
        role: 'Records every transformation so users can revert mistakes confidently at any step',
      },
      {
        name: 'Fuzzy Deduplication',
        role: 'Catches near-identical string records that exact drop_duplicates misses',
      },
      {
        name: 'SQL-Like Filtering',
        role: 'Expressive ad-hoc row slicing directly inside the browser without leaving the app',
      },
      {
        name: 'uv Dependency Setup',
        role: 'Fast, reproducible environment installation for both local and Streamlit Cloud deploys',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/DataClean',
    liveUrl: 'https://dilidataclean.streamlit.app/',
    visual: 'ml',
  },
  {
    id: 'cybertrack',
    index: '06',
    title: 'CyberTrack',
    category: 'systems',
    categoryLabel: 'Security & ML',
    year: '2025',
    role: 'Full-Stack Security Developer',
    scope: 'Threat Detection Platform',
    tagline: 'Flask platform analyzing URLs, IPs, domains, and file hashes with ML + VirusTotal',
    summary:
      'Role-based cybersecurity web app combining machine learning checks with real-time VirusTotal threat intelligence, scan history, and admin monitoring.',
    description:
      'giving analysts and learners a clean single dashboard to evaluate suspicious indicators and audit historical scan activity.',
    problem:
      'Checking suspicious links, IPs, domains, and hashes often requires bouncing across scattered CLI scripts and unlogged web lookup tools.',
    solution:
      'Unified indicator scanning inside a Flask app backed by ML models, VirusTotal API integration with fallback simulation, and persistent scan history.',
    architecture:
      'Flask application factory with Flask-Login RBAC (admin/user), Werkzeug password hashing, SQLAlchemy ORM (SQLite/MySQL/PostgreSQL), and Jinja2 + Tailwind views.',
    highlights: [
      'Scans URLs, IP addresses, domains, and file hashes with ML checks plus real-time VirusTotal API lookups.',
      'Admin/user role-based access control, security metrics dashboard, and persistent scan history.',
      'Graceful fallback simulation when no VirusTotal API key is configured for safe local testing.',
    ],
    stack: ['Python', 'Flask', 'SQLAlchemy', 'VirusTotal API', 'Tailwind CSS'],
    engineeringChoices: [
      {
        name: 'Flask Application Factory',
        role: 'Separates config, models, auth, and threat-analysis utilities cleanly',
      },
      {
        name: 'Multi-DB SQLAlchemy ORM',
        role: 'Supports SQLite locally and scales cleanly to MySQL or PostgreSQL in production',
      },
      {
        name: 'VirusTotal Fallback Mode',
        role: 'Keeps the full scanning UX testable even without an external API key configured',
      },
      {
        name: 'RBAC & Audit Views',
        role: 'Separates standard scanning workflows from admin user/activity oversight',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/CyberTrack',
    visual: 'optics',
  },
  {
    id: 'official-demacossa',
    index: '07',
    title: 'KIU DEMACOSSA Website',
    category: 'systems',
    categoryLabel: 'Web Platform',
    year: '2025',
    role: 'Frontend Developer',
    scope: 'Student Society Portal',
    tagline: 'Official web portal for the KIU DEMACOSSA student society',
    summary:
      'Responsive community website built with React, TypeScript, Vite, Tailwind CSS, and shadcn-ui, deployed live on Vercel.',
    description:
      'providing a crisp digital home for student society information, updates, and member engagement.',
    problem:
      'Student societies often rely on fragmented chat threads without a central, mobile-friendly home for information and visibility.',
    solution:
      'Built and deployed a fast, maintainable React and TypeScript web platform tailored to the KIU DEMACOSSA community.',
    architecture:
      'Client-side Vite + React 18/TypeScript SPA styled with Tailwind CSS and accessible shadcn-ui components, hosted on Vercel.',
    highlights: [
      'Clean component architecture built on TypeScript, React, Vite, and Tailwind CSS.',
      'Accessible interface primitives using shadcn-ui for consistent layout and responsiveness.',
      'Deployed live on Vercel for fast, zero-maintenance community access.',
    ],
    stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS', 'shadcn-ui'],
    engineeringChoices: [
      {
        name: 'Vite + TypeScript',
        role: 'Fast iteration cycles and compile-time safety across society pages',
      },
      {
        name: 'Tailwind CSS + shadcn-ui',
        role: 'Accessible, responsive design system that keeps bundle overhead lean',
      },
      {
        name: 'Vercel Deployment',
        role: 'Instant previews and reliable global static delivery',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/official-demacossa',
    liveUrl: 'https://official-demacossa.vercel.app',
    visual: 'agritech',
  },
  {
    id: 'crime-xgboost',
    index: '08',
    title: 'Crime XGBoost',
    category: 'ai',
    categoryLabel: 'Applied ML',
    year: 'Private / WIP',
    role: 'ML Researcher',
    scope: 'Gradient Boosting Study',
    tagline: 'Crime modeling workflow built with XGBoost (repository currently private)',
    summary:
      'Applied machine learning repository exploring crime prediction and classification with XGBoost. Public README and metrics are unavailable while the repo is private.',
    description:
      'added to the portfolio index with source link pending public visibility on GitHub.',
    problem:
      'Structured tabular crime records involve imbalanced classes, temporal patterns, and noisy categorical features.',
    solution:
      'Exploring gradient-boosted decision trees with XGBoost; full problem statement, architecture, and evaluation benchmarks will populate once the repository is public.',
    architecture:
      'Repository details could not be fetched from GitHub’s public API (returned 404 / private).',
    highlights: [
      'Linked directly to OfficialDiLi/crime_xgboost for tracking once published.',
      'Focused on applied tabular modeling with XGBoost.',
      'Public benchmarks and write-up pending repository visibility.',
    ],
    stack: ['Python', 'XGBoost'],
    engineeringChoices: [
      {
        name: 'XGBoost Modeling',
        role: 'Gradient-boosted decision tree baseline suited for structured tabular records',
      },
      {
        name: 'Pending Public Release',
        role: 'Full repo metadata will be synced once visibility is set to public',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/crime_xgboost',
    visual: 'ml',
  },
]

const FILTER_OPTIONS: readonly { value: FilterKey; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ai', label: 'AI & ML' },
  { value: 'agritech', label: 'AgriTech' },
  { value: 'systems', label: 'Systems' },
]

export function ProjectsSection() {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [activeCaseStudy, setActiveCaseStudy] = useState<ActiveCaseStudyState | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const hasFilteredRef = useRef(false)

  const visibleProjects = useMemo(
    () => (filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  )

  const styledFilterOptions = useMemo(
    () =>
      FILTER_OPTIONS.map((opt) => ({
        value: opt.value,
        label: (
          <span
            className={`whitespace-nowrap transition-colors ${
              filter === opt.value ? 'font-semibold text-[#031510]' : 'text-[#a9bbb3] hover:text-[#f5f2ea]'
            }`}
          >
            {opt.label}
          </span>
        ),
      })),
    [filter]
  )

  const handleInspect = useCallback(
    (project: ProjectItem, sourceEl: HTMLElement | null, triggerEl: HTMLElement | null) => {
      const imageSrc = project.previewImage ?? getProjectSchematicDataUrl(project.visual)
      setActiveCaseStudy({
        project,
        sourceEl,
        triggerEl,
        imageSrc,
      })
    },
    []
  )

  const handleCloseCaseStudy = useCallback(() => {
    setActiveCaseStudy(null)
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.from('.projects-header', {
          y: 22,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.project-card-wrap', {
          y: 24,
          opacity: 0,
          duration: 0.48,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 84%',
            once: true,
          },
        })

        const splits: SplitText[] = []
        if (headingRef.current) {
          splits.push(
            ...splitHeadingReveal(headingRef.current, {
              mode: 'words',
              trigger: sectionRef.current,
              start: 'top 82%',
            })
          )
        }

        splits.push(
          ...splitHeadingReveal('.project-card-heading', {
            mode: 'words',
            trigger: gridRef.current,
            start: 'top 84%',
            stagger: 0.03,
          })
        )

        scrambleBodyReveal('.projects-lead-scramble', { trigger: 'self' })
        scrambleBodyReveal('.project-card-scramble', { trigger: 'self' })

        return () => {
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: sectionRef }
  )

  useGSAP(
    () => {
      if (!hasFilteredRef.current || !gridRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.fromTo(
          '.project-card-wrap',
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.28,
            stagger: 0.03,
            ease: 'power2.out',
            overwrite: 'auto',
            clearProps: 'transform,opacity',
          }
        )
      })
    },
    { scope: gridRef, dependencies: [filter] }
  )

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative isolate overflow-hidden border-t border-white/[0.08] py-20 text-[#f5f2ea] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="projects-header flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
              Selected Work
            </p>
            <h2
              ref={headingRef}
              className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
            >
              Projects &amp; Research Builds
            </h2>
            <p className="projects-lead-scramble mt-3 text-base leading-relaxed text-[#a9bbb3]">
              Applied engineering and computational prototypes across indigenous language modeling,
              precision agriculture, and resilient web systems.
            </p>
          </div>

          <div className="-mx-2 -my-3 max-w-full overflow-x-auto px-2 py-3 self-start sm:m-0 sm:overflow-visible sm:p-0 md:self-auto">
            <GlassTabs<FilterKey>
              aria-label="Filter projects by domain"
              size="md"
              surface="hybrid"
              value={filter}
              onValueChange={(next) => {
                hasFilteredRef.current = true
                setFilter(next)
              }}
              options={styledFilterOptions}
              highlightClassName="bg-[#c8b273]"
              className="bg-[#06241b]/80"
            />
          </div>
        </div>

        {/* Stable balanced responsive grid keeping every card visual locked in order */}
        <div
          ref={gridRef}
          className="relative mt-12 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2"
        >
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onInspect={handleInspect}
            />
          ))}
        </div>
      </div>

      <ProjectCaseStudyOverlay
        activeCaseStudy={activeCaseStudy}
        onClose={handleCloseCaseStudy}
      />
    </section>
  )
}
