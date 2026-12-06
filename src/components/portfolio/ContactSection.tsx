'use client'

import { useState, type SyntheticEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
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
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
} from '@/components/liquid-glass'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

const EMAIL_USER = 'minkailibrahimyahya'
const EMAIL_DOMAIN = 'gmail.com'
const EMAIL = `${EMAIL_USER}@${EMAIL_DOMAIN}`

// Optional: set a Formspree/Web3Forms endpoint URL to submit via fetch instead of mailto:
const FORM_ENDPOINT = ''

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

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-white/15 bg-[#022c22]/80 px-3.5 py-2.5 text-sm text-[#f9f7f1] placeholder:text-[#f9f7f1]/40 transition-colors focus:border-[#c8b273] focus:outline-none'

export function ContactSection() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedSubject = subject.trim() || 'Portfolio Inquiry'
    const trimmedMessage = message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      toast.error('Please fill in your name, email, and message.')
      return
    }

    setSubmitting(true)
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            subject: trimmedSubject,
            message: trimmedMessage,
          }),
        })
        if (!res.ok) throw new Error('Submission failed')

        toast.success('Message sent', {
          description: 'Thanks for reaching out. I will get back to you soon.',
        })
      } else {
        const bodyText = `From: ${trimmedName} (${trimmedEmail})\n\n${trimmedMessage}`
        const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent(
          trimmedSubject,
        )}&body=${encodeURIComponent(bodyText)}`

        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(bodyText).catch(() => {})
        }

        window.location.href = mailtoUrl
        toast.success('Email draft opened', {
          description: `Drafting to ${EMAIL} (message also copied as backup).`,
        })
      }

      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
    } catch {
      toast.error('Could not send message', {
        description: `Please email ${EMAIL} directly.`,
      })
    } finally {
      setSubmitting(false)
    }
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

        {/* Action Row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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

        {/* Direct Message Form */}
        <GlassCard
          material="tinted"
          className="mx-auto mt-12 max-w-2xl border border-white/12 bg-[#011f18]/75 p-6 text-left text-[#f9f7f1] sm:p-8"
        >
          <div className="mb-6">
            <h3 className="text-lg font-bold tracking-tight text-[#f9f7f1]">
              Send a Direct Message
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold tracking-wide text-[#c8b273] uppercase">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold tracking-wide text-[#c8b273] uppercase">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold tracking-wide text-[#c8b273] uppercase">
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Research collaboration, AgriTech, AI..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold tracking-wide text-[#c8b273] uppercase">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about what you're working on..."
                className={`${INPUT_CLASS} resize-y`}
              />
            </div>

            <div className="flex items-center justify-end pt-2">
              <GlassButton
                type="submit"
                size="lg"
                material="tinted"
                disabled={submitting}
                className="bg-[#c8b273] text-[#022c22] font-semibold whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={Mail01Icon} />}
              >
                {submitting ? 'Preparing...' : 'Send Message'}
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      </div>
    </section>
  )
}
