'use client'

import { useState } from 'react'
import { GlassCard, GlassTabs } from '@/components/liquid-glass'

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

  return (
    <>
      <section
        id="vision"
        className="relative isolate overflow-hidden bg-[#022c22] py-24 text-[#f9f7f1]"
      >
        {/* Crisp gradient shapes behind clear GlassCards so rims refract real colour */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span className="absolute -top-24 left-[12%] size-80 rounded-full bg-[#10b981]/35 blur-2xl" />
          <span className="absolute top-1/3 right-[8%] size-96 rounded-full bg-[#c8b273]/25 blur-3xl" />
          <span className="absolute -bottom-24 left-[45%] size-80 rounded-full bg-[#059669]/30 blur-2xl" />
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                Vision &amp; Research
              </p>
              <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                DiLi — <span className="font-serif font-normal italic text-[#c8b273]">Smarter Living Phygitally</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#f9f7f1]/80 sm:text-lg">
                Harmonizing everyday life with intelligent technology for smarter homes, productive
                farms, and digitally fluent communities across Africa.
              </p>
            </div>

            <GlassTabs
              aria-label="Vision and AI journey tabs"
              size="lg"
              value={tab}
              onValueChange={(v) => setTab(v as SectionTab)}
              highlightClassName="bg-[#c8b273]"
              className="bg-[#f9f7f1]/95 shadow-md"
              options={[
                { value: 'vision', label: 'DiLi Vision' },
                { value: 'journey', label: 'AI Journey' },
                { value: 'now', label: 'Current Work' },
              ]}
            />
          </div>

          <div className="mt-12">
            {tab === 'vision' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <GlassCard
                  tint={0.55}
                  blur={4}
                  className="flex flex-col justify-between rounded-3xl p-8 text-[#f9f7f1] lg:col-span-5"
                >
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-[#c8b273] uppercase">
                      Mission
                    </p>
                    <h3 className="mt-3 text-2xl font-bold leading-snug">
                      Merge physical living with digital intelligence.
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-[#f9f7f1]/85">
                      Build tools, platforms, and open research communities that make intelligent
                      systems accessible, culturally grounded, and impactful on the ground.
                    </p>
                  </div>
                  <p className="mt-8 border-t border-white/15 pt-4 font-mono text-xs tabular-nums text-[#c8b273]">
                    04 Core Focus Areas
                  </p>
                </GlassCard>

                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {FOCUS_PILLARS.map((item) => (
                    <GlassCard
                      key={item.index}
                      tint={0.5}
                      blur={3}
                      className="rounded-2xl p-6 text-[#f9f7f1]"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                        {item.index}
                      </span>
                      <h4 className="mt-2 text-lg font-semibold">{item.title}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-[#f9f7f1]/80">
                        {item.detail}
                      </p>
                    </GlassCard>
                  ))}
                </div>
              </div>
            )}

            {tab === 'journey' && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {AI_PILLARS.map((pillar) => (
                  <GlassCard
                    key={pillar.index}
                    tint={0.52}
                    blur={3}
                    className="rounded-2xl p-6 text-[#f9f7f1]"
                  >
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                      {pillar.index}
                    </span>
                    <h3 className="mt-2 text-xl font-bold">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#f9f7f1]/80">
                      {pillar.summary}
                    </p>
                  </GlassCard>
                ))}
              </div>
            )}

            {tab === 'now' && (
              <div className="space-y-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  {NOW_ITEMS.map((item, idx) => (
                    <GlassCard
                      key={item.label}
                      tint={0.55}
                      blur={3}
                      className="rounded-2xl p-6 text-[#f9f7f1]"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#c8b273]">
                        0{idx + 1}
                      </span>
                      <h3 className="mt-2 text-lg font-semibold">{item.label}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#f9f7f1]/85">
                        {item.value}
                      </p>
                    </GlassCard>
                  ))}
                </div>
                <GlassCard
                  material="tinted"
                  className="rounded-2xl bg-[#c8b273]/90 px-6 py-5 text-center text-[#022c22]"
                >
                  <p className="text-base font-medium">
                    <strong className="font-bold">Core conviction:</strong> Africa&apos;s next
                    defining leap will be built in code, data, and indigenous context—and I am
                    committed to helping engineer it.
                  </p>
                </GlassCard>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About Section: Clean Editorial Surface with Hairline Dividers (no thick left borders) */}
      <section id="about" className="bg-[#f9f7f1] py-24 text-[#022c22]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
                About
              </p>
              <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Engineering grounded in curiosity and community.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#022c22]/75">
                Combining computational rigor with real-world problem solving across Nigeria&apos;s
                evolving technology and agricultural landscape.
              </p>
            </div>

            <div className="divide-y divide-[#022c22]/12 border-y border-[#022c22]/12 lg:col-span-7">
              {ABOUT_PRINCIPLES.map((item) => (
                <div key={item.number} className="flex items-baseline gap-6 py-5">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#064e3b]">
                    {item.number}
                  </span>
                  <p className="text-base font-medium leading-relaxed text-[#022c22]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
