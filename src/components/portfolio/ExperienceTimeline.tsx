'use client'

import { useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon, File02Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassSurfaceProvider, GlassTabs } from '@/components/liquid-glass'
import { MILESTONES, type MilestoneKind } from '@/data/profile'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'

type TimelineFilter = 'all' | MilestoneKind

const TIMELINE_TABS: readonly { value: TimelineFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'community', label: 'Community' },
  { value: 'education', label: 'Education' },
]

export function ExperienceTimeline() {
  const [filter, setFilter] = useState<TimelineFilter>('all')
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const hasFilteredRef = useRef(false)

  const visibleItems = useMemo(
    () => (filter === 'all' ? MILESTONES : MILESTONES.filter((item) => item.kind === filter)),
    [filter]
  )

  const styledTabs = useMemo(
    () =>
      TIMELINE_TABS.map((opt) => ({
        value: opt.value,
        label: (
          <span
            className={`whitespace-nowrap transition-colors ${
              filter === opt.value
                ? 'font-semibold text-[#031510]'
                : 'text-[#a9bbb3] hover:text-[#f5f2ea]'
            }`}
          >
            {opt.label}
          </span>
        ),
      })),
    [filter]
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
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

        const cancelLead = scrambleBodyReveal('.timeline-lead-scramble', { trigger: 'self' })

        gsap.from('.timeline-entry', {
          y: 16,
          opacity: 0,
          duration: 0.44,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 85%',
            once: true,
          },
        })

        return () => {
          cancelLead()
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: sectionRef }
  )

  useGSAP(
    () => {
      if (!hasFilteredRef.current || !listRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.from('.timeline-entry', {
          y: 12,
          opacity: 0,
          duration: 0.32,
          stagger: 0.045,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        })
      })
    },
    { scope: listRef, dependencies: [filter] }
  )

  return (
    <GlassSurfaceProvider surface="hybrid">
      <section
        ref={sectionRef}
        id="experience"
        className="relative isolate overflow-hidden border-t border-white/[0.08] py-20 text-[#f5f2ea] sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                Background &amp; Track Record
              </p>
              <h2
                ref={headingRef}
                className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
              >
                Experience &amp; Education Timeline
              </h2>
              <p className="timeline-lead-scramble mt-3 text-base leading-relaxed text-[#a9bbb3]">
                Verified engineering releases, community initiatives, and open-source milestones
                leading to DiLi.
              </p>
            </div>

            <div className="-mx-2 -my-3 max-w-full self-start overflow-x-auto px-2 py-3 sm:m-0 sm:overflow-visible sm:p-0 md:self-auto">
              <GlassTabs<TimelineFilter>
                aria-label="Filter timeline entries"
                size="md"
                surface="hybrid"
                value={filter}
                onValueChange={(next) => {
                  hasFilteredRef.current = true
                  setFilter(next)
                }}
                options={styledTabs}
                highlightClassName="bg-[#c8b273]"
                className="bg-[#06241b]/80"
              />
            </div>
          </div>

          <div
            ref={listRef}
            className="mt-12 rounded-3xl border border-white/[0.10] bg-[#06241b]/88 px-6 py-2 backdrop-blur-[2px] sm:px-8"
          >
            <div className="divide-y divide-white/[0.08]">
              {visibleItems.map((item) => (
                <article
                  key={item.id}
                  className={`timeline-entry grid gap-4 py-7 md:grid-cols-12 md:gap-8 ${
                    item.isPlaceholder ? 'opacity-85' : ''
                  }`}
                >
                  <div className="md:col-span-3">
                    <p className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                      {item.period}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#a9bbb3]">
                      {item.kindLabel}
                      {item.isPlaceholder ? ' · Editable Slot' : ''}
                    </p>
                  </div>

                  <div className="md:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-[#f5f2ea] sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-[#c8b273]/90">{item.organization}</p>
                      </div>

                      {item.link && (
                        <a
                          href={item.link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-xs text-[#a9bbb3] transition-colors hover:text-[#c8b273]"
                        >
                          <span>{item.link.label}</span>
                          <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} />
                        </a>
                      )}
                    </div>

                    <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[#a9bbb3]">
                      {item.summary}
                    </p>

                    <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#f5f2ea]/80">
                      {item.highlights.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2">
                          <span aria-hidden="true" className="mt-[0.45em] h-1 w-1 shrink-0 rounded-full bg-[#c8b273]" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#a9bbb3]">
              Need a printable summary of projects, stack, and milestones?
            </p>
            <GlassButton
              asChild
              size="md"
              material="tinted"
              className="bg-[#c8b273] font-semibold text-[#031510] whitespace-nowrap shrink-0"
              icon={<HugeiconsIcon icon={File02Icon} />}
            >
              <a href="/cv">Open Printable CV</a>
            </GlassButton>
          </div>
        </div>
      </section>
    </GlassSurfaceProvider>
  )
}
