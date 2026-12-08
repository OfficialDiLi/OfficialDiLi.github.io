'use client'

import { useCallback, useRef } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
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
      <defs>
        <radialGradient id={`glow-${visual}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#c8b273" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#022c22" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="300" fill="#022c22" />
      <rect width="480" height="300" fill={`url(#glow-${visual})`} />

      <g stroke="#f9f7f1" strokeOpacity="0.06" strokeWidth="1">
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
            fill="#f9f7f1"
            fillOpacity="0.06"
            stroke="#f9f7f1"
            strokeOpacity="0.28"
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
              <circle cx={cx} cy={cy} r="18" fill="#043d30" stroke="#c8b273" strokeOpacity="0.65" strokeWidth="1.5" />
              <circle cx={cx} cy={cy} r="4.5" fill="#f9f7f1" />
            </g>
          ))}
        </g>
      )}

      {visual === 'agritech' && (
        <g>
          <path d="M90 210C140 160 190 175 240 135C290 95 340 110 390 75" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
          <path d="M90 235C150 195 200 205 250 170C300 135 345 145 390 118" stroke="#c8b273" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="5 5" />
          <rect x="148" y="88" width="184" height="124" rx="16" stroke="#f9f7f1" strokeOpacity="0.22" strokeWidth="1.5" />
          <circle cx="240" cy="135" r="24" fill="#10b981" fillOpacity="0.18" stroke="#c8b273" strokeWidth="1.5" />
          <circle cx="240" cy="135" r="5" fill="#c8b273" />
        </g>
      )}

      {visual === 'ml' && (
        <g>
          <ellipse cx="240" cy="150" rx="132" ry="74" stroke="#f9f7f1" strokeOpacity="0.18" strokeWidth="1.25" />
          <ellipse cx="240" cy="150" rx="92" ry="50" stroke="#10b981" strokeOpacity="0.6" strokeWidth="1.5" />
          <ellipse cx="240" cy="150" rx="50" ry="26" stroke="#c8b273" strokeWidth="1.75" />
          <path d="M148 92L198 124L240 150" stroke="#c8b273" strokeWidth="2" strokeLinecap="round" />
          <circle cx="148" cy="92" r="5" fill="#f9f7f1" />
          <circle cx="198" cy="124" r="5" fill="#10b981" />
          <circle cx="240" cy="150" r="6" fill="#c8b273" />
        </g>
      )}
    </svg>
  )
}

export function ProjectCard({
  project,
  onInspect,
  registerSlot,
  isWebGLReady,
}: {
  project: ProjectItem
  onInspect: (
    project: ProjectItem,
    sourceEl: HTMLElement | null,
    triggerEl: HTMLElement | null
  ) => void
  registerSlot: (id: string, el: HTMLElement | null) => void
  isWebGLReady: boolean
}) {
  const slotElRef = useRef<HTMLButtonElement | null>(null)

  const handleSlotRef = useCallback(
    (node: HTMLButtonElement | null) => {
      slotElRef.current = node
      registerSlot(project.id, node)
    },
    [project.id, registerSlot]
  )

  return (
    <div className="project-card-wrap h-full">
      <GlassCard
        tint={0}
        blur={3}
        optics={{
          borderColor: '#022c22',
          borderAlpha: 0.14,
          outlineColor: '#ffffff',
          outlineAlpha: 0.5,
        }}
        className="flex h-full flex-col justify-between rounded-3xl border-[#022c22]/15 p-5 text-[#022c22] sm:p-6 transition-transform duration-200 hover:-translate-y-1"
      >
        <div>
          <button
            ref={handleSlotRef}
            type="button"
            onClick={(e) => onInspect(project, slotElRef.current, e.currentTarget)}
            aria-label={`Open ${project.title} case study`}
            className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#022c22] text-left focus-visible:outline-2 focus-visible:outline-[#c8b273]"
          >
            <div
              className={`h-full w-full transition-opacity duration-300 ${
                isWebGLReady ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <ProjectVisualSvg visual={project.visual} />
            </div>
          </button>

          {/* Clean unboxed metadata row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tabular-nums text-[#064e3b]">
            <span className="font-semibold">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span>{project.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>

          <h3 className="project-card-heading mt-2.5 text-xl font-bold tracking-tight text-[#022c22]">
            {project.title}
          </h3>

          <p className="project-card-scramble mt-2 text-sm leading-relaxed text-[#022c22]/80">
            {project.summary}
          </p>

          <p className="mt-4 border-t border-[#022c22]/10 pt-3 font-mono text-xs text-[#022c22]/65">
            {project.stack.join(' · ')}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <GlassButton
            type="button"
            size="md"
            material="tinted"
            className="bg-[#022c22] text-[#f9f7f1] font-semibold whitespace-nowrap shrink-0"
            icon={<HugeiconsIcon icon={ArrowRight02Icon} />}
            onClick={(e) => onInspect(project, slotElRef.current, e.currentTarget)}
          >
            Inspect Project
          </GlassButton>

          <GlassButton
            asChild
            size="md"
            tint={0.28}
            className="font-semibold text-[#022c22] whitespace-nowrap shrink-0"
            icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
          >
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  )
}
