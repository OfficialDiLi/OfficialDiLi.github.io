'use client'

import { useCallback, useRef } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import type { ProjectVisualKind } from './projectSchematics'

export type ProjectCategory = 'ai' | 'agritech' | 'systems'

export type ProjectEngineeringChoice = {
  name: string
  role: string
}

export type ProjectItem = {
  id: string
  index: string
  title: string
  category: ProjectCategory
  categoryLabel: string
  year: string
  role: string
  scope: string
  tagline: string
  summary: string
  description: string
  problem: string
  solution: string
  architecture: string
  highlights: string[]
  stack: string[]
  engineeringChoices: ProjectEngineeringChoice[]
  repoUrl: string
  liveUrl?: string
  previewImage?: string
  visual: ProjectVisualKind
}

function ProjectVisualSvg({ visual }: { visual: ProjectVisualKind }) {
  return (
    <svg
      viewBox="0 0 480 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
    >
      <rect width="480" height="300" fill="#031510" />

      <g stroke="#f5f2ea" strokeOpacity="0.06" strokeWidth="1">
        <path d="M0 75H480M0 150H480M0 225H480" />
        <path d="M120 0V300M240 0V300M360 0V300" />
      </g>

      {visual === 'optics' && (
        <g>
          <circle cx="240" cy="150" r="88" stroke="#c8b273" strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="240" cy="150" r="56" stroke="#10b981" strokeOpacity="0.7" strokeWidth="1.5" />
          <rect
            x="128"
            y="92"
            width="224"
            height="116"
            rx="24"
            fill="#f5f2ea"
            fillOpacity="0.05"
            stroke="#f5f2ea"
            strokeOpacity="0.24"
            strokeWidth="1.5"
          />
          <path d="M164 150H316" stroke="#c8b273" strokeWidth="2" strokeLinecap="round" />
          <circle cx="240" cy="150" r="10" fill="#c8b273" />
        </g>
      )}

      {visual === 'nlp' && (
        <g>
          <path
            d="M110 190C160 110 220 210 270 130C310 70 345 140 375 110"
            stroke="#c8b273"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M110 140C165 180 215 95 270 165C315 220 345 160 375 185"
            stroke="#10b981"
            strokeOpacity="0.8"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {[
            [140, 152],
            [205, 148],
            [270, 148],
            [335, 142],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="18" fill="#06241b" stroke="#c8b273" strokeOpacity="0.65" strokeWidth="1.5" />
              <circle cx={cx} cy={cy} r="4.5" fill="#f5f2ea" />
            </g>
          ))}
        </g>
      )}

      {visual === 'agritech' && (
        <g>
          <path d="M90 210C140 160 190 175 240 135C290 95 340 110 390 75" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
          <path d="M90 235C150 195 200 205 250 170C300 135 345 145 390 118" stroke="#c8b273" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="5 5" />
          <rect x="148" y="88" width="184" height="124" rx="16" stroke="#f5f2ea" strokeOpacity="0.2" strokeWidth="1.5" />
          <circle cx="240" cy="135" r="24" fill="#10b981" fillOpacity="0.18" stroke="#c8b273" strokeWidth="1.5" />
          <circle cx="240" cy="135" r="5" fill="#c8b273" />
        </g>
      )}

      {visual === 'ml' && (
        <g>
          <ellipse cx="240" cy="150" rx="132" ry="74" stroke="#f5f2ea" strokeOpacity="0.16" strokeWidth="1.25" />
          <ellipse cx="240" cy="150" rx="92" ry="50" stroke="#10b981" strokeOpacity="0.6" strokeWidth="1.5" />
          <ellipse cx="240" cy="150" rx="50" ry="26" stroke="#c8b273" strokeWidth="1.75" />
          <path d="M148 92L198 124L240 150" stroke="#c8b273" strokeWidth="2" strokeLinecap="round" />
          <circle cx="148" cy="92" r="5" fill="#f5f2ea" />
          <circle cx="198" cy="124" r="5" fill="#10b981" />
          <circle cx="240" cy="150" r="6" fill="#c8b273" />
        </g>
      )}
    </svg>
  )
}

export function ProjectCard({
  project,
  featured = false,
  className = '',
  onInspect,
}: {
  project: ProjectItem
  featured?: boolean
  className?: string
  onInspect: (
    project: ProjectItem,
    sourceEl: HTMLElement | null,
    triggerEl: HTMLElement | null
  ) => void
}) {
  const slotElRef = useRef<HTMLButtonElement | null>(null)

  const handleSlotRef = useCallback((node: HTMLButtonElement | null) => {
    slotElRef.current = node
  }, [])

  return (
    <div className={`project-card-wrap h-full min-w-0 ${className}`}>
      <article className="flex h-full min-w-0 flex-col justify-between rounded-3xl border border-white/[0.10] bg-[#06241b]/88 p-5 text-[#f5f2ea] backdrop-blur-[2px] transition-colors duration-200 hover:border-[#c8b273]/35 hover:bg-[#0a3125]/92 sm:p-6">
        <div className="min-w-0">
          <button
            ref={handleSlotRef}
            type="button"
            onClick={(e) => onInspect(project, slotElRef.current, e.currentTarget)}
            aria-label={`Open ${project.title} case study`}
            className={`group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-[#c8b273] ${
              project.previewImage
                ? 'border border-white/[0.08] bg-[#070a08]'
                : 'border border-white/[0.06] bg-[#031510]'
            }`}
          >
            {project.previewImage ? (
              <img
                src={project.previewImage}
                alt={`${project.title} preview`}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.025]">
                <ProjectVisualSvg visual={project.visual} />
              </div>
            )}
          </button>

          {/* Clean unboxed metadata row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tabular-nums text-[#c8b273]">
            <span>{project.categoryLabel}</span>
            <span aria-hidden="true" className="text-[#a9bbb3]/50">·</span>
            <span className="text-[#a9bbb3]">{project.year}</span>
          </div>

          <h3
            className={`project-card-heading mt-2.5 font-bold tracking-tight text-[#f5f2ea] ${
              featured ? 'text-2xl sm:text-[1.75rem]' : 'text-xl'
            }`}
          >
            {project.title}
          </h3>

          <p className="project-card-scramble mt-2 max-w-[62ch] text-sm leading-relaxed text-[#a9bbb3]">
            {project.summary}
          </p>

          <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-xs text-[#a9bbb3]/80">
            {project.stack.join(' · ')}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <GlassButton
            type="button"
            size="md"
            material="tinted"
            className="bg-[#c8b273] text-[#031510] font-semibold whitespace-nowrap shrink-0"
            icon={<HugeiconsIcon icon={ArrowRight02Icon} />}
            onClick={(e) => onInspect(project, slotElRef.current, e.currentTarget)}
          >
            Inspect Project
          </GlassButton>

          <GlassButton
            asChild
            size="md"
            surface="hybrid"
            className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
            icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
          >
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </GlassButton>
        </div>
      </article>
    </div>
  )
}
