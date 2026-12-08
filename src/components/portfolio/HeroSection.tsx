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
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
} from '@/components/liquid-glass'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  SplitText,
  useGSAP,
} from '@/lib/gsap'
import { HeroAsciiLightField } from './HeroAsciiLightField'

const ROLES = [
  'Software Engineer & Aspiring Researcher',
  'Advocate for African Indigenous NLP',
  'Computational Scientist & Innovator of DiLi',
  'Building AgriTech & Applied AI Systems',
  'Bridging Physical & Digital Intelligence',
]

export function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0)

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
        )

        // Smooth 60fps pointer parallax using gsap.quickTo
        const section = sectionRef.current
        if (!section || !orbOneRef.current || !orbTwoRef.current || !orbThreeRef.current) {
          return () => {
            titleSplits.forEach((s) => s.revert())
          }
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
      {/* Organic ambient colour fields behind clear Liquid Glass controls */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          ref={orbOneRef}
          className="absolute -top-32 left-[8%] size-[28rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,transparent_70%)]"
        />
        <div
          ref={orbTwoRef}
          className="absolute top-12 right-[8%] size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.32)_0%,transparent_70%)]"
        />
        <div
          ref={orbThreeRef}
          className="absolute -bottom-32 left-[38%] size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(6,78,59,0.14)_0%,transparent_70%)]"
        />
      </div>

      {/* Zero-dependency WebGL2 GLSL Drifting ASCII Light Field */}
      <HeroAsciiLightField containerRef={sectionRef} />

      {/* Portrait picture commented out per request:
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#043d30]">
        <img
          src="/profile-800.webp"
          srcSet="/profile-480.webp 480w, /profile-800.webp 720w"
          sizes="(max-width: 640px) 85vw, 408px"
          width={720}
          height={1080}
          alt="Yahaya Minkail Ibrahim"
          className="h-full w-full object-cover object-top"
        />
      </div>
      */}

      <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-36">
        <div className="flex flex-col items-center space-y-6 text-center">
          <p className="hero-reveal font-mono text-xs font-medium tracking-wide text-[#064e3b]">
            Computational Researcher · Nigeria · DiLi
          </p>

          <h1
            ref={titleRef}
            className="text-balance text-4xl font-bold tracking-tight text-[#022c22] sm:text-6xl lg:text-[4.5rem] lg:leading-[1.04]"
          >
            Yahaya Minkail{' '}
            <span className="font-serif font-normal italic text-[#064e3b]">Ibrahim</span>
          </h1>

          <p
            ref={roleRef}
            aria-live="polite"
            className="hero-reveal min-h-8 text-lg font-medium text-[#064e3b] sm:text-2xl"
          >
            {ROLES[roleIndex]}
          </p>

          <p className="hero-reveal hero-body-scramble mx-auto max-w-[58ch] text-base leading-relaxed text-[#022c22]/80 sm:text-lg">
            Pioneer of DiLi — harmonizing physical living with digital intelligence through
            foundational AI research, AgriTech systems, and African indigenous language technology.
          </p>

          {/* Primary 48px Glass Control Row */}
          <div className="hero-reveal flex flex-wrap items-center justify-center gap-3 pt-3">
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
              tint={0.38}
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
      </div>
    </section>
  )
}
