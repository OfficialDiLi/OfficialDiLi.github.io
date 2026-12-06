'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon, GithubIcon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassCard } from '@/components/liquid-glass'

export interface ProjectCardProps {
  slug?: string
  index?: string
  title: string
  description: string
  category: string
  status?: string
  tags?: string[]
  repoUrl?: string
  demoUrl?: string
  highlight?: boolean
}

export function ProjectCard({
  slug,
  index,
  title,
  description,
  category,
  status,
  tags = [],
  repoUrl,
  demoUrl,
  highlight = false,
}: ProjectCardProps) {
  const detailHref = slug ? `/projects/${slug}` : undefined

  return (
    <GlassCard
      tint={highlight ? 0.88 : 0.78}
      className={`group relative flex h-full flex-col justify-between p-6 sm:p-7 transition-transform duration-200 ${
        detailHref ? 'hover:-translate-y-0.5' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {index && (
              <span className="font-mono text-xs font-semibold tracking-wider text-[#064e3b]">
                {index}
              </span>
            )}
            <span className="text-xs font-semibold tracking-[0.14em] text-[#064e3b] uppercase">
              {category}
            </span>
          </div>

          {status && (
            <span className="rounded-full border border-[#022c22]/15 bg-[#022c22]/5 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#022c22]/80">
              {status}
            </span>
          )}
        </div>

        <h3 className="mt-4 text-xl font-bold tracking-tight text-[#022c22]">
          {detailHref ? (
            <a
              href={detailHref}
              className="inline-flex items-center gap-1.5 transition-colors group-hover:text-[#064e3b] focus-visible:outline-none after:absolute after:inset-0 after:rounded-[inherit]"
            >
              <span>{title}</span>
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                className="size-4 shrink-0 opacity-60 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100"
              />
            </a>
          ) : (
            title
          )}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#022c22]/75 sm:text-base">
          {description}
        </p>

        {tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-[#022c22]/12 bg-[#f9f7f1]/80 px-3 py-1 font-mono text-xs font-medium text-[#022c22]/80"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>

      {(detailHref || repoUrl || demoUrl) && (
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#022c22]/10 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            {demoUrl && (
              <GlassButton
                asChild
                size="sm"
                material="tinted"
                className="bg-[#022c22] text-[#f9f7f1] font-semibold whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
              >
                <a href={demoUrl} target="_blank" rel="noopener noreferrer">
                  Live Demo
                </a>
              </GlassButton>
            )}

            {repoUrl && (
              <GlassButton
                asChild
                size="sm"
                tint={0.45}
                className="font-semibold text-[#022c22] whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={GithubIcon} />}
              >
                <a href={repoUrl} target="_blank" rel="noopener noreferrer">
                  Source
                </a>
              </GlassButton>
            )}
          </div>

          {detailHref && (
            <span className="pointer-events-none font-mono text-xs font-medium text-[#064e3b] transition-transform duration-200 group-hover:translate-x-0.5">
              View Details →
            </span>
          )}
        </div>
      )}
    </GlassCard>
  )
}
