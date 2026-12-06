'use client'

import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  GithubIcon,
  Linkedin02Icon,
  NewTwitterIcon,
} from '@hugeicons/core-free-icons'
import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
} from '@/components/liquid-glass'

const ROLES = [
  'Software Engineer & Aspiring Researcher',
  'Advocate for African Indigenous NLP',
  'Computational Scientist & Innovator of DiLi',
  'Building AgriTech & Applied AI Systems',
  'Bridging Physical & Digital Intelligence',
]

export function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="relative isolate overflow-hidden bg-[#f9f7f1] text-[#022c22]">
      {/* Organic ambient colour fields behind glass controls so clear glass refracts rich tones */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-[6%] size-[28rem] rounded-full bg-[#10b981]/20 blur-3xl" />
        <div className="absolute top-20 right-[8%] size-[24rem] rounded-full bg-[#c8b273]/30 blur-3xl" />
        <div className="absolute -bottom-32 left-[38%] size-[26rem] rounded-full bg-[#064e3b]/12 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Editorial Typographic Hierarchy */}
          <div className="order-2 flex flex-col justify-center space-y-6 text-center lg:order-1 lg:col-span-7 lg:text-left">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
              Computational Science Student · Nigeria · DiLi
            </p>

            <h1 className="text-balance text-4xl font-bold tracking-tight text-[#022c22] sm:text-5xl lg:text-6xl lg:leading-[1.06]">
              Yahaya Minkail{' '}
              <span className="font-serif font-normal italic text-[#064e3b]">Ibrahim</span>
            </h1>

            <p
              aria-live="polite"
              className="min-h-8 text-lg font-medium text-[#064e3b] transition-opacity duration-300 sm:text-xl"
            >
              {ROLES[roleIndex]}
            </p>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#022c22]/80 sm:text-lg lg:mx-0">
              Pioneer of <strong className="font-semibold text-[#022c22]">DiLi</strong> —
              harmonizing physical living with digital intelligence through foundational AI research,
              AgriTech systems, and African indigenous language technology.
            </p>

            {/* Primary 48px Glass Control Row (12px gaps, consistent lg size) */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
              <GlassButton
                asChild
                size="lg"
                material="tinted"
                className="bg-[#022c22] text-[#f9f7f1] font-semibold whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={ArrowRight02Icon} />}
              >
                <a href="#vision">Discover DiLi</a>
              </GlassButton>

              <GlassButton
                asChild
                size="lg"
                tint={0.42}
                className="font-semibold text-[#022c22] whitespace-nowrap shrink-0"
              >
                <a href="#contact">Get in Touch</a>
              </GlassButton>

              <GlassButtonGroup size="lg" material="clear" tint={0.45} aria-label="Social profiles">
                <GlassButtonGroupItem asChild>
                  <a
                    href="https://github.com/OfficialDiLi"
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label="GitHub"
                  >
                    <HugeiconsIcon icon={GithubIcon} />
                  </a>
                </GlassButtonGroupItem>
                <GlassButtonGroupItem asChild>
                  <a
                    href="https://x.com/0fficialDiLi"
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label="X (Twitter)"
                  >
                    <HugeiconsIcon icon={NewTwitterIcon} />
                  </a>
                </GlassButtonGroupItem>
                <GlassButtonGroupItem asChild>
                  <a
                    href="https://www.linkedin.com/in/yahayadili"
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <HugeiconsIcon icon={Linkedin02Icon} />
                  </a>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </div>
          </div>

          {/* Right Column: Portrait Stage with Real Colour Backdrop for Liquid Glass Refraction */}
          <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-5">
            <div className="relative isolate w-full max-w-md overflow-hidden rounded-[2rem] bg-[#022c22] p-5 shadow-xl">
              {/* Crisp colour shapes inside portrait frame so GlassCard and GlassBadge bend them */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <span className="absolute -top-12 -right-10 size-52 rounded-full bg-[#c8b273]" />
                <span className="absolute -bottom-16 -left-12 size-60 rounded-full bg-[#10b981]" />
                <span className="absolute top-1/2 left-1/2 size-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#064e3b]" />
              </div>

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#043d30]">
                {!imgFailed ? (
                  <img
                    src="/profile.png"
                    alt="Yahaya Minkail Ibrahim"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#c8b273]/40 p-6 text-center text-[#f9f7f1]">
                    <span className="font-serif text-5xl font-bold tracking-tight text-[#c8b273]">
                      YM
                    </span>
                    <span className="mt-2 text-sm font-medium text-[#f9f7f1]/80">
                      Yahaya Minkail Ibrahim
                    </span>
                  </div>
                )}

                <GlassBadge
                  className="absolute top-4 right-4 bg-[#c8b273] text-[#022c22] font-semibold"
                  dotColor="#022c22"
                  tint={0.78}
                >
                  DiLi
                </GlassBadge>
              </div>

              <GlassCard
                tint={0.68}
                blur={4}
                className="mt-4 rounded-2xl px-4 py-3.5 text-[#f9f7f1]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">Smarter Living Phygitally</p>
                    <p className="truncate text-xs opacity-75">
                      AI Research · AgriTech · Indigenous NLP
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium tabular-nums text-[#c8b273] shrink-0">
                    NG
                  </span>
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
