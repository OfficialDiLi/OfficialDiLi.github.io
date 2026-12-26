'use client'

import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassSurfaceProvider } from '@/components/liquid-glass'
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'

type Initiative = {
  id: string
  index: string
  title: string
  summary: string
  scope: string
  objectives: string[]
}

const INITIATIVES: Initiative[] = [
  {
    id: 'foundational-ai',
    index: '01',
    title: 'Foundational AI Research',
    summary:
      'Developing core models and studying the mathematical principles behind modern machine learning.',
    scope: 'Computational Theory · Model Foundations',
    objectives: [
      'Implement optimization, representation learning, and transformer baselines from first principles.',
      'Benchmark lightweight architectures suited for resource-constrained compute environments.',
      'Document reproducible experiments and open learning notes on GitHub.',
    ],
  },
  {
    id: 'african-nlp',
    index: '02',
    title: 'African Language NLP',
    summary:
      'Exploring natural language processing tools for Nigerian and African languages to bridge the digital divide.',
    scope: 'Multilingual NLP · Low-Resource Languages',
    objectives: [
      'Curate clean evaluation datasets and tokenization strategies for indigenous Nigerian languages.',
      'Fine-tune multilingual language models with ethical data governance and community input.',
      'Enable voice and text interfaces that serve speakers in their native languages.',
    ],
  },
  {
    id: 'agritech',
    index: '03',
    title: 'AgriTech Solutions',
    summary:
      'Conceptualizing smart farming tools to optimize crop yield, diagnostics, and resource management.',
    scope: 'Precision Agriculture · Applied Vision & Sensors',
    objectives: [
      'Design field-ready advisory workflows for soil moisture, weather, and crop health.',
      'Reduce post-harvest waste through timely predictive analytics and accessible mobile tools.',
      'Align digital intelligence directly with real agricultural constraints in West Africa.',
    ],
  },
  {
    id: 'digital-literacy',
    index: '04',
    title: 'Digital Literacy & Education',
    summary:
      'Creating open educational resources to empower youth across the Nigerian technology ecosystem.',
    scope: 'Community Education · Open Knowledge',
    objectives: [
      'Publish approachable tutorials covering Python, data science, and applied machine learning.',
      'Mentor early-career developers transitioning into computational science and AI engineering.',
      'Foster collaborative open-source participation across local developer communities.',
    ],
  },
]

const BEYOND_CODE = [
  {
    number: '01',
    title: 'Tech Research',
    note: 'Tracking breakthroughs in computational science and foundational ML.',
  },
  {
    number: '02',
    title: 'Agriculture',
    note: 'Studying real-world farming workflows behind the problems I solve.',
  },
  {
    number: '03',
    title: 'Finance',
    note: 'Exploring sustainable economics for resilient local ventures.',
  },
  {
    number: '04',
    title: 'Communication',
    note: 'Translating technical concepts into clear narratives with impact.',
  },
  {
    number: '05',
    title: 'Biographies',
    note: 'Learning from engineers, scientists, and builders who came before.',
  },
]

