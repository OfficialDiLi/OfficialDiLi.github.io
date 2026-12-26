'use client'

import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkCircle02Icon,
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
  GlassSurfaceProvider,
} from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import {
  gsap,
  MOTION_SAFE_QUERY,
  scrambleBodyReveal,
  splitHeadingReveal,
  useGSAP,
} from '@/lib/gsap'

const EMAIL_USER = 'minkailibrahimyahaya'
const EMAIL_DOMAIN = 'gmail.com'
const EMAIL = `${EMAIL_USER}@${EMAIL_DOMAIN}`

const TOPIC_OPTIONS = [
  { value: 'Research Collaboration', label: 'Research Collaboration' },
  { value: 'AgriTech & Applied AI', label: 'AgriTech & Applied AI' },
  { value: 'Indigenous Language NLP', label: 'Indigenous Language NLP' },
  { value: 'Mentorship & Speaking', label: 'Mentorship & Speaking' },
  { value: 'General Inquiry', label: 'General Inquiry' },
]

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

type FormErrors = {
  name?: string
  email?: string
  message?: string
}

type SubmittedMessage = {
  name: string
  email: string
  topic: string
  message: string
  deliveredViaEndpoint: boolean
}

export function ContactSection() {
  const [mounted, setMounted] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState<string | null>('Research Collaboration')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState<SubmittedMessage | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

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

        scrambleBodyReveal('.contact-body-scramble', { trigger: 'self' })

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

        return () => {
          splits.forEach((s) => s.revert())
        }
      })
    },
    { scope: sectionRef }
  )

  function validate(): FormErrors {
    const nextErrors: FormErrors = {}
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please include a short message (at least 10 characters).'
    }
    return nextErrors
  }

  async function handleContactAction() {
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error('Please check the highlighted fields')
      throw new Error('Validation failed')
    }

    setErrors({})
    const chosenTopic = topic || 'General Inquiry'
    const payload = {
      name: name.trim(),
      email: email.trim(),
      topic: chosenTopic,
      message: message.trim(),
    }

    const endpoint = import.meta.env.PUBLIC_CONTACT_ENDPOINT as string | undefined
    let deliveredViaEndpoint = false

    if (endpoint) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        toast.error('Unable to send message right now', {
          description: 'Please try again or copy the email address.',
        })
        throw new Error(`Contact endpoint returned ${response.status}`)
      }
      deliveredViaEndpoint = true
    } else {
      await new Promise((resolve) => window.setTimeout(resolve, 420))
    }

    setSubmitted({
      ...payload,
      deliveredViaEndpoint,
    })

    if (deliveredViaEndpoint) {
      toast.success('Message sent', {
        description: `Thanks ${payload.name}, I will respond shortly.`,
      })
    } else {
      toast.success('Message composed', {
        description: 'Ready to send via your mail app or copy.',
      })
    }
  }

  function handleFormSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    formRef.current?.querySelector<HTMLButtonElement>('[data-contact-submit]')?.click()
  }

  function handleResetForm() {
    setName('')
    setEmail('')
    setTopic('Research Collaboration')
    setMessage('')
    setErrors({})
    setSubmitted(null)
  }

  const mailtoHref = submitted
    ? `mailto:${EMAIL}?subject=${encodeURIComponent(`[${submitted.topic}] Message from ${submitted.name}`)}&body=${encodeURIComponent(
        `From: ${submitted.name} (${submitted.email})\nTopic: ${submitted.topic}\n\n${submitted.message}`
      )}`
    : `mailto:${EMAIL}`

  return (
    <GlassSurfaceProvider surface="hybrid">
    <section
      ref={sectionRef}
      id="contact"
      className="relative isolate overflow-hidden border-t border-white/[0.08] py-20 text-[#f5f2ea] sm:py-24"
    >
      {mounted && <GlassToaster side="bottom" align="end" />}

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Editorial Intro, Socials & Tech Stack CTA */}
          <div className="lg:col-span-5">
            <p className="contact-reveal font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#c8b273]">
              Connect
            </p>
            <h2
              ref={headingRef}
              className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#f5f2ea] sm:text-4xl"
            >
              Let&apos;s build something meaningful.
            </h2>
            <p className="contact-body-scramble mt-4 text-base leading-relaxed text-[#a9bbb3] sm:text-lg">
              Always open to research collaboration, mentorship, and thoughtful conversations around
              AI, AgriTech, and Africa&apos;s digital future.
            </p>

            {/* Shared Liquid Glass v4 Social Toolbar */}
            <div className="contact-reveal mt-8 flex justify-start">
              <GlassButtonGroup
                size="lg"
                material="clear"
                surface="hybrid"
                aria-label="Social channels"
                className="text-[#f5f2ea]"
              >
                {SOCIALS.map((social) => (
                  <GlassButtonGroupItem key={social.name} asChild>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={social.name}
                      className="text-[#f5f2ea]"
                    >
                      <HugeiconsIcon icon={social.icon} />
                    </a>
                  </GlassButtonGroupItem>
                ))}
              </GlassButtonGroup>
            </div>

            <div className="contact-reveal mt-8 flex flex-wrap items-center gap-3">
              <GlassButton
                asChild
                size="lg"
                surface="hybrid"
                className="font-semibold text-[#f5f2ea] whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={Layers01Icon} />}
              >
                <a href="/techstack">Explore Tech Stack</a>
              </GlassButton>
            </div>
          </div>

          {/* Right Column: Matte Obsidian-Emerald Bento Contact Form */}
          <div className="contact-reveal lg:col-span-7">
            <div className="rounded-3xl border border-white/[0.10] bg-[#06241b]/88 p-6 text-[#f5f2ea] backdrop-blur-[2px] sm:p-8">
              {submitted ? (
                <div className="space-y-5 py-4 text-[#f5f2ea]">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#c8b273]/20 text-[#c8b273]">
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold tracking-tight">
                        {submitted.deliveredViaEndpoint ? 'Message received' : 'Message ready to send'}
                      </h3>
                      <p className="text-xs text-[#a9bbb3]">
                        {submitted.topic} · {submitted.email}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-[#0a3125] p-4 text-sm leading-relaxed text-[#f5f2ea]">
                    <p className="font-semibold">{submitted.name}</p>
                    <p className="mt-1 whitespace-pre-wrap text-[#a9bbb3]">{submitted.message}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {!submitted.deliveredViaEndpoint && (
                      <GlassButton
                        asChild
                        size="md"
                        material="tinted"
                        className="bg-[#c8b273] text-[#031510] font-semibold"
                        icon={<HugeiconsIcon icon={Mail01Icon} />}
                      >
                        <a href={mailtoHref}>Open in Mail App</a>
                      </GlassButton>
                    )}

                    <GlassButton
                      type="button"
                      size="md"
                      surface="hybrid"
                      className="font-semibold text-[#f5f2ea]"
                      onClick={handleResetForm}
                    >
                      Send Another
                    </GlassButton>
                  </div>
                </div>
              ) : (
                <form ref={formRef} onSubmit={handleFormSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-[#f5f2ea]">
                      Send a Message
                    </h3>
                    <p className="mt-1 text-sm text-[#a9bbb3]">
                      Share your research idea, collaboration inquiry, or question directly.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="contact-name"
                        className="text-sm font-medium text-[#f5f2ea]"
                      >
                        Name
                      </label>
                      <GlassInput
                        id="contact-name"
                        name="name"
                        type="text"
                        size="lg"
                        surface="hybrid"
                        required
                        autoComplete="name"
                        clearLabel="Clear name"
                        value={name}
                        onValueChange={(next) => {
                          setName(next)
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                        }}
                        aria-invalid={Boolean(errors.name)}
                        placeholder="Your name"
                        className="w-full text-[#f5f2ea]"
                        inputClassName="text-[#f5f2ea] placeholder:text-[#a9bbb3]/60"
                      />
                      {errors.name && (
                        <p className="px-2 text-xs font-medium text-red-300">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="contact-email"
                        className="text-sm font-medium text-[#f5f2ea]"
                      >
                        Email
                      </label>
                      <GlassInput
                        id="contact-email"
                        name="email"
                        type="email"
                        size="lg"
                        surface="hybrid"
                        required
                        autoComplete="email"
                        clearLabel="Clear email"
                        value={email}
                        onValueChange={(next) => {
                          setEmail(next)
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                        }}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="you@example.com"
                        className="w-full text-[#f5f2ea]"
                        inputClassName="text-[#f5f2ea] placeholder:text-[#a9bbb3]/60"
                      />
                      {errors.email && (
                        <p className="px-2 text-xs font-medium text-red-300">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Select
                      value={topic}
                      onValueChange={(next: unknown) => setTopic((next as string | null) ?? null)}
                      placeholder="Select a topic"
                      name="topic"
                    >
                      <SelectLabel className="text-sm font-medium text-[#f5f2ea]">
                        Topic
                      </SelectLabel>
                      <SelectTrigger className="group flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-white/[0.12] bg-[#0a3125] pr-4 pl-5 text-left text-[15px] text-[#f5f2ea] outline-none transition-[border-color,box-shadow] select-none focus-visible:border-[#c8b273] focus-visible:ring-2 focus-visible:ring-[#c8b273]/40 data-[open]:border-[#c8b273] data-[open]:ring-2 data-[open]:ring-[#c8b273]/40 disabled:cursor-not-allowed disabled:opacity-40">
                        <SelectValue className="truncate data-[placeholder]:text-[#a9bbb3]/60" />
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="size-4 shrink-0 text-[#a9bbb3] transition-transform duration-150 group-data-[open]:rotate-180"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </SelectTrigger>
                      <SelectContent
                        sideOffset={8}
                        align="start"
                        className="z-50 m-0 w-[var(--anchor-width)] min-w-[var(--anchor-width)] origin-[var(--transform-origin,top)] rounded-3xl border border-white/[0.12] bg-[#0a3125] p-1.5 text-[15px] text-[#f5f2ea] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)] outline-none transition-[opacity,transform] duration-150 ease-out data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0"
                      >
                        <SelectList className="max-h-72 overflow-y-auto rounded-[18px] outline-none">
                          {TOPIC_OPTIONS.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              className="relative flex h-10 cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 font-medium text-[#f5f2ea] outline-none transition-colors select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-white/10 data-[selected]:bg-[#c8b273]/20 data-[selected]:text-[#c8b273] data-[selected]:font-semibold"
                            >
                              <SelectItemText>{option.label}</SelectItemText>
                              <SelectItemIndicator className="text-[#c8b273]">
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.25"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="size-4"
                                >
                                  <path d="M20 6 9 17l-5-5" />
                                </svg>
                              </SelectItemIndicator>
                            </SelectItem>
                          ))}
                        </SelectList>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-message"
                      className="text-sm font-medium text-[#f5f2ea]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value)
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }))
                      }}
                      aria-invalid={Boolean(errors.message)}
                      placeholder="Tell me about your project, research idea, or question..."
                      className="w-full resize-y rounded-3xl border border-white/[0.12] bg-[#0a3125] px-5 py-3.5 text-[15px] leading-relaxed text-[#f5f2ea] placeholder:text-[#a9bbb3]/60 outline-none transition focus:border-[#c8b273] focus:ring-2 focus:ring-[#c8b273]/40"
                    />
                    {errors.message && (
                      <p className="px-2 text-xs font-medium text-red-300">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#a9bbb3]">
                      Direct inquiries always welcome.
                    </p>
                    <GlassActionButton
                      data-contact-submit=""
                      type="button"
                      size="lg"
                      material="tinted"
                      className="bg-[#c8b273] text-[#031510] font-semibold"
                      icon={<HugeiconsIcon icon={Mail01Icon} />}
                      pendingLabel="Preparing"
                      successLabel="Ready"
                      errorLabel="Check Fields"
                      resetAfter={2400}
                      onAction={handleContactAction}
                    >
                      Send Message
                    </GlassActionButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
    </GlassSurfaceProvider>
  )
}
