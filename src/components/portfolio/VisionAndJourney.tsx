'use client'

import { useMemo, useRef, useState } from 'react'
import { GlassSurfaceProvider, GlassTabs } from '@/components/liquid-glass'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'

type SectionTab = 'vision' | 'journey' | 'now'

const SECTION_TABS: readonly { value: SectionTab; label: string }[] = [
  { value: 'vision', label: 'DiLi Vision' },
  { value: 'journey', label: 'AI Journey' },
  { value: 'now', label: 'Current Work' },
]

const FOCUS_PILLARS = [
  {
    index: '01',
    title: 'Smarter Farming & AgriTech',
    detail: 'Resource optimization, yield modeling, and practical intelligence for modern African agriculture.',
  },
  {
    index: '02',
    title: 'Smart Home Automation',
    detail: 'Bridging physical spaces with adaptive, energy-conscious embedded intelligence.',
  },
  {
    index: '03',
    title: 'AI for Indigenous Languages',
    detail: 'Multilingual NLP research centered on Nigerian and African languages to narrow the digital divide.',
  },
  {
    index: '04',
    title: 'Tech-Driven Education',
    detail: 'Digital literacy initiatives and open educational resources empowering emerging builders.',
  },
]

const AI_PILLARS = [
  {
    index: '01',
    title: 'Data Science',
    summary: 'Exploratory analysis, statistical modeling, visualization, and insight extraction.',
  },
  {
    index: '02',
    title: 'Artificial Intelligence',
    summary: 'Machine learning foundations, LLM fine-tuning, and applied neural architectures.',
  },
  {
    index: '03',
    title: 'Multilingual NLP',
    summary: 'Tokenization, benchmarks, and language models for underrepresented African languages.',
  },
  {
    index: '04',
    title: 'Ethical AI',
    summary: 'Fairness, transparency, evaluation rigor, and responsible data stewardship.',
  },
  {
    index: '05',
    title: 'AgriTech Intelligence',
    summary: 'Decision support systems that empower smallholder and commercial farms alike.',
  },
  {
    index: '06',
    title: 'Phygital Innovation',
    summary: 'Connecting physical living spaces and communities with resilient software.',
  },
]

const NOW_ITEMS = [
  {
    label: 'Currently Working On',
    value: 'Building foundational AI systems and exploring smart agriculture architectures.',
  },
  {
    label: 'Currently Learning',
    value: 'Machine learning mathematics, LLM fine-tuning, and African language NLP.',
  },
  {
    label: 'Collaborating On',
    value: 'Open-source AI research, AgriTech innovations, and digital literacy programs.',
  },
  {
    label: 'Ask Me About',
    value: 'AI for social good, the Nigerian tech ecosystem, and computational research.',
  },
]

const ABOUT_PRINCIPLES = [
  {
    number: '01',
    text: 'Building a solid foundation in Computational Science & Engineering.',
  },
  {
    number: '02',
    text: 'Exploring the intersection of computing, culture, and community.',
  },
  {
    number: '03',
    text: 'Dedicated to creating practical solutions that uplift and empower.',
  },
  {
    number: '04',
    text: 'Committed to advancing Nigeria’s and Africa’s technology ecosystem.',
  },
  {
    number: '05',
    text: 'Continuous learner approaching emerging technologies with curiosity and rigor.',
  },
]

