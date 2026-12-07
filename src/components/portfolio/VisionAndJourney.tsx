'use client'

import { useRef, useState } from 'react'
import { GlassCard, GlassTabs } from '@/components/liquid-glass'
import {
  gsap,
  MOTION_SAFE_QUERY,
  registerParallaxOrbs,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'

type SectionTab = 'vision' | 'journey' | 'now'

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

  // ScrollTrigger entrance animations for Vision header and About principles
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

        scrambleBodyReveal('.vision-lead-scramble', {
          trigger: '#vision',
          start: 'top 82%',
        })

        scrambleBodyReveal('.vision-card-scramble', {
          trigger: tabContentRef.current,
          start: 'top 85%',
          staggerDelay: 0.06,
        })

        scrambleBodyReveal('.about-lead-scramble', {
          trigger: '#about',
          start: 'top 82%',
        })

        gsap.from('.about-row', {
          x: -18,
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

        scrambleBodyReveal('.about-row-scramble', {
          trigger: '.about-list',
          start: 'top 85%',
          staggerDelay: 0.06,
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

  // Animate tab cards, SplitText headings, and ScrambleText body text on tab switches
  useGSAP(
    () => {
      if (!hasInteractedRef.current || !tabContentRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        gsap.from('.vision-tab-card', {
          y: 16,
          opacity: 0,
          duration: 0.38,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        })

        const tabSplits = splitHeadingReveal('.vision-card-heading', {
          mode: 'words',
          stagger: 0.03,
          duration: 0.4,
        })
        scrambleBodyReveal('.vision-card-scramble', { staggerDelay: 0.05 })

        return () => {
          tabSplits.forEach((s) => s.revert())
        }
      })
    },
    { scope: tabContentRef, dependencies: [tab] }
  )

  return (
    <div ref={wrapperRef}>
      <section
        id="vision"
        className="relative isolate overflow-hidden bg-[#022c22] py-24 text-[#f9f7f1]"
      >
        {/* Crisp gradient shapes behind clear GlassCards so rims refract real colour */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span data-parallax-speed="0.88" className="absolute -top-24 left-[12%] size-80 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.34)_0%,transparent_70%)]" />
          <span data-parallax-speed="1.12" className="absolute top-1/3 right-[8%] size-96 rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.24)_0%,transparent_70%)]" />
          <span data-parallax-speed="0.94" className="absolute -bottom-24 left-[45%] size-80 rounded-full bg-[radial-gradient(circle,rgba(5,150,105,0.28)_0%,transparent_70%)]" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="vision-header flex flex-col items-center justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                Vision &amp; Research
              </p>
              <h2
                ref={visionHeadingRef}
                className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
              >
                DiLi — <span className="font-serif font-normal italic text-[#c8b273]">Smarter Living Phygitally</span>
              </h2>
              <p className="vision-lead-scramble mt-4 text-base leading-relaxed text-[#f9f7f1]/80 sm:text-lg">
                Harmonizing everyday life with intelligent technology for smarter homes, productive
                farms, and digitally fluent communities across Africa.
              </p>
            </div>

            <GlassTabs
              aria-label="Vision and AI journey tabs"
              size="lg"
              value={tab}
              onValueChange={(v) => {
                hasInteractedRef.current = true
                setTab(v as SectionTab)
              }}
              highlightClassName="bg-[#c8b273]"
              className="bg-[#f9f7f1]/95 shadow-md"
              options={[
                { value: 'vision', label: 'DiLi Vision' },
                { value: 'journey', label: 'AI Journey' },
                { value: 'now', label: 'Current Work' },
              ]}
            />
          </div>

          <div ref={tabContentRef} className="mt-12">
            {tab === 'vision' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="vision-tab-card lg:col-span-5">
                  <GlassCard
                    tint={0.55}
                    blur={4}
                    className="flex h-full flex-col justify-between rounded-3xl p-8 text-[#f9f7f1]"
                  >
                    <div>
                      <p className="text-xs font-semibold tracking-[0.16em] text-[#c8b273] uppercase">
                        Mission
                      </p>
                      <h3 className="vision-card-heading mt-3 text-2xl font-bold leading-snug">
                        Merge physical living with digital intelligence.
                      </h3>
                      <p className="vision-card-scramble mt-4 text-base leading-relaxed text-[#f9f7f1]/85">
                        Build tools, platforms, and open research communities that make intelligent
                        systems accessible, culturally grounded, and impactful on the ground.
                      </p>
                    </div>
                    <p className="mt-8 border-t border-white/15 pt-4 font-mono text-xs tabular-nums text-[#c8b273]">
                      04 Core Focus Areas
                    </p>
                  </GlassCard>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {FOCUS_PILLARS.map((item) => (
                    <div key={item.index} className="vision-tab-card">
                      <GlassCard
                        tint={0.5}
                        blur={3}
                        className="h-full rounded-2xl p-6 text-[#f9f7f1]"
                      >
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                          {item.index}
                        </span>
                        <h4 className="vision-card-heading mt-2 text-lg font-semibold">{item.title}</h4>
                        <p className="vision-card-scramble mt-2 text-sm leading-relaxed text-[#f9f7f1]/80">
                          {item.detail}
                        </p>
                      </GlassCard>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'journey' && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {AI_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="vision-tab-card">
                    <GlassCard
                      tint={0.52}
                      blur={3}
                      className="h-full rounded-2xl p-6 text-[#f9f7f1]"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                        {pillar.index}
                      </span>
                      <h3 className="vision-card-heading mt-2 text-xl font-bold">{pillar.title}</h3>
                      <p className="vision-card-scramble mt-2 text-sm leading-relaxed text-[#f9f7f1]/80">
                        {pillar.summary}
                      </p>
                    </GlassCard>
                  </div>
                ))}
              </div>
            )}

            {tab === 'now' && (
              <div className="space-y-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  {NOW_ITEMS.map((item, idx) => (
                    <div key={item.label} className="vision-tab-card">
                      <GlassCard
                        tint={0.55}
                        blur={3}
                        className="h-full rounded-2xl p-6 text-[#f9f7f1]"
                      >
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                          0{idx + 1}
                        </span>
                        <h3 className="vision-card-heading mt-2 text-lg font-semibold">{item.label}</h3>
                        <p className="vision-card-scramble mt-2 text-sm leading-relaxed text-[#f9f7f1]/85">
                          {item.value}
                        </p>
                      </GlassCard>
                    </div>
                  ))}
                </div>
                <div className="vision-tab-card">
                  <GlassCard
                    material="tinted"
                    className="rounded-2xl bg-[#c8b273]/90 px-6 py-5 text-center text-[#022c22]"
                  >
                    <p className="vision-card-scramble text-base font-medium">
                      Core conviction: Africa&apos;s next defining leap will be built in code, data, and indigenous context—and I am committed to helping engineer it.
                    </p>
                  </GlassCard>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About Section: Clean Editorial Surface with Hairline Dividers */}
      <section id="about" className="bg-[#f9f7f1] py-24 text-[#022c22]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="about-header lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
                About
              </p>
              <h2
                ref={aboutHeadingRef}
                className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Engineering grounded in curiosity and community.
              </h2>
              <p className="about-lead-scramble mt-4 text-base leading-relaxed text-[#022c22]/75">
                Combining computational rigor with real-world problem solving across Nigeria&apos;s
                evolving technology and agricultural landscape.
              </p>
            </div>

            <div className="about-list divide-y divide-[#022c22]/12 border-y border-[#022c22]/12 lg:col-span-7">
              {ABOUT_PRINCIPLES.map((item) => (
                <div key={item.number} className="about-row flex items-baseline gap-6 py-5">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#064e3b]">
                    {item.number}
                  </span>
                  <p className="about-row-scramble text-base font-medium leading-relaxed text-[#022c22]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
