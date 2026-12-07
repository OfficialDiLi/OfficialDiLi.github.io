'use client'

import { useEffect, useRef, useState } from 'react'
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
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'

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

  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const roleRef = useRef<HTMLParagraphElement>(null)
  const orbOneRef = useRef<HTMLDivElement>(null)
  const orbTwoRef = useRef<HTMLDivElement>(null)
  const orbThreeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [])

  // Initial staggered entrance + pointer-driven ambient parallax on background orbs
  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MOTION_SAFE_QUERY, () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        const titleSplits = titleRef.current
          ? splitHeadingReveal(titleRef.current, {
              mode: 'chars',
              duration: 0.45,
              stagger: 0.015,
              fade: false,
            })
          : []

        scrambleBodyReveal('.hero-body-scramble', { delay: 0.12 })

        tl.from(
          '.hero-reveal',
          {
            y: 10,
            duration: 0.4,
            stagger: 0.05,
            clearProps: 'transform',
          },
          0
        ).from(
          '.hero-portrait-stage',
          {
            y: 12,
            scale: 0.99,
            duration: 0.45,
            clearProps: 'transform',
          },
          0.05
        )

        // Smooth 60fps pointer parallax using gsap.quickTo
        const section = sectionRef.current
        if (!section || !orbOneRef.current || !orbTwoRef.current || !orbThreeRef.current) {
          return
        }

        const x1 = gsap.quickTo(orbOneRef.current, 'x', { duration: 0.7, ease: 'power3.out' })
        const y1 = gsap.quickTo(orbOneRef.current, 'y', { duration: 0.7, ease: 'power3.out' })
        const x2 = gsap.quickTo(orbTwoRef.current, 'x', { duration: 0.85, ease: 'power3.out' })
        const y2 = gsap.quickTo(orbTwoRef.current, 'y', { duration: 0.85, ease: 'power3.out' })
        const x3 = gsap.quickTo(orbThreeRef.current, 'x', { duration: 1.0, ease: 'power3.out' })
        const y3 = gsap.quickTo(orbThreeRef.current, 'y', { duration: 1.0, ease: 'power3.out' })

        const handlePointerMove = (e: PointerEvent) => {
          const rect = section.getBoundingClientRect()
          const nx = (e.clientX - rect.left) / rect.width - 0.5
          const ny = (e.clientY - rect.top) / rect.height - 0.5
          x1(nx * 36)
          y1(ny * 28)
          x2(nx * -44)
          y2(ny * -32)
          x3(nx * 24)
          y3(ny * -22)
        }

        section.addEventListener('pointermove', handlePointerMove)
        return () => {
          section.removeEventListener('pointermove', handlePointerMove)
          titleSplits.forEach((s) => s.revert())
        }
      })
    },
    { scope: sectionRef }
  )

  // Smooth SplitText word reveal when active role rotates
  useGSAP(
    () => {
      if (!roleRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        const split = SplitText.create(roleRef.current!, {
          type: 'words',
          mask: 'words',
          aria: 'auto',
        })
        gsap.from(split.words, {
          yPercent: 100,
          opacity: 0,
          duration: 0.42,
          stagger: 0.035,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
        return () => split.revert()
      })
    },
    { scope: sectionRef, dependencies: [roleIndex] }
  )

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#f9f7f1] text-[#022c22]"
    >
      {/* Organic ambient colour fields behind glass controls using zero-blur radial gradients */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          ref={orbOneRef}
          className="absolute -top-32 left-[6%] size-[28rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,transparent_70%)]"
        />
        <div
          ref={orbTwoRef}
          className="absolute top-20 right-[8%] size-[24rem] rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.3)_0%,transparent_70%)]"
        />
        <div
          ref={orbThreeRef}
          className="absolute -bottom-32 left-[38%] size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(6,78,59,0.14)_0%,transparent_70%)]"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Editorial Typographic Hierarchy */}
          <div className="order-2 flex flex-col justify-center space-y-6 text-center lg:order-1 lg:col-span-7 lg:text-left">
            <p className="hero-reveal text-xs font-semibold tracking-[0.18em] text-[#064e3b] uppercase">
              Computational Researcher · Nigeria · DiLi
            </p>

            <h1
              ref={titleRef}
              className="text-balance text-4xl font-bold tracking-tight text-[#022c22] sm:text-5xl lg:text-6xl lg:leading-[1.06]"
            >
              Yahaya Minkail{' '}
              <span className="font-serif font-normal italic text-[#064e3b]">Ibrahim</span>
            </h1>

            <p
              ref={roleRef}
              aria-live="polite"
              className="hero-reveal min-h-8 text-lg font-medium text-[#064e3b] sm:text-xl"
            >
              {ROLES[roleIndex]}
            </p>

            <p className="hero-reveal hero-body-scramble mx-auto max-w-2xl text-base leading-relaxed text-[#022c22]/80 sm:text-lg lg:mx-0">
              Pioneer of DiLi — harmonizing physical living with digital intelligence through foundational AI research, AgriTech systems, and African indigenous language technology.
            </p>

            {/* Primary 48px Glass Control Row (12px gaps, consistent lg size) */}
            <div className="hero-reveal flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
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
          <div className="hero-portrait-stage order-1 flex items-center justify-center lg:order-2 lg:col-span-5">
            <div className="relative isolate w-full max-w-md overflow-hidden rounded-[2rem] bg-[#022c22] p-5 shadow-xl">
              {/* Crisp colour shapes inside portrait frame so GlassCard and GlassBadge bend them */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <span className="portrait-orb-a absolute -top-12 -right-10 size-52 rounded-full bg-[#c8b273]" />
                <span className="portrait-orb-b absolute -bottom-16 -left-12 size-60 rounded-full bg-[#10b981]" />
                <span className="absolute top-1/2 left-1/2 size-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#064e3b]" />
              </div>

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#043d30]">
                {!imgFailed ? (
                  <img
                    src="/profile-800.webp"
                    srcSet="/profile-480.webp 480w, /profile-800.webp 720w"
                    sizes="(max-width: 640px) 85vw, 408px"
                    width={720}
                    height={1080}
                    fetchPriority="high"
                    loading="eager"
                    decoding="async"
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
                  tint={0.9}
                  className="absolute top-4 right-4 bg-[#c8b273] text-[#022c22] font-semibold"
                  dotColor="#022c22"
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
