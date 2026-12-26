'use client'

import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  PrinterIcon,
} from '@hugeicons/core-free-icons'
import { GlassButton, GlassSurfaceProvider } from '@/components/liquid-glass'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import { CV_PROJECTS, MILESTONES, PROFILE, SKILL_GROUPS } from '@/data/profile'

export function CVDocument() {
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      toast.success('Email copied', { description: PROFILE.email })
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Copy unavailable', { description: PROFILE.email })
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <GlassSurfaceProvider surface="hybrid">
      <div className="cv-page relative z-10 min-h-screen px-4 pt-28 pb-20 text-[#f5f2ea] sm:px-6 sm:pt-32 lg:px-8 print:bg-white print:p-0 print:text-[#111815]">
        {mounted && (
          <div className="print:hidden">
            <GlassToaster side="bottom" align="end" />
          </div>
        )}

        <div className="mx-auto max-w-4xl">
          {/* Interactive action bar (hidden in PDF print) */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <GlassButton
              asChild
              size="md"
              surface="hybrid"
              className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
              icon={<HugeiconsIcon icon={ArrowLeft02Icon} />}
            >
              <a href="/">Back to Portfolio</a>
            </GlassButton>

            <div className="flex flex-wrap items-center gap-3">
              <GlassButton
                type="button"
                size="md"
                surface="hybrid"
                className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={copied ? CheckmarkCircle02Icon : Copy01Icon} />}
                onClick={handleCopyEmail}
              >
                {copied ? 'Email Copied' : 'Copy Email'}
              </GlassButton>

              <GlassButton
                type="button"
                size="md"
                material="tinted"
                className="bg-[#c8b273] font-semibold text-[#031510] whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={PrinterIcon} />}
                onClick={handlePrint}
              >
                Print / Save PDF
              </GlassButton>
            </div>
          </div>

          {/* Printable Resume Sheet */}
          <article className="cv-sheet rounded-3xl border border-white/[0.10] bg-[#06241b]/92 p-7 backdrop-blur-[2px] sm:p-11 print:rounded-none print:border-0 print:bg-white print:p-0 print:backdrop-blur-none">
            {/* Header */}
            <header className="border-b border-white/[0.10] pb-7 print:border-[#d1d5d2] print:pb-5">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl print:text-[#0b1713]">
                    {PROFILE.fullName}{' '}
                    <span className="font-serif font-normal italic text-[#c8b273] print:text-[#33483f]">
                      (OfficialDiLi)
                    </span>
                  </h1>
                  <p className="mt-2 text-base font-medium text-[#c8b273] print:text-[#2a4a3d]">
                    {PROFILE.headline}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#a9bbb3] print:text-[#4b5563]">
                    {PROFILE.location} · {PROFILE.availability}
                  </p>
                </div>

                <div className="flex flex-col gap-1 font-mono text-xs text-[#a9bbb3] sm:text-right print:text-[#374151]">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="transition-colors hover:text-[#c8b273] print:text-[#111815]"
                  >
                    {PROFILE.email}
                  </a>
                  <a
                    href={PROFILE.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#c8b273] print:text-[#111815]"
                  >
                    OfficialDiLi.github.io
                  </a>
                  {PROFILE.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[#c8b273] print:text-[#111815]"
                    >
                      {social.handle}
                    </a>
                  ))}
                </div>
              </div>

              <p className="mt-5 max-w-[72ch] text-sm leading-relaxed text-[#f5f2ea]/88 print:text-[#1f2937]">
                {PROFILE.summary}
              </p>
            </header>

            {/* Technical Stack */}
            <section className="cv-section border-b border-white/[0.08] py-7 print:border-[#d1d5d2] print:py-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#c8b273] print:text-[#064e3b]">
                Core Technical Stack
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.category}>
                    <h3 className="text-sm font-semibold text-[#f5f2ea] print:text-[#0b1713]">
                      {group.category}
                    </h3>
                    <p className="mt-1 font-mono text-xs leading-relaxed text-[#a9bbb3] print:text-[#374151]">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Selected Projects */}
            <section className="cv-section border-b border-white/[0.08] py-7 print:border-[#d1d5d2] print:py-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#c8b273] print:text-[#064e3b]">
                Selected Engineering Projects
              </h2>
              <div className="mt-4 divide-y divide-white/[0.06] print:divide-[#e5e7eb]">
                {CV_PROJECTS.map((project) => (
                  <div key={project.title} className="cv-item py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="inline text-base font-bold text-[#f5f2ea] print:text-[#0b1713]">
                          {project.title}
                        </h3>
                        <span className="ml-2 text-xs text-[#c8b273] print:text-[#2a4a3d]">
                          {project.role}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#a9bbb3] print:text-[#4b5563]">
                        {project.year}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#a9bbb3] print:text-[#1f2937]">
                      {project.summary}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#a9bbb3]/85 print:text-[#4b5563]">
                      <span>{project.stack.join(' · ')}</span>
                      <div className="flex items-center gap-4">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#c8b273] hover:text-[#e3ad00] print:text-[#064e3b]"
                          >
                            <span>Demo</span>
                            <HugeiconsIcon icon={ArrowUpRight01Icon} size={11} className="print:hidden" />
                          </a>
                        )}
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#f5f2ea]/85 hover:text-[#c8b273] print:text-[#111815]"
                        >
                          <span>Source</span>
                          <HugeiconsIcon icon={ArrowUpRight01Icon} size={11} className="print:hidden" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Experience, Community & Education */}
            <section className="cv-section pt-7 print:pt-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#c8b273] print:text-[#064e3b]">
                Experience, Community &amp; Education
              </h2>
              <div className="mt-4 divide-y divide-white/[0.06] print:divide-[#e5e7eb]">
                {MILESTONES.map((item) => (
                  <div key={item.id} className="cv-item py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#f5f2ea] sm:text-base print:text-[#0b1713]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#c8b273] print:text-[#2a4a3d]">
                          {item.organization}
                          {item.isPlaceholder ? ' · Editable entry' : ''}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#a9bbb3] print:text-[#4b5563]">
                        {item.period}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#a9bbb3] print:text-[#1f2937]">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
    </GlassSurfaceProvider>
  )
}