export function FocusAndDialog() {
  const [activeInitiative, setActiveInitiative] = useState<Initiative | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const focusHeadingRef = useRef<HTMLHeadingElement>(null)
  const beyondHeadingRef = useRef<HTMLHeadingElement>(null)
  const faqHeadingRef = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.from('.focus-header', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#focus',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.focus-row-item', {
          y: 16,
          opacity: 0,
          duration: 0.44,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.focus-list-panel',
            start: 'top 85%',
            once: true,
          },
        })

        gsap.from('.beyond-row', {
          x: -14,
          opacity: 0,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.beyond-list',
            start: 'top 85%',
            once: true,
          },
        })

        const splits: SplitText[] = []
        ;[
          { el: focusHeadingRef.current, trigger: '#focus' },
          { el: beyondHeadingRef.current, trigger: '.beyond-list' },
          { el: faqHeadingRef.current, trigger: '.faq-panel' },
        ].forEach(({ el, trigger }) => {
          if (!el) return
          splits.push(
            ...splitHeadingReveal(el, {
              mode: 'words',
              trigger,
              start: 'top 84%',
            })
          )
        })

        scrambleBodyReveal('.focus-lead-scramble', { trigger: 'self' })
        scrambleBodyReveal('.beyond-scramble', { trigger: 'self' })

        gsap.from('.faq-panel', {
          y: 18,
          opacity: 0,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.faq-panel',
            start: 'top 85%',
            once: true,
          },
        })

        return () => {
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: wrapperRef }
  )

  return (
    <GlassSurfaceProvider surface="hybrid">
      <div ref={wrapperRef} className="text-[#f5f2ea]">
        {/* Current Focus Section: Clickable Hairline Rows inside matte Bento panel */}
        <section
          id="focus"
          className="relative isolate overflow-hidden border-t border-white/[0.08] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="focus-header flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                  Initiatives
                </p>
                <h2
                  ref={focusHeadingRef}
                  className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
                >
                  Current Focus
                </h2>
                <p className="focus-lead-scramble mt-3 text-base leading-relaxed text-[#a9bbb3]">
                  Four connected research and engineering tracks. Select any row to inspect its
                  scope and active objectives.
                </p>
              </div>

              <GlassButton
                asChild
                size="lg"
                material="tinted"
                className="bg-[#c8b273] text-[#031510] font-semibold whitespace-nowrap shrink-0 self-start md:self-auto"
                icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
              >
                <a
                  href="https://github.com/OfficialDiLi"
                  target="_blank"
                  rel="me noopener noreferrer"
                >
                  Follow on GitHub
                </a>
              </GlassButton>
            </div>

            <div className="focus-list-panel mt-12 divide-y divide-white/[0.08] overflow-hidden rounded-3xl border border-white/[0.10] bg-[#06241b]/88 backdrop-blur-[2px]">
              {INITIATIVES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveInitiative(item)}
                  className="focus-row-item group flex w-full cursor-pointer flex-col items-start justify-between gap-4 px-6 py-6 text-left transition-colors duration-200 hover:bg-[#0a3125] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#c8b273] sm:px-8 md:flex-row md:items-center md:gap-8"
                >
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-[#f5f2ea] sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-[#a9bbb3]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden font-mono text-xs text-[#a9bbb3]/80 lg:inline">
                      {item.scope}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#c8b273] transition-transform duration-200 group-hover:translate-x-1">
                      Inspect
                      <HugeiconsIcon icon={ArrowRight02Icon} size={14} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Initiative Detail GlassDialog — dark emerald Liquid Glass overlay */}
        <GlassDialog
          open={activeInitiative !== null}
          onOpenChange={(open) => {
            if (!open) setActiveInitiative(null)
          }}
        >
          <GlassDialogContent
            tint={0.88}
            optics={{
              tintColor: '#06241b',
              borderColor: '#c8b273',
              borderAlpha: 0.25,
              dark: { tintColor: '#06241b', tint: 0.9, borderColor: '#c8b273', borderAlpha: 0.25 },
            }}
            className="max-w-lg text-[#f5f2ea]"
          >
            {activeInitiative && (
              <>
                <p className="font-mono text-xs font-semibold text-[#c8b273]">
                  {activeInitiative.scope}
                </p>
                <GlassDialogTitle className="mt-2 text-2xl font-bold tracking-tight text-[#f5f2ea]">
                  {activeInitiative.title}
                </GlassDialogTitle>
                <GlassDialogDescription className="mt-2 text-sm leading-relaxed text-[#a9bbb3] opacity-100">
                  {activeInitiative.summary}
                </GlassDialogDescription>

                <ul className="mt-5 space-y-2.5 border-t border-white/[0.1] pt-4 text-sm text-[#f5f2ea]/90">
                  {activeInitiative.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-[#c8b273]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>

                <GlassDialogFooter className="mt-6">
                  <GlassDialogClose variant="quiet" className="text-[#f5f2ea]">
                    Close
                  </GlassDialogClose>
                  <GlassButton
                    asChild
                    size="md"
                    material="tinted"
                    className="bg-[#c8b273] text-[#031510] font-semibold"
                    icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
                  >
                    <a
                      href="https://github.com/OfficialDiLi"
                      target="_blank"
                      rel="me noopener noreferrer"
                    >
                      View Repositories
                    </a>
                  </GlassButton>
                </GlassDialogFooter>
              </>
            )}
          </GlassDialogContent>
        </GlassDialog>

        {/* Beyond Code & Research FAQ (GlassAccordion) — over live full ASCII field */}
        <section className="relative isolate overflow-hidden border-t border-white/[0.08] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                  Beyond Code
                </p>
                <h2
                  ref={beyondHeadingRef}
                  className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
                >
                  Curiosities outside the terminal.
                </h2>

                <div className="beyond-list mt-8 divide-y divide-white/[0.08] rounded-3xl border border-white/[0.10] bg-[#06241b]/88 px-6 backdrop-blur-[2px] sm:px-7">
                  {BEYOND_CODE.map((item) => (
                    <div key={item.number} className="beyond-row py-4">
                      <h3 className="text-base font-semibold text-[#f5f2ea]">{item.title}</h3>
                      <p className="beyond-scramble mt-1 text-sm text-[#a9bbb3]">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="faq-panel lg:col-span-6">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                  Perspectives
                </p>
                <h2
                  ref={faqHeadingRef}
                  className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
                >
                  Questions &amp; Principles
                </h2>

                <div className="mt-8">
                  <GlassAccordion
                    variant="tiles"
                    defaultValue={['phygital']}
                    optics={{
                      tintColor: '#06241b',
                      borderColor: '#ffffff',
                      borderAlpha: 0.12,
                      dark: { tintColor: '#06241b', tint: 0.78, borderColor: '#ffffff', borderAlpha: 0.12 },
                    }}
                  >
                    <GlassAccordionItem
                      value="phygital"
                      className="border-white/[0.10] bg-[#06241b]/85 text-[#f5f2ea]"
                    >
                      <GlassAccordionTrigger className="text-[#f5f2ea] hover:no-underline hover:text-[#c8b273]">
                        What does Smarter Living Phygitally mean in DiLi?
                      </GlassAccordionTrigger>
                      <GlassAccordionContent className="text-[#a9bbb3]">
                        It means building digital intelligence that responds directly to physical
                        realities—farms, homes, classrooms, and local communities—rather than
                        remaining isolated in the cloud.
                      </GlassAccordionContent>
                    </GlassAccordionItem>

                    <GlassAccordionItem
                      value="nlp"
                      className="border-white/[0.10] bg-[#06241b]/85 text-[#f5f2ea]"
                    >
                      <GlassAccordionTrigger className="text-[#f5f2ea] hover:no-underline hover:text-[#c8b273]">
                        Why focus on African indigenous language NLP?
                      </GlassAccordionTrigger>
                      <GlassAccordionContent className="text-[#a9bbb3]">
                        Technology only scales inclusively when people can converse with it in their
                        native tongues. Advancing tokenization, datasets, and models for Nigerian
                        languages opens software and AI tools to millions more people.
                      </GlassAccordionContent>
                    </GlassAccordionItem>

                    <GlassAccordionItem
                      value="collaborate"
                      className="border-white/[0.10] bg-[#06241b]/85 text-[#f5f2ea]"
                    >
                      <GlassAccordionTrigger className="text-[#f5f2ea] hover:no-underline hover:text-[#c8b273]">
                        How can researchers or engineers collaborate?
                      </GlassAccordionTrigger>
                      <GlassAccordionContent className="text-[#a9bbb3]">
                        I welcome open-source collaborations on applied machine learning, AgriTech
                        prototyping, indigenous language datasets, and mentorship across Nigeria and
                        the wider continent.
                      </GlassAccordionContent>
                    </GlassAccordionItem>
                  </GlassAccordion>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </GlassSurfaceProvider>
  )
}
