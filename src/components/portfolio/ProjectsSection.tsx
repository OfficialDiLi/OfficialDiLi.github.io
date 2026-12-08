'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import {
  gsap,
  MOTION_SAFE_QUERY,
  registerParallaxOrbs,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'
import { ProjectCard, type ProjectCategory, type ProjectItem } from './ProjectCard'
import ProjectCaseStudyOverlay, { type ActiveCaseStudyState } from './ProjectCaseStudyOverlay'
import ProjectsWebGLOverlay from './ProjectsWebGLOverlay'
import { getProjectSchematicDataUrl } from './projectSchematics'

type FilterKey = 'all' | ProjectCategory

const PROJECTS: ProjectItem[] = [
  {
    id: 'indigenous-nlp-bench',
    index: '01',
    title: 'African Language NLP Bench',
    category: 'ai',
    categoryLabel: 'AI & NLP',
    year: '2025 – Research Track',
    role: 'ML Researcher',
    scope: 'Evaluation Benchmark',
    tagline: 'Tokenization diagnostics and low-resource fine-tuning for Nigerian languages',
    summary:
      'Tokenization analysis, curated evaluation corpora, and multilingual model fine-tuning centered on Nigerian and West African languages.',
    description:
      'measuring how subword compression and morphological alignment shape downstream reasoning across Yoruba, Hausa, Igbo, and Pidgin corpora.',
    problem:
      'Low-resource indigenous languages suffer severe subword fragmentation in general-purpose tokenizers, inflating sequence lengths and degrading downstream reasoning.',
    solution:
      'Built a reproducible tokenization auditing suite paired with parameter-efficient fine-tuning recipes and lightweight FastAPI endpoints.',
    architecture:
      'Curated domain text normalization pipelines feed byte-level BPE fertility diagnostics, LoRA fine-tuning harnesses in PyTorch, and batched JSON evaluation runners.',
    highlights: [
      'Evaluated subword fertility and morphological preservation across indigenous text samples.',
      'Built lightweight HuggingFace fine-tuning workflows suitable for constrained compute budgets.',
      'Designed clean FastAPI inference endpoints for community-facing text prototypes.',
    ],
    stack: ['Python', 'PyTorch', 'HuggingFace', 'FastAPI'],
    engineeringChoices: [
      {
        name: 'HuggingFace Tokenizers',
        role: 'Fast Rust-backed fertility & OOV benchmarking across vocabulary checkpoints',
      },
      {
        name: 'PyTorch + LoRA Adapters',
        role: 'Low-memory parameter-efficient adaptation on single-GPU compute budgets',
      },
      {
        name: 'FastAPI Inference Layer',
        role: 'Typed schema validation and lightweight REST endpoints for prototype testing',
      },
      {
        name: 'Deterministic Corpora Splits',
        role: 'Stratified validation prevents dialect leakage during zero-shot evaluation',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi',
    visual: 'nlp',
  },
  {
    id: 'agrisense-advisory',
    index: '02',
    title: 'AgriSense Field Advisory',
    category: 'agritech',
    categoryLabel: 'AgriTech',
    year: '2025 – Prototype',
    role: 'Applied AI Engineer',
    scope: 'Field Decision System',
    tagline: 'Canopy stress screening and moisture estimation for smallholder workflows',
    summary:
      'Precision agriculture modeling for soil moisture estimation, canopy stress screening, and practical decision support for smallholder farms.',
    description:
      'translating leaf imagery and local soil signals into actionable irrigation and nutrient guidance on low-bandwidth connections.',
    problem:
      'Smallholder farmers often lack timely, localized diagnostics to detect early crop stress and optimize irrigation and nutrient allocation.',
    solution:
      'Combined classical OpenCV color-index extraction with calibrated Scikit-Learn classifiers wrapped in a compact field-ready dashboard.',
    architecture:
      'Edge-resilient image preprocessing extracts HSV/ExG vegetation indices before scoring canopy health and irrigation urgency with zero heavy cloud dependencies.',
    highlights: [
      'Combined OpenCV leaf feature extraction with classical Scikit-Learn classification baselines.',
      'Structured low-bandwidth Streamlit dashboards for rapid field inspection.',
      'Aligned advisory outputs with seasonal West African cropping realities.',
    ],
    stack: ['Python', 'OpenCV', 'Scikit-Learn', 'Streamlit'],
    engineeringChoices: [
      {
        name: 'OpenCV Color-Space Indices',
        role: 'Computes ExG and chlorophyll proxies cleanly under variable outdoor lighting',
      },
      {
        name: 'Scikit-Learn Baselines',
        role: 'Interpretable gradient-boosted & ensemble scoring with calibrated thresholds',
      },
      {
        name: 'Streamlit Field Interface',
        role: 'Minimal payload UI designed to stay responsive on rural mobile networks',
      },
      {
        name: 'Agronomic Rule Guardrails',
        role: 'Combines model confidence with seasonal crop stage constraints',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi',
    visual: 'agritech',
  },
  {
    id: 'dili-phygital-web',
    index: '03',
    title: 'DiLi Liquid Glass Portfolio',
    category: 'systems',
    categoryLabel: 'Systems & Web',
    year: '2026',
    role: 'Systems Architect',
    scope: 'Production Web App',
    tagline: 'Island-hydrated Astro architecture with optical WebGL and GSAP choreography',
    summary:
      'High-performance Astro and React 19 web architecture integrating optical WebGL2 Liquid Glass surfaces with GSAP ScrollSmoother motion.',
    description:
      'balancing real-time GPU shader refraction, spatial Flip transitions, and crisp Core Web Vitals inside a zero-bloat island layout.',
    problem:
      'Interactive optical shaders and full-page scroll choreography frequently hurt Core Web Vitals and SSR hydration when loaded eagerly.',
    solution:
      'Isolated interactive surfaces into Astro client:idle and client:visible React islands backed by viewport-gated Three.js shaders and GSAP ScrollSmoother.',
    architecture:
      'Static Astro HTML streams immediately while deferred React islands hydrate scroll-linked SplitText, ScrambleText, Liquid Glass optics, and Flip case-study portals.',
    highlights: [
      'Island-isolated hydration using client:idle and client:visible to keep initial load lean.',
      'Synchronized SplitText headings, ScrambleText body reveals, and scroll-linked navigation.',
      'Interactive WebGL shader overlay with cursor ripple displacement and spatial Flip case studies.',
    ],
    stack: ['Astro', 'React 19', 'TypeScript', 'Three.js', 'GSAP'],
    engineeringChoices: [
      {
        name: 'Astro Island Hydration',
        role: 'Keeps initial document static while hydrating interactive sections on visibility',
      },
      {
        name: 'Core Three.js GLSL Overlay',
        role: 'Single shared orthographic pass renders cursor ripples and SDF rims with minimal overhead',
      },
      {
        name: 'GSAP Flip + ScrollSmoother',
        role: 'Spatial hero transitions with automatic smoother pause and reduced-motion fallbacks',
      },
      {
        name: 'Tailwind CSS v4 + UI SDK',
        role: 'Consistent Deep Emerald & Gold design tokens with accessible interactive primitives',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi/OfficialDiLi.github.io',
    visual: 'optics',
  },
  {
    id: 'foundational-ml-notes',
    index: '04',
    title: 'First-Principles ML Implementations',
    category: 'ai',
    categoryLabel: 'AI & NLP',
    year: 'Open Study',
    role: 'Author & Researcher',
    scope: 'Educational Series',
    tagline: 'From-scratch optimization, normalization, and attention blocks in pure NumPy',
    summary:
      'From-scratch implementations of optimization algorithms, attention blocks, and representation learning models for reproducible research.',
    description:
      'making gradient flow, numerical conditioning, and transformer mechanics transparent without framework magic.',
    problem:
      'Relying solely on high-level abstractions obscures numerical stability, gradient dynamics, and architectural trade-offs.',
    solution:
      'Authored self-contained vectorized derivations paired with analytical gradient checks and convergence visualizations.',
    architecture:
      'Modular NumPy tensor ops mirror modern deep-learning primitives—layer norm, AdamW momentum, and multi-head scaled dot-product attention—tested against TensorFlow references.',
    highlights: [
      'Implemented backpropagation, normalization layers, and scaled dot-product attention in NumPy.',
      'Benchmarked convergence behavior across learning-rate schedules and regularizers.',
      'Documented step-by-step notebooks to support emerging Nigerian AI engineers.',
    ],
    stack: ['Python', 'NumPy', 'TensorFlow', 'Jupyter'],
    engineeringChoices: [
      {
        name: 'Vectorized NumPy Ops',
        role: 'Exposes explicit Jacobian and tensor broadcast shapes at every layer',
      },
      {
        name: 'Finite-Difference Checks',
        role: 'Automated numerical gradient verification catches subtle backward-pass bugs early',
      },
      {
        name: 'TensorFlow Reference Parity',
        role: 'Cross-validates loss trajectories and weight norms against production autograd',
      },
      {
        name: 'Structured Research Notebooks',
        role: 'Annotated mathematical derivations built for peer study and teaching sessions',
      },
    ],
    repoUrl: 'https://github.com/OfficialDiLi',
    visual: 'ml',
  },
]

const FILTER_OPTIONS: readonly { value: FilterKey; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ai', label: 'AI & NLP' },
  { value: 'agritech', label: 'AgriTech' },
  { value: 'systems', label: 'Systems' },
]

export function ProjectsSection() {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [activeCaseStudy, setActiveCaseStudy] = useState<ActiveCaseStudyState | null>(null)
  const [isWebGLReady, setIsWebGLReady] = useState(false)
  const [isInView, setIsInView] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const slotsRef = useRef<Map<string, HTMLElement>>(new Map())
  const hasFilteredRef = useRef(false)

  const visibleProjects = useMemo(
    () => (filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  )

  const webglItems = useMemo(
    () => visibleProjects.map((project) => ({ id: project.id, visual: project.visual })),
    [visibleProjects]
  )

  const registerSlot = useCallback((id: string, el: HTMLElement | null) => {
    if (el) {
      slotsRef.current.set(id, el)
    } else {
      slotsRef.current.delete(id)
    }
  }, [])

  const handleInspect = useCallback(
    (project: ProjectItem, sourceEl: HTMLElement | null, triggerEl: HTMLElement | null) => {
      const imageSrc = getProjectSchematicDataUrl(project.visual)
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

  const handleWebGLReady = useCallback(() => {
    setIsWebGLReady(true)
  }, [])

  // Gate WebGL render loop cleanly on stage visibility
  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          setIsInView(entry.isIntersecting)
        }
      },
      { rootMargin: '160px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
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

        const cleanupParallax = registerParallaxOrbs(sectionRef.current)

        return () => {
          cleanupParallax()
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
        gsap.from('.project-card-wrap', {
          y: 14,
          opacity: 0,
          duration: 0.35,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        })

        const splits = splitHeadingReveal('.project-card-heading', {
          mode: 'words',
          stagger: 0.025,
          duration: 0.36,
        })
        scrambleBodyReveal('.project-card-scramble', { staggerDelay: 0.05 })

        return () => {
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: gridRef, dependencies: [filter] }
  )

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative isolate overflow-hidden border-t border-[#022c22]/10 bg-[#f4efe3] py-24 text-[#022c22]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span data-parallax-speed="0.88" className="absolute -top-24 right-[10%] size-80 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16)_0%,transparent_70%)]" />
        <span data-parallax-speed="1.1" className="absolute -bottom-24 left-[8%] size-96 rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.26)_0%,transparent_70%)]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="projects-header flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
              Selected Work
            </p>
            <h2
              ref={headingRef}
              className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Projects &amp; Research Builds
            </h2>
            <p className="projects-lead-scramble mt-3 text-base leading-relaxed text-[#022c22]/80">
              Applied engineering and computational prototypes across indigenous language modeling,
              precision agriculture, and resilient web systems.
            </p>
          </div>

          <GlassTabs<FilterKey>
            aria-label="Filter projects by domain"
            size="md"
            value={filter}
            onValueChange={(next) => {
              hasFilteredRef.current = true
              setFilter(next)
            }}
            options={FILTER_OPTIONS}
            highlightClassName="bg-[#c8b273]"
            className="bg-[#f9f7f1]/95 border border-[#022c22]/10 shadow-sm self-start md:self-auto"
          />
        </div>

        {/* Relative Stage holding the Card Grid and synchronized WebGL Shader Overlay */}
        <div ref={stageRef} className="relative mt-12">
          <ProjectsWebGLOverlay
            stageRef={stageRef}
            slotsRef={slotsRef}
            hiddenProjectId={activeCaseStudy?.project.id ?? null}
            items={webglItems}
            isInView={isInView}
            onReady={handleWebGLReady}
          />

          <div ref={gridRef} className="relative z-[10] grid gap-6 md:grid-cols-2">
            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onInspect={handleInspect}
                registerSlot={registerSlot}
                isWebGLReady={isWebGLReady}
              />
            ))}
          </div>
        </div>
      </div>

      <ProjectCaseStudyOverlay
        activeCaseStudy={activeCaseStudy}
        onClose={handleCloseCaseStudy}
      />
    </section>
  )
}
