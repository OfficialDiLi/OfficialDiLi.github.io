'use client'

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
      id="contact"
      className="relative isolate overflow-hidden bg-[#022c22] py-24 text-[#f9f7f1]"
    >
      <GlassToaster side="bottom" align="end" />

      {/* Organic colour discs so clear glass buttons refract emerald and gold */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="absolute -top-20 left-[18%] size-72 rounded-full bg-[#10b981]/30 blur-2xl" />
        <span className="absolute -bottom-24 right-[15%] size-80 rounded-full bg-[#c8b273]/30 blur-3xl" />
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
          Connect
        </p>
        <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Let&apos;s build something meaningful.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#f9f7f1]/80 sm:text-lg">
          Always open to research collaboration, mentorship, and thoughtful conversations around
          AI, AgriTech, and Africa&apos;s digital future.
        </p>

        {/* Shared Liquid Glass Social Toolbar */}
        <div className="mt-10 flex justify-center">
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
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