export function VisionAndJourney() {
  const [tab, setTab] = useState<SectionTab>('vision')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const tabContentRef = useRef<HTMLDivElement>(null)
  const visionHeadingRef = useRef<HTMLHeadingElement>(null)
  const aboutHeadingRef = useRef<HTMLHeadingElement>(null)
  const hasInteractedRef = useRef(false)

  const styledTabOptions = useMemo(
    () =>
      SECTION_TABS.map((item) => ({
        value: item.value,
        label: (
          <span
            className={`whitespace-nowrap transition-colors ${
              tab === item.value ? 'font-semibold text-[#031510]' : 'text-[#a9bbb3] hover:text-[#f5f2ea]'
            }`}
          >
            {item.label}
          </span>
        ),
      })),
    [tab]
  )

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.from('.vision-header', {
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#vision',
            start: 'top 82%',
            once: true,
          },
        })

        gsap.from('.vision-tab-card', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: tabContentRef.current,
            start: 'top 85%',
            once: true,
          },
        })

        gsap.from('.about-header', {
          y: 20,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 82%',
            once: true,
          },
        })

        const splits: SplitText[] = []

        if (visionHeadingRef.current) {
          splits.push(
            ...splitHeadingReveal(visionHeadingRef.current, {
              mode: 'words',
              trigger: '#vision',
              start: 'top 82%',
            })
          )
        }

        if (aboutHeadingRef.current) {
          splits.push(
            ...splitHeadingReveal(aboutHeadingRef.current, {
              mode: 'words',
              trigger: '#about',
              start: 'top 82%',
            })
          )
        }

        splits.push(
          ...splitHeadingReveal('.vision-card-heading', {
            mode: 'words',
            trigger: tabContentRef.current,
            start: 'top 85%',
            stagger: 0.03,
          })
        )

        scrambleBodyReveal('.vision-lead-scramble', { trigger: 'self' })
        scrambleBodyReveal('.vision-card-scramble', { trigger: 'self' })
        scrambleBodyReveal('.about-lead-scramble', { trigger: 'self' })

        gsap.from('.about-row', {
          x: -16,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.about-list',
            start: 'top 85%',
            once: true,
          },
        })

        scrambleBodyReveal('.about-row-scramble', { trigger: 'self' })

        return () => {
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: wrapperRef }
  )

  useGSAP(
    () => {
      if (!hasInteractedRef.current || !tabContentRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.from('.vision-tab-card', {
          y: 14,
          opacity: 0,
          duration: 0.36,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        })

        const tabSplits = splitHeadingReveal('.vision-card-heading', {
          mode: 'words',
          stagger: 0.025,
          duration: 0.38,
        })
        scrambleBodyReveal('.vision-card-scramble', { staggerDelay: 0.04 })

        return () => {
          tabSplits.forEach((s) => s.revert())
        }
      })
    },
    { scope: tabContentRef, dependencies: [tab] }
  )

  return (
    <GlassSurfaceProvider surface="hybrid">
      <div ref={wrapperRef} className="text-[#f5f2ea]">
        <section
          id="vision"
          className="relative isolate overflow-hidden border-t border-white/[0.08] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="vision-header flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                  Vision &amp; Research
                </p>
                <h2
                  ref={visionHeadingRef}
                  className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
                >
                  DiLi —{' '}
                  <span className="font-serif font-normal italic text-[#c8b273]">
                    Smarter Living Phygitally
                  </span>
                </h2>
                <p className="vision-lead-scramble mt-4 text-base leading-relaxed text-[#a9bbb3] sm:text-lg">
                  Harmonizing everyday life with intelligent technology for smarter homes, productive
                  farms, and digitally fluent communities across Africa.
                </p>
              </div>

              <div className="-mx-2 -my-3 max-w-full overflow-x-auto px-2 py-3 sm:m-0 sm:overflow-visible sm:p-0">
                <GlassTabs<SectionTab>
                  aria-label="Vision and AI journey tabs"
                  size="lg"
                  surface="hybrid"
                  value={tab}
                  onValueChange={(v) => {
                    hasInteractedRef.current = true
                    setTab(v)
                  }}
                  highlightClassName="bg-[#c8b273]"
                  className="bg-[#06241b]/80"
                  options={styledTabOptions}
                />
              </div>
            </div>

            <div ref={tabContentRef} className="mt-12">
              {tab === 'vision' && (
                <div className="grid gap-5 lg:grid-cols-12">
                  <article className="vision-tab-card flex h-full flex-col justify-between rounded-3xl border border-white/[0.10] bg-[#06241b]/88 p-7 backdrop-blur-[2px] transition-colors duration-200 hover:border-[#c8b273]/30 sm:p-8 lg:col-span-5">
                    <div>
                      <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                        Mission
                      </p>
                      <h3 className="vision-card-heading mt-3 text-2xl font-bold leading-snug text-[#f5f2ea]">
                        Merge physical living with digital intelligence.
                      </h3>
                      <p className="vision-card-scramble mt-4 text-base leading-relaxed text-[#a9bbb3]">
                        Build tools, platforms, and open research communities that make intelligent
                        systems accessible, culturally grounded, and impactful on the ground.
                      </p>
                    </div>
                    <p className="mt-8 border-t border-white/[0.08] pt-4 font-mono text-xs tabular-nums text-[#c8b273]">
                      04 Core Focus Areas
                    </p>
                  </article>

                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                    {FOCUS_PILLARS.map((item) => (
                      <article
                        key={item.index}
                        className="vision-tab-card h-full rounded-2xl border border-white/[0.10] bg-[#06241b]/88 p-6 backdrop-blur-[2px] transition-colors duration-200 hover:border-[#c8b273]/30 hover:bg-[#0a3125]/92"
                      >
                        <h4 className="vision-card-heading text-lg font-semibold text-[#f5f2ea]">
                          {item.title}
                        </h4>
                        <p className="vision-card-scramble mt-2 text-sm leading-relaxed text-[#a9bbb3]">
                          {item.detail}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'journey' && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {AI_PILLARS.map((pillar) => (
                    <article
                      key={pillar.index}
                      className="vision-tab-card h-full rounded-2xl border border-white/[0.10] bg-[#06241b]/88 p-6 backdrop-blur-[2px] transition-colors duration-200 hover:border-[#c8b273]/30 hover:bg-[#0a3125]/92"
                    >
                      <h3 className="vision-card-heading text-xl font-bold text-[#f5f2ea]">
                        {pillar.title}
                      </h3>
                      <p className="vision-card-scramble mt-2 text-sm leading-relaxed text-[#a9bbb3]">
                        {pillar.summary}
                      </p>
                    </article>
                  ))}
                </div>
              )}

              {tab === 'now' && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {NOW_ITEMS.map((item) => (
                      <article
                        key={item.label}
                        className="vision-tab-card h-full rounded-2xl border border-white/[0.10] bg-[#06241b]/88 p-6 backdrop-blur-[2px] transition-colors duration-200 hover:border-[#c8b273]/30 hover:bg-[#0a3125]/92"
                      >
                        <h3 className="vision-card-heading text-lg font-semibold text-[#f5f2ea]">
                          {item.label}
                        </h3>
                        <p className="vision-card-scramble mt-2 text-sm leading-relaxed text-[#a9bbb3]">
                          {item.value}
                        </p>
                      </article>
                    ))}
                  </div>
                  <div className="vision-tab-card rounded-2xl border border-[#c8b273]/25 bg-[#06241b]/88 px-6 py-5 text-center backdrop-blur-[2px]">
                    <p className="vision-card-scramble text-base font-medium text-[#f5f2ea]">
                      <span className="font-semibold text-[#c8b273]">Core conviction:</span>{' '}
                      Africa&apos;s next defining leap will be built in code, data, and indigenous
                      context—and I am committed to helping engineer it.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Engineering Principles Bento — over live full ASCII field */}
        <section
          id="about"
          className="border-t border-white/[0.08] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="about-header flex flex-col justify-between gap-8 lg:col-span-5">
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
                    About &amp; Principles
                  </p>
                  <h2
                    ref={aboutHeadingRef}
                    className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
                  >
                    Engineering grounded in curiosity and community.
                  </h2>
                  <p className="about-lead-scramble mt-4 text-base leading-relaxed text-[#a9bbb3]">
                    Combining computational rigor with real-world problem solving across Nigeria&apos;s
                    evolving technology and agricultural landscape.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.10] bg-[#06241b]/88 p-5 backdrop-blur-[2px]">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#c8b273]">
                    Current Direction
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#f5f2ea]/90">
                    Researching African indigenous NLP benchmarks, low-bandwidth AgriTech diagnostics,
                    and resilient computational interfaces.
                  </p>
                </div>
              </div>

              <div className="about-list divide-y divide-white/[0.08] rounded-3xl border border-white/[0.10] bg-[#06241b]/88 px-6 backdrop-blur-[2px] sm:px-8 lg:col-span-7">
                {ABOUT_PRINCIPLES.map((item) => (
                  <div key={item.number} className="about-row py-5">
                    <p className="about-row-scramble text-base font-medium leading-relaxed text-[#f5f2ea]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </GlassSurfaceProvider>
  )
}
