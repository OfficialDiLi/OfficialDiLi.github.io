'use client'

import { useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassSurfaceProvider, GlassTabs } from '@/components/liquid-glass'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'

type CategoryKey = 'all' | 'languages' | 'ai' | 'web' | 'tools'

type TechItem = {
  name: string
  category: Exclude<CategoryKey, 'all'>
  categoryLabel: string
  iconUrl: string
  initials: string
  lightPlate?: boolean
}

const CATEGORY_ORDER: readonly { key: Exclude<CategoryKey, 'all'>; label: string }[] = [
  { key: 'languages', label: 'Languages & Core' },
  { key: 'ai', label: 'AI/ML & Data Science' },
  { key: 'web', label: 'Web & APIs' },
  { key: 'tools', label: 'Tools & Cloud' },
]

const TECH_ITEMS: TechItem[] = [
  // Languages & Core
  { name: 'Python', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=python', initials: 'Py' },
  { name: 'Go', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=go', initials: 'Go' },
  { name: 'Node.js', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=nodejs', initials: 'JS' },
  { name: 'Bash', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=bash', initials: 'Sh', lightPlate: true },

  // AI/ML & Data Science
  { name: 'TensorFlow', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://skillicons.dev/icons?i=tensorflow', initials: 'TF' },
  { name: 'PyTorch', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://skillicons.dev/icons?i=pytorch', initials: 'PT' },
  { name: 'Keras', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=keras', initials: 'Ke' },
  { name: 'HuggingFace', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=huggingface', initials: 'HF' },
  { name: 'Pandas', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=pandas-dark', initials: 'Pd', lightPlate: true },
  { name: 'NumPy', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=numpy-dark', initials: 'Np', lightPlate: true },
  { name: 'Scikit-Learn', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://skillicons.dev/icons?i=sklearn', initials: 'SK', lightPlate: true },
  { name: 'OpenCV', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=opencv-dark', initials: 'CV', lightPlate: true },

  // Web & APIs
  { name: 'FastAPI', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=fastapi', initials: 'FA' },
  { name: 'Flask', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=flask', initials: 'Fl', lightPlate: true },
  { name: 'Django', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=django', initials: 'Dj' },
  { name: 'HTMX', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=htmx', initials: 'HX', lightPlate: true },
  { name: 'Streamlit', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://i.icoziv.workers.dev/icons?i=streamlit-dark', initials: 'St', lightPlate: true },

  // Tools, Data & Cloud
  { name: 'Git', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=git', initials: 'Gt' },
  { name: 'GitHub', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=github', initials: 'GH', lightPlate: true },
  { name: 'Docker', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=docker', initials: 'Dk' },
  { name: 'Linux', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=linux', initials: 'Lx' },
  { name: 'VS Code', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=vscode', initials: 'VS' },
  { name: 'Jenkins', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=jenkins', initials: 'Jk' },
  { name: 'PostgreSQL', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=postgres', initials: 'PG' },
  { name: 'MongoDB', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=mongodb', initials: 'MG' },
  { name: 'AWS', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=aws', initials: 'AW' },
  { name: 'GCP', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=gcp', initials: 'GC' },
  { name: 'Kaggle', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://i.icoziv.workers.dev/icons?i=kaggle', initials: 'Kg' },
  { name: 'Jupyter', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://i.icoziv.workers.dev/icons?i=jupiter-dark', initials: 'Jp', lightPlate: true },
]

function TechIconTile({ item }: { item: TechItem }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="tech-tile group flex flex-col items-center gap-3 rounded-2xl border border-white/[0.10] bg-[#06241b]/88 p-5 text-[#f5f2ea] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#c8b273]/40 hover:bg-[#0a3125]/92">
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
          item.lightPlate ? 'bg-[#f5f2ea]/95 p-2' : ''
        }`}
      >
        {!failed ? (
          <img
            src={item.iconUrl}
            alt={item.name}
            width={48}
            height={48}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-lg bg-[#031510] font-mono text-sm font-bold text-[#c8b273]">
            {item.initials}
          </span>
        )}
      </div>
      <span className="text-center text-xs font-semibold text-[#f5f2ea] sm:text-sm">
        {item.name}
      </span>
    </div>
  )
}

export function TechStackExplorer() {
  const [category, setCategory] = useState<CategoryKey>('all')
  const mainRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const learningHeadingRef = useRef<HTMLHeadingElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const prevCountRef = useRef<number>(TECH_ITEMS.length)

  const visibleItems =
    category === 'all'
      ? TECH_ITEMS
      : TECH_ITEMS.filter((item) => item.category === category)

  const tabOptions = useMemo(
    () =>
      (
        [
          { value: 'all', label: 'All' },
          { value: 'languages', label: 'Languages' },
          { value: 'ai', label: 'AI & ML' },
          { value: 'web', label: 'Web & APIs' },
          { value: 'tools', label: 'Tools & Cloud' },
        ] as const
      ).map((option) => {
        const selected = option.value === category
        return {
          value: option.value,
          'aria-label': option.label,
          label: (
            <span
              className={`whitespace-nowrap transition-colors duration-200 ${
                selected
                  ? 'font-semibold text-[#031510]'
                  : 'text-[#a9bbb3] hover:text-[#f5f2ea]'
              }`}
            >
              {option.label}
            </span>
          ),
        }
      }),
    [category]
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        const splits: SplitText[] = []

        if (headingRef.current) {
          splits.push(
            ...splitHeadingReveal(headingRef.current, {
              mode: 'chars',
              duration: 0.45,
              stagger: 0.02,
              fade: false,
            })
          )
        }

        if (learningHeadingRef.current) {
          splits.push(
            ...splitHeadingReveal(learningHeadingRef.current, {
              mode: 'words',
              trigger: '.learning-card-wrap',
              start: 'top 86%',
            })
          )
        }

        scrambleBodyReveal('.stack-body-scramble', { trigger: 'self', delay: 0.1 })
        scrambleBodyReveal('.learning-body-scramble', { trigger: 'self' })

        gsap.from('.stack-header-reveal', {
          y: 10,
          duration: 0.4,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform',
        })

        return () => splits.forEach((s) => s.revert())
      })
    },
    { scope: mainRef }
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.fromTo(
          '.tech-tile',
          { y: 14, scale: 0.97, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.34,
            stagger: { amount: 0.24, from: 'start' },
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        )

        if (countRef.current) {
          const counter = { val: prevCountRef.current }
          gsap.to(counter, {
            val: visibleItems.length,
            duration: 0.32,
            ease: 'power2.out',
            onUpdate: () => {
              if (countRef.current) {
                countRef.current.textContent = String(Math.round(counter.val))
              }
            },
          })
          prevCountRef.current = visibleItems.length
        }
      })
    },
    { scope: mainRef, dependencies: [category] }
  )

  return (
    <GlassSurfaceProvider surface="hybrid">
      <main ref={mainRef} className="min-h-screen text-[#f5f2ea]">
        {/* Header cleared for fixed floating Navbar */}
        <section className="relative isolate overflow-hidden border-b border-white/[0.08] pt-28 pb-12 sm:pt-32 sm:pb-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p className="stack-header-reveal font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                  Tools &amp; Infrastructure
                </p>
                <h1
                  ref={headingRef}
                  className="mt-3 text-balance text-4xl font-bold tracking-tight text-[#f5f2ea] sm:text-5xl"
                >
                  Tech Stack
                </h1>
                <p className="stack-body-scramble mt-3 max-w-2xl text-base text-[#a9bbb3] sm:text-lg">
                  The languages, machine learning frameworks, APIs, and cloud platforms powering my
                  research and engineering work.
                </p>
              </div>

              <div className="stack-header-reveal">
                <GlassButton
                  asChild
                  size="lg"
                  surface="hybrid"
                  className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
                  icon={<HugeiconsIcon icon={ArrowLeft02Icon} />}
                  iconPosition="start"
                >
                  <a href="/">Back to Home</a>
                </GlassButton>
              </div>
            </div>
          </div>
        </section>

        {/* Filter & Matte Bento Tile Grid */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="-mx-2 -my-3 max-w-full overflow-x-auto px-2 py-3 sm:m-0 sm:overflow-visible sm:p-0">
              <GlassTabs<CategoryKey>
                aria-label="Filter tech stack by category"
                size="md"
                surface="hybrid"
                value={category}
                onValueChange={setCategory}
                highlightClassName="bg-[#c8b273]"
                className="bg-[#06241b]/80"
                options={tabOptions}
              />
            </div>

            <p className="shrink-0 font-mono text-xs font-medium tabular-nums text-[#c8b273]">
              <span ref={countRef}>{visibleItems.length}</span>{' '}
              {visibleItems.length === 1 ? 'technology' : 'technologies'}
            </p>
          </div>

          {category === 'all' ? (
            <div className="mt-10 space-y-12">
              {CATEGORY_ORDER.map((group) => {
                const items = TECH_ITEMS.filter((i) => i.category === group.key)
                return (
                  <div key={group.key}>
                    <div className="mb-4 flex items-baseline justify-between border-b border-white/[0.08] pb-3">
                      <h2 className="text-lg font-semibold tracking-tight text-[#f5f2ea]">
                        {group.label}
                      </h2>
                      <span className="font-mono text-xs tabular-nums text-[#a9bbb3]">
                        {String(items.length).padStart(2, '0')} tools
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                      {items.map((item) => (
                        <TechIconTile key={item.name} item={item} />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {visibleItems.map((item) => (
                <TechIconTile key={item.name} item={item} />
              ))}
            </div>
          )}

          {/* Always Learning matte Bento footer card */}
          <div className="learning-card-wrap mt-16 rounded-3xl border border-[#c8b273]/25 bg-[#06241b]/88 px-6 py-10 text-center backdrop-blur-[2px] sm:px-10 sm:py-12">
            <h2 ref={learningHeadingRef} className="text-2xl font-bold text-[#c8b273]">
              Always Learning
            </h2>
            <p className="learning-body-scramble mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#a9bbb3]">
              This stack continues to evolve as research challenges grow. Each tool represents a
              step toward building impactful solutions for Africa and beyond.
            </p>
          </div>
        </section>
      </main>
    </GlassSurfaceProvider>
  )
}
