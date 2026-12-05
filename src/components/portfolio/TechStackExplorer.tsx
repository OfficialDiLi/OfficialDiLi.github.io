'use client'

import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass'

type CategoryKey = 'all' | 'languages' | 'ai' | 'web' | 'tools'

type TechItem = {
  name: string
  category: Exclude<CategoryKey, 'all'>
  categoryLabel: string
  iconUrl: string
  initials: string
}

const TECH_ITEMS: TechItem[] = [
  // Languages & Core
  { name: 'Python', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=python', initials: 'Py' },
  { name: 'Go', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=go', initials: 'Go' },
  { name: 'Node.js', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=nodejs', initials: 'JS' },
  { name: 'Bash', category: 'languages', categoryLabel: 'Languages & Core', iconUrl: 'https://skillicons.dev/icons?i=bash', initials: 'Sh' },

  // AI/ML & Data Science
  { name: 'TensorFlow', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://skillicons.dev/icons?i=tensorflow', initials: 'TF' },
  { name: 'PyTorch', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://skillicons.dev/icons?i=pytorch', initials: 'PT' },
  { name: 'Keras', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=keras', initials: 'Ke' },
  { name: 'HuggingFace', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=huggingface', initials: 'HF' },
  { name: 'Pandas', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=pandas-dark', initials: 'Pd' },
  { name: 'NumPy', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=numpy-dark', initials: 'Np' },
  { name: 'Scikit-Learn', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://skillicons.dev/icons?i=sklearn', initials: 'SK' },
  { name: 'OpenCV', category: 'ai', categoryLabel: 'AI/ML & Data Science', iconUrl: 'https://i.icoziv.workers.dev/icons?i=opencv-dark', initials: 'CV' },

  // Web & APIs
  { name: 'FastAPI', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=fastapi', initials: 'FA' },
  { name: 'Flask', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=flask', initials: 'Fl' },
  { name: 'Django', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=django', initials: 'Dj' },
  { name: 'HTMX', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://skillicons.dev/icons?i=htmx', initials: 'HX' },
  { name: 'Streamlit', category: 'web', categoryLabel: 'Web & APIs', iconUrl: 'https://i.icoziv.workers.dev/icons?i=streamlit-dark', initials: 'St' },

  // Tools, Data & Cloud
  { name: 'Git', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=git', initials: 'Gt' },
  { name: 'GitHub', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=github', initials: 'GH' },
  { name: 'Docker', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=docker', initials: 'Dk' },
  { name: 'Linux', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=linux', initials: 'Lx' },
  { name: 'VS Code', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=vscode', initials: 'VS' },
  { name: 'Jenkins', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=jenkins', initials: 'Jk' },
  { name: 'PostgreSQL', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=postgres', initials: 'PG' },
  { name: 'MongoDB', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=mongodb', initials: 'MG' },
  { name: 'AWS', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=aws', initials: 'AW' },
  { name: 'GCP', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://skillicons.dev/icons?i=gcp', initials: 'GC' },
  { name: 'Kaggle', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://i.icoziv.workers.dev/icons?i=kaggle', initials: 'Kg' },
  { name: 'Jupyter', category: 'tools', categoryLabel: 'Tools & Cloud', iconUrl: 'https://i.icoziv.workers.dev/icons?i=jupiter-dark', initials: 'Jp' },
]

function TechIconTile({ item }: { item: TechItem }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="group flex flex-col items-center gap-3 rounded-2xl border border-[#022c22]/10 bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#c8b273]">
      {!failed ? (
        <img
          src={item.iconUrl}
          alt={item.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-12 w-12 object-contain transition-transform duration-200 group-hover:scale-110 sm:h-14 sm:w-14"
        />
      ) : (
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#022c22] font-mono text-sm font-bold text-[#c8b273] sm:h-14 sm:w-14">
          {item.initials}
        </span>
      )}
      <span className="text-center text-xs font-semibold text-[#022c22] sm:text-sm">
        {item.name}
      </span>
    </div>
  )
}

export function TechStackExplorer() {
  const [category, setCategory] = useState<CategoryKey>('all')

  const visibleItems =
    category === 'all'
      ? TECH_ITEMS
      : TECH_ITEMS.filter((item) => item.category === category)

  return (
    <main className="min-h-screen bg-[#f9f7f1] text-[#022c22]">
      {/* Header Banner */}
      <section className="relative isolate overflow-hidden bg-[#022c22] py-16 text-[#f9f7f1] sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span className="absolute -top-16 left-[12%] size-72 rounded-full bg-[#c8b273]/30 blur-3xl" />
          <span className="absolute -bottom-20 right-[10%] size-80 rounded-full bg-[#10b981]/30 blur-3xl" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                Tools &amp; Infrastructure
              </p>
              <h1 className="mt-3 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
                Tech Stack
              </h1>
              <p className="mt-3 max-w-2xl text-base text-[#f9f7f1]/80 sm:text-lg">
                The languages, machine learning frameworks, APIs, and cloud platforms powering my
                research and engineering work.
              </p>
            </div>

            <GlassButton
              asChild
              size="lg"
              tint={0.35}
              className="text-[#f9f7f1] font-semibold whitespace-nowrap shrink-0"
              icon={<HugeiconsIcon icon={ArrowLeft02Icon} />}
              iconPosition="start"
            >
              <a href="/">Back to Home</a>
            </GlassButton>
          </div>
        </div>
      </section>

      {/* Filter & Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="overflow-x-auto max-w-full pb-1">
            <GlassTabs
              aria-label="Filter tech stack by category"
              size="lg"
              value={category}
              onValueChange={(v) => setCategory(v as CategoryKey)}
              highlightClassName="bg-white"
              options={[
                { value: 'all', label: 'All' },
                { value: 'languages', label: 'Languages' },
                { value: 'ai', label: 'AI & ML' },
                { value: 'web', label: 'Web & APIs' },
                { value: 'tools', label: 'Tools & Cloud' },
              ]}
            />
          </div>

          <p className="font-mono text-xs font-medium tabular-nums text-[#064e3b]">
            {visibleItems.length} {visibleItems.length === 1 ? 'technology' : 'technologies'}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {visibleItems.map((item) => (
            <TechIconTile key={item.name} item={item} />
          ))}
        </div>

        {/* Always Learning Footer Card over subtle emerald/gold backdrop */}
        <div className="relative isolate mt-16 overflow-hidden rounded-3xl bg-[#022c22] p-8 sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <span className="absolute -top-12 left-12 size-56 rounded-full bg-[#10b981]/35 blur-2xl" />
            <span className="absolute -bottom-14 right-12 size-56 rounded-full bg-[#c8b273]/30 blur-2xl" />
          </div>
          <GlassCard tint={0.52} blur={4} className="rounded-2xl p-6 text-center text-[#f9f7f1] sm:p-8">
            <h2 className="text-2xl font-bold text-[#c8b273]">Always Learning</h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#f9f7f1]/85">
              This stack continues to evolve as research challenges grow. Each tool represents a
              step toward building impactful solutions for Africa and beyond.
            </p>
          </GlassCard>
        </div>
      </section>
    </main>
  )
}
