'use client'

import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassSurfaceProvider } from '@/components/liquid-glass'
import {
  decipherText,
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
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

  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const roleRef = useRef<HTMLParagraphElement>(null)
  const hasRotatedRef = useRef(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let inView = true
    let intervalId: number | null = null

    const startTimer = () => {
      if (intervalId !== null || !inView || document.hidden) return
      intervalId = window.setInterval(() => {
        hasRotatedRef.current = true
        setRoleIndex((prev) => (prev + 1) % ROLES.length)
      }, 3800)
    }

    const stopTimer = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId)
        intervalId = null
      }
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = Boolean(entries[0]?.isIntersecting)
              if (inView && !document.hidden) startTimer()
              else stopTimer()
            },
            { rootMargin: '0px' }
          )
        : null

    observer?.observe(section)

    const onVisChange = () => {
      if (document.hidden) stopTimer()
      else startTimer()
    }
    document.addEventListener('visibilitychange', onVisChange)
    startTimer()

    return () => {
      stopTimer()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
    }
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MOTION_SAFE_QUERY, () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.from(
          '.hero-word',
          {
            y: 26,
            opacity: 0,
            duration: 0.68,
            stagger: 0.065,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
          },
          0
        )

        const cancelBody = scrambleBodyReveal('.hero-body-scramble', {
          delay: 0.28,
          trigger: false,
        })

        tl.from(
          '.hero-reveal',
          {
            y: 12,
            opacity: 0,
            duration: 0.48,
            stagger: 0.06,
            clearProps: 'transform,opacity',
          },
          0.1
        )

        return () => {
          cancelBody()
        }
      })
    },
    { scope: sectionRef }
  )

  useGSAP(
    () => {
      if (!roleRef.current || !hasRotatedRef.current) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        const cancelRole = decipherText(roleRef.current!, ROLES[roleIndex], {
          duration: 0.46,
          cursorLength: 2,
          cursorColor: '#f5f2ea',
        })
        return () => {
          cancelRole()
        }
      })
    },
    { scope: sectionRef, dependencies: [roleIndex] }
  )

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[86vh] flex-col justify-center overflow-hidden text-[#f5f2ea]"
    >
      {/* Centered pure-typography composition floating over global ASCII */}
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 pt-32 pb-20 text-center sm:px-6 sm:pt-36 sm:pb-24 lg:px-8">
        <div className="flex flex-col items-center drop-shadow-[0_2px_22px_rgba(3,21,16,0.98)]">
          <div className="hero-reveal flex flex-col items-center">
            <p className="text-2xl font-semibold tracking-tight text-[#f5f2ea] sm:text-3xl lg:text-[2.15rem]">
              Yahaya{' '}
              <span aria-hidden="true" className="mx-1 font-normal text-[#a9bbb3]/55">-</span>{' '}
              <span className="font-serif font-normal italic text-[#c8b273]">OfficialDiLi</span>
            </p>
            <p
              ref={roleRef}
              aria-live="polite"
              className="mt-2 min-h-6 font-mono text-sm font-medium tracking-[0.02em] text-[#c8b273] sm:text-base"
            >
              {ROLES[roleIndex]}
            </p>
          </div>

          <h1
            ref={titleRef}
            className="mt-9 text-balance text-[clamp(2.5rem,7.2vw,5.75rem)] leading-[1.04] tracking-[-0.03em] text-[#f5f2ea]"
          >
            <span className="block">
              <span className="hero-word inline-block font-bold text-[#f5f2ea]">Building</span>{' '}
              <span className="hero-word inline-block font-serif text-[1.06em] font-normal italic text-[#c8b273] transition-colors duration-200 hover:text-[#e3ad00]">
                smarter
              </span>{' '}
              <span className="hero-word inline-block font-bold text-[#f5f2ea]">tools</span>
            </span>
            <span className="mt-1 block">
              <span className="hero-word inline-block font-normal tracking-[-0.02em] text-[#f5f2ea]/82">
                for
              </span>{' '}
              <span className="hero-word inline-block font-serif text-[1.06em] font-normal italic text-[#f5f2ea] transition-colors duration-200 hover:text-[#c8b273]">
                modern
              </span>{' '}
              <span className="hero-word inline-block font-bold text-[#c8b273] transition-colors duration-200 hover:text-[#e3ad00]">
                society
              </span>
            </span>
          </h1>

          <p className="hero-reveal hero-body-scramble mx-auto mt-5 max-w-[58ch] text-base leading-relaxed text-[#a9bbb3] sm:text-lg">
            Harmonizing physical living with digital intelligence through applied AI research,
            AgriTech systems, and African indigenous language technology.
          </p>

          {/* Liquid Glass v4 floating interactive controls */}
          <GlassSurfaceProvider surface="hybrid">
            <div className="hero-reveal flex flex-wrap items-center justify-center gap-3 pt-8">
              <GlassButton
                asChild
                size="lg"
                material="tinted"
                className="bg-[#c8b273] text-[#031510] font-semibold whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={ArrowRight02Icon} />}
              >
                <a href="#projects">Explore Projects</a>
              </GlassButton>

              <GlassButton
                asChild
                size="lg"
                surface="hybrid"
                className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
              >
                <a href="#contact">Get in Touch</a>
              </GlassButton>

              <GlassButton
                asChild
                size="lg"
                surface="hybrid"
                className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
              >
                <a href="/cv">View CV</a>
              </GlassButton>
            </div>
          </GlassSurfaceProvider>
        </div>
      </div>
    </section>
  )
}
