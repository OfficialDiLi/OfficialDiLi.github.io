'use client'

import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Copy01Icon,
  Facebook02Icon,
  InstagramIcon,
  Layers01Icon,
  Linkedin02Icon,
  Mail01Icon,
  NewTwitterIcon,
  RedditIcon,
  TelegramIcon,
} from '@hugeicons/core-free-icons'
import {
  GlassActionButton,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
} from '@/components/liquid-glass'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import {
  gsap,
  MOTION_SAFE_QUERY,
  registerParallaxOrbs,
  scrambleBodyReveal,
  splitHeadingReveal,
  useGSAP,
} from '@/lib/gsap'

const EMAIL_USER = 'minkailibrahimyahya'
const EMAIL_DOMAIN = 'gmail.com'
const EMAIL = `${EMAIL_USER}@${EMAIL_DOMAIN}`

const SOCIALS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com/minkailyahayaibrahim',
    icon: Facebook02Icon,
  },
  {
    name: 'X',
    href: 'https://x.com/0fficialDiLi',
    icon: NewTwitterIcon,
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/minkailyahayaibrahim',
    icon: InstagramIcon,
  },
  {
    name: 'Telegram',
    href: 'https://t.me/MinkailYahaya',
    icon: TelegramIcon,
  },
  {
    name: 'Reddit',
    href: 'https://reddit.com/u/Yahayaminkail',
    icon: RedditIcon,
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/yahayadili',
    icon: Linkedin02Icon,
  },
]

export function ContactSection() {
  const [mounted, setMounted] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_SAFE_QUERY, () => {
        const splits = headingRef.current
          ? splitHeadingReveal(headingRef.current, {
              mode: 'words',
              trigger: sectionRef.current,
              start: 'top 82%',
            })
          : []

        scrambleBodyReveal('.contact-body-scramble', {
          trigger: sectionRef.current,
          start: 'top 82%',
        })

        gsap.from('.contact-reveal', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        })

        const cleanupParallax = registerParallaxOrbs(sectionRef.current)

        return () => {
          cleanupParallax()
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: sectionRef }
  )

  async function handleCopyEmail() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(EMAIL)
    }
    toast.success('Email copied to clipboard', {
      description: EMAIL,
    })
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative isolate overflow-hidden bg-[#022c22] py-24 text-[#f9f7f1]"
    >
      {mounted && <GlassToaster side="bottom" align="end" />}

      {/* Organic colour discs so clear glass buttons refract emerald and gold */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span data-parallax-speed="0.88" className="absolute -top-20 left-[18%] size-72 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.3)_0%,transparent_70%)]" />
        <span data-parallax-speed="1.12" className="absolute -bottom-24 right-[15%] size-80 rounded-full bg-[radial-gradient(circle,rgba(200,178,115,0.28)_0%,transparent_70%)]" />
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="contact-reveal text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
          Connect
        </p>
        <h2
          ref={headingRef}
          className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Let&apos;s build something meaningful.
        </h2>
        <p className="contact-body-scramble mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#f9f7f1]/80 sm:text-lg">
          Always open to research collaboration, mentorship, and thoughtful conversations around
          AI, AgriTech, and Africa&apos;s digital future.
        </p>

        {/* Shared Liquid Glass Social Toolbar */}
        <div className="contact-reveal mt-10 flex justify-center">
          <GlassButtonGroup size="lg" material="clear" tint={0.38} aria-label="Social channels">
            {SOCIALS.map((social) => (
              <GlassButtonGroupItem key={social.name} asChild>
                <a
                  href={social.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label={social.name}
                >
                  <HugeiconsIcon icon={social.icon} />
                </a>
              </GlassButtonGroupItem>
            ))}
          </GlassButtonGroup>
        </div>

        {/* Single 48px Action Row: 1 GlassActionButton + 2 GlassButtons separated by 12px */}
        <div className="contact-reveal mt-8 flex flex-wrap items-center justify-center gap-3">
          <GlassActionButton
            size="lg"
            material="tinted"
            className="bg-[#c8b273] text-[#022c22] font-semibold"
            icon={<HugeiconsIcon icon={Copy01Icon} />}
            pendingLabel="Copying"
            successLabel="Email Copied"
            resetAfter={3200}
            onAction={handleCopyEmail}
          >
            Copy Email
          </GlassActionButton>

          <GlassButton
            asChild
            size="lg"
            tint={0.35}
            className="text-[#f9f7f1] font-semibold"
            icon={<HugeiconsIcon icon={Mail01Icon} />}
          >
            <a href={`mailto:${EMAIL}`}>Send Mail</a>
          </GlassButton>

          <GlassButton
            asChild
            size="lg"
            tint={0.35}
            className="text-[#f9f7f1] font-semibold"
            icon={<HugeiconsIcon icon={Layers01Icon} />}
          >
            <a href="/techstack">Explore Tech Stack</a>
          </GlassButton>
        </div>
      </div>
    </section>
  )
}
