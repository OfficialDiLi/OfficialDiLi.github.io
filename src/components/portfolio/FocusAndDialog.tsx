'use client'

import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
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
  registerParallaxOrbs,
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
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#projects',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.focus-card-wrap', {
          y: 24,
          opacity: 0,
          duration: 0.5,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.focus-grid',
            start: 'top 84%',
            once: true,
          },
        })

        gsap.from('.beyond-row', {
          x: -16,
          opacity: 0,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.beyond-list',
            start: 'top 84%',
            once: true,
          },
        })

        const splits: SplitText[] = []
        ;[
          { el: focusHeadingRef.current, trigger: '#projects' },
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

        splits.push(
          ...splitHeadingReveal('.focus-card-heading', {
            mode: 'words',
            trigger: '.focus-grid',
            start: 'top 84%',
            stagger: 0.03,
          }),
          ...splitHeadingReveal('.beyond-heading', {
            mode: 'words',
            trigger: '.beyond-list',
            start: 'top 84%',
            stagger: 0.03,
          })
        )

        scrambleBodyReveal('.focus-lead-scramble', {
          trigger: '#projects',
          start: 'top 82%',
        })

        scrambleBodyReveal('.focus-card-scramble', {
          trigger: '.focus-grid',
          start: 'top 84%',
          staggerDelay: 0.07,
        })

        scrambleBodyReveal('.beyond-scramble', {
          trigger: '.beyond-list',
          start: 'top 84%',
          staggerDelay: 0.06,
        })

        gsap.from('.faq-panel', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.faq-panel',
            start: 'top 84%',
            once: true,
          },
        })

        const cleanupParallax = registerParallaxOrbs(wrapperRef.current)

        return () => {
          cleanupParallax()
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: wrapperRef }
  )

  return (
    <div ref={wrapperRef}>
      {/* Current Focus Section */}
      <section
        id="projects"
        className="relative isolate overflow-hidden bg-[#022c22] py-24 text-[#f9f7f1]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span data-parallax-speed="0.88" className="absolute top-12 right-[10%] size-80 rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.25)_0%,transparent_70%)]" />
          <span data-parallax-speed="1.12" className="absolute -bottom-20 left-[12%] size-96 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.28)_0%,transparent_70%)]" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="focus-header flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                Initiatives
              </p>
              <h2
                ref={focusHeadingRef}
                className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Current Focus
              </h2>
              <p className="focus-lead-scramble mt-3 text-base leading-relaxed text-[#f9f7f1]/80">
                Deep in research and engineering across four connected tracks. Select any
                initiative to inspect its scope and objectives.
              </p>
            </div>

            <GlassButton
              asChild
              size="lg"
              material="tinted"
              className="bg-[#c8b273] text-[#022c22] font-semibold whitespace-nowrap shrink-0 self-start md:self-auto"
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

          <div className="focus-grid mt-12 grid gap-6 sm:grid-cols-2">
            {INITIATIVES.map((item) => (
              <div key={item.id} className="focus-card-wrap">
                <GlassCard
                  tint={0.55}
                  blur={3}
                  className="flex h-full flex-col justify-between rounded-3xl p-7 text-[#f9f7f1]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                        {item.index}
                      </span>
                      <span className="text-xs text-[#f9f7f1]/65">{item.scope}</span>
                    </div>
                    <h3 className="focus-card-heading mt-3 text-xl font-bold">{item.title}</h3>
                    <p className="focus-card-scramble mt-2.5 text-sm leading-relaxed text-[#f9f7f1]/85">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4">
                    <GlassButton
                      type="button"
                      size="md"
                      tint={0.28}
                      className="text-[#f9f7f1] font-semibold"
                      icon={<HugeiconsIcon icon={ArrowRight02Icon} />}
                      onClick={() => setActiveInitiative(item)}
                    >
                      Inspect Scope
                    </GlassButton>
                  </div>
                </GlassCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Initiative Detail GlassDialog */}
      <GlassDialog
        open={activeInitiative !== null}
        onOpenChange={(open) => {
          if (!open) setActiveInitiative(null)
        }}
      >
        <GlassDialogContent className="max-w-lg text-[#022c22]">
          {activeInitiative && (
            <>
              <p className="font-mono text-xs font-semibold tabular-nums text-[#064e3b]">
                {activeInitiative.index} · {activeInitiative.scope}
              </p>
              <GlassDialogTitle className="mt-2 text-2xl font-bold tracking-tight text-[#022c22]">
                {activeInitiative.title}
              </GlassDialogTitle>
              <GlassDialogDescription className="mt-2 text-sm leading-relaxed text-[#022c22]/80">
                {activeInitiative.summary}
              </GlassDialogDescription>

              <ul className="mt-5 space-y-2.5 border-t border-[#022c22]/12 pt-4 text-sm text-[#022c22]/90">
                {activeInitiative.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#064e3b]">
                      0{idx + 1}
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>

              <GlassDialogFooter className="mt-6">
                <GlassDialogClose variant="quiet">Close</GlassDialogClose>
                <GlassButton
                  asChild
                  size="md"
                  material="tinted"
                  className="bg-[#022c22] text-[#f9f7f1] font-semibold"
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

      {/* Beyond Code & Research FAQ (GlassAccordion) */}
      <section className="relative isolate overflow-hidden bg-[#f9f7f1] py-24 text-[#022c22]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span data-parallax-speed="0.9" className="absolute top-16 left-[10%] size-72 rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.25)_0%,transparent_70%)]" />
          <span data-parallax-speed="1.1" className="absolute bottom-10 right-[12%] size-80 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16)_0%,transparent_70%)]" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
                Beyond Code
              </p>
              <h2
                ref={beyondHeadingRef}
                className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Curiosities outside the terminal.
              </h2>

              <div className="beyond-list mt-8 divide-y divide-[#022c22]/12 border-y border-[#022c22]/12">
                {BEYOND_CODE.map((item) => (
                  <div key={item.number} className="beyond-row grid grid-cols-[2.5rem_1fr] gap-4 py-4">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#064e3b] pt-1">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="beyond-heading text-base font-semibold text-[#022c22]">{item.title}</h3>
                      <p className="beyond-scramble mt-1 text-sm text-[#022c22]/75">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="faq-panel lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
                Perspectives
              </p>
              <h2
                ref={faqHeadingRef}
                className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Questions &amp; Principles
              </h2>

              <div className="mt-8">
                <GlassAccordion variant="tiles" defaultValue={['phygital']}>
                  <GlassAccordionItem value="phygital">
                    <GlassAccordionTrigger>
                      What does Smarter Living Phygitally mean in DiLi?
                    </GlassAccordionTrigger>
                    <GlassAccordionContent>
                      It means building digital intelligence that responds directly to physical
                      realities—farms, homes, classrooms, and local communities—rather than
                      remaining isolated in the cloud.
                    </GlassAccordionContent>
                  </GlassAccordionItem>

                  <GlassAccordionItem value="nlp">
                    <GlassAccordionTrigger>
                      Why focus on African indigenous language NLP?
                    </GlassAccordionTrigger>
                    <GlassAccordionContent>
                      Technology only scales inclusively when people can converse with it in their
                      native tongues. Advancing tokenization, datasets, and models for Nigerian
                      languages opens software and AI tools to millions more people.
                    </GlassAccordionContent>
                  </GlassAccordionItem>

                  <GlassAccordionItem value="collaborate">
                    <GlassAccordionTrigger>
                      How can researchers or engineers collaborate?
                    </GlassAccordionTrigger>
                    <GlassAccordionContent>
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
  )
}
