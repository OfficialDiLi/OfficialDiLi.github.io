'use client'

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Layers01Icon,
} from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import { decipherText, Flip, gsap, ScrollSmoother, SplitText } from '@/lib/gsap'
import type { ProjectItem } from './ProjectCard'

export interface ActiveCaseStudyState {
  project: ProjectItem
  sourceEl: HTMLElement | null
  triggerEl: HTMLElement | null
  imageSrc: string
}

interface ProjectCaseStudyOverlayProps {
  activeCaseStudy: ActiveCaseStudyState | null
  onClose: () => void
}

export default function ProjectCaseStudyOverlay({
  activeCaseStudy,
  onClose,
}: ProjectCaseStudyOverlayProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const topBarRef = useRef<HTMLDivElement>(null)
  const heroMediaRef = useRef<HTMLDivElement>(null)
  const heroImgRef = useRef<HTMLImageElement>(null)
  const eyebrowRef = useRef<HTMLSpanElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const isTransitioningRef = useRef(false)
  const activeStudyRef = useRef(activeCaseStudy)
  activeStudyRef.current = activeCaseStudy

  const canUseSpatialFlip = () => {
    if (typeof window === 'undefined') return false
    const isTabletUp = window.matchMedia('(min-width: 768px)').matches
    const noReduced = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    return isTabletUp && noReduced
  }

  // Pause ScrollSmoother and lock background scroll while case study is open
  useEffect(() => {
    if (!activeCaseStudy) return

    const smoother = ScrollSmoother.get()
    const prevOverflow = document.body.style.overflow
    smoother?.paused(true)
    document.body.style.overflow = 'hidden'

    return () => {
      smoother?.paused(false)
      document.body.style.overflow = prevOverflow
    }
  }, [activeCaseStudy])

  useLayoutEffect(() => {
    if (!activeCaseStudy) return

    const backdrop = backdropRef.current
    const scrollContainer = scrollContainerRef.current
    const topBar = topBarRef.current
    const heroMedia = heroMediaRef.current
    const heroImg = heroImgRef.current
    const eyebrow = eyebrowRef.current
    const title = titleRef.current
    const body = bodyRef.current
    const { sourceEl, project } = activeCaseStudy

    if (!backdrop || !scrollContainer || !heroMedia || !body) return

    isTransitioningRef.current = true
    scrollContainer.scrollTop = 0

    const eyebrowTargetText = `Case Study · ${project.categoryLabel} · ${project.year}`
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doSpatialFlip = Boolean(sourceEl && canUseSpatialFlip())

    let splitCtx: gsap.Context | null = null
    let openTl: gsap.core.Timeline | null = null
    let cancelEyebrow: (() => void) | null = null
    let disposed = false

    if (prefersReducedMotion) {
      gsap.set(backdrop, { opacity: 0.97 })
      gsap.set([topBar, heroMedia, body, eyebrow, title], {
        autoAlpha: 1,
        clearProps: 'transform',
      })
      if (eyebrow) eyebrow.textContent = eyebrowTargetText
      isTransitioningRef.current = false
      closeBtnRef.current?.focus({ preventScroll: true })
      return
    }

    const revealEls = gsap.utils.toArray<HTMLElement>('[data-case-reveal]', body)
    gsap.set(revealEls, { y: 26, autoAlpha: 0, force3D: true })
    if (topBar) gsap.set(topBar, { autoAlpha: 0, y: -12 })

    const runContentChoreography = () => {
      if (disposed) return
      gsap.set(body, { autoAlpha: 1 })

      if (eyebrow) {
        gsap.set(eyebrow, { autoAlpha: 1 })
        cancelEyebrow = decipherText(eyebrow, eyebrowTargetText, {
          duration: 0.48,
          delay: 0.04,
          cursorLength: 2,
          cursorColor: '#f5f2ea',
        })
      }

      if (title) {
        const initTitle = () => {
          if (disposed) return
          splitCtx = gsap.context(() => {
            SplitText.create(title, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              aria: 'auto',
              onSplit: (self) => {
                gsap.set(title, { autoAlpha: 1 })
                return gsap.from(self.lines, {
                  yPercent: 110,
                  rotateZ: 0.8,
                  duration: 0.8,
                  stagger: 0.08,
                  ease: 'power4.out',
                  clearProps: 'transform',
                })
              },
            })
          }, title)
        }
        if (document.fonts?.ready) {
          document.fonts.ready.then(initTitle)
        } else {
          initTitle()
        }
      }

      if (topBar) {
        gsap.to(topBar, {
          autoAlpha: 1,
          y: 0,
          duration: 0.42,
          ease: 'power3.out',
        })
      }

      if (revealEls.length > 0) {
        gsap.to(revealEls, {
          y: 0,
          autoAlpha: 1,
          stagger: 0.06,
          duration: 0.6,
          ease: 'power3.out',
          force3D: true,
        })
      }
    }

    if (doSpatialFlip && sourceEl) {
      const sourceRadius = window.getComputedStyle(sourceEl).borderTopLeftRadius || '16px'
      const srcRect = sourceEl.getBoundingClientRect()

      gsap.set(backdrop, { opacity: 0 })
      Flip.fit(heroMedia, sourceEl, { scale: false })
      gsap.set(heroMedia, { borderRadius: sourceRadius })
      if (heroImg && srcRect.width > 0) {
        gsap.set(heroImg, { scale: 1.04 })
      }

      const state = Flip.getState(heroMedia, { props: 'borderRadius' })
      gsap.set(heroMedia, { clearProps: 'transform,width,height,left,top', borderRadius: '24px' })
      if (heroImg) gsap.set(heroImg, { scale: 1 })

      openTl = gsap.timeline({
        onComplete: () => {
          isTransitioningRef.current = false
          runContentChoreography()
          closeBtnRef.current?.focus({ preventScroll: true })
        },
      })

      openTl.to(backdrop, { opacity: 0.97, duration: 0.45, ease: 'power2.out' }, 0)
      openTl.add(
        Flip.from(state, {
          duration: 0.78,
          ease: 'power4.inOut',
          absolute: true,
          nested: true,
        }),
        0
      )
    } else {
      gsap.set(backdrop, { opacity: 0 })
      gsap.set(heroMedia, { autoAlpha: 0, scale: 0.96, force3D: true })

      openTl = gsap.timeline({
        onComplete: () => {
          isTransitioningRef.current = false
          runContentChoreography()
          closeBtnRef.current?.focus({ preventScroll: true })
        },
      })

      openTl
        .to(backdrop, { opacity: 0.97, duration: 0.25, ease: 'power2.out' }, 0)
        .to(heroMedia, { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, 0)
    }

    return () => {
      disposed = true
      cancelEyebrow?.()
      openTl?.kill()
      splitCtx?.revert()
    }
  }, [activeCaseStudy])

  const handleClose = useCallback(() => {
    const current = activeStudyRef.current
    if (!current || isTransitioningRef.current) return

    const backdrop = backdropRef.current
    const scrollContainer = scrollContainerRef.current
    const topBar = topBarRef.current
    const heroMedia = heroMediaRef.current
    const body = bodyRef.current
    const { sourceEl, triggerEl } = current

    if (!backdrop || !scrollContainer || !heroMedia || !body) {
      onClose()
      return
    }

    isTransitioningRef.current = true

    const finishClose = () => {
      isTransitioningRef.current = false
      onClose()
      requestAnimationFrame(() => {
        triggerEl?.focus({ preventScroll: true })
      })
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      finishClose()
      return
    }

    const doSpatialFlip = Boolean(sourceEl && sourceEl.isConnected && canUseSpatialFlip())

    const runReverse = () => {
      if (doSpatialFlip && sourceEl) {
        const sourceRadius = window.getComputedStyle(sourceEl).borderTopLeftRadius || '16px'
        const state = Flip.getState(heroMedia, { props: 'borderRadius' })

        Flip.fit(heroMedia, sourceEl, { scale: false })
        gsap.set(heroMedia, { borderRadius: sourceRadius })

        const closeTl = gsap.timeline({ onComplete: finishClose })
        closeTl.to([topBar, body], { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0)
        closeTl.add(
          Flip.from(state, {
            duration: 0.62,
            ease: 'power3.inOut',
            absolute: true,
            nested: true,
          }),
          0.08
        )
        closeTl.to(backdrop, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.14)
      } else {
        const closeTl = gsap.timeline({ onComplete: finishClose })
        closeTl
          .to(
            [topBar, body, heroMedia],
            {
              autoAlpha: 0,
              scale: 0.96,
              duration: 0.24,
              ease: 'power2.in',
            },
            0
          )
          .to(backdrop, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 0)
      }
    }

    if (scrollContainer.scrollTop > 4) {
      gsap.to(scrollContainer, {
        scrollTop: 0,
        duration: 0.24,
        ease: 'power2.out',
        onComplete: runReverse,
      })
    } else {
      runReverse()
    }
  }, [onClose])

  useEffect(() => {
    if (!activeCaseStudy) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeCaseStudy, handleClose])

  if (!activeCaseStudy || typeof document === 'undefined') return null

  const { project, imageSrc } = activeCaseStudy

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — Case Study`}
      className="fixed inset-0 z-[80]"
    >
      {/* Obsidian Emerald backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#031510] opacity-0"
      />

      {/* Dedicated full-screen scroll container */}
      <div
        ref={scrollContainerRef}
        className="fixed inset-0 overflow-y-auto overscroll-contain text-[#f5f2ea]"
      >
        {/* Sticky Top Bar */}
        <div
          ref={topBarRef}
          className="invisible sticky top-0 z-30 border-b border-white/[0.08] bg-[#031510]/85 opacity-0 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <span className="truncate font-mono text-[11px] tracking-[0.18em] text-[#c8b273] uppercase tabular-nums sm:text-xs">
              Case Study · {project.title}
            </span>

            <div className="flex shrink-0 items-center gap-2.5">
              {project.liveUrl && (
                <GlassButton
                  asChild
                  size="sm"
                  surface="hybrid"
                  className="hidden sm:inline-flex font-semibold text-[#f9f7f1] whitespace-nowrap shrink-0"
                  icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
                >
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    Live Demo
                  </a>
                </GlassButton>
              )}

              <GlassButton
                asChild
                size="sm"
                surface="hybrid"
                className="hidden sm:inline-flex font-semibold text-[#f9f7f1] whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
              >
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </GlassButton>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Close case study"
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#c8b273]/35 bg-[#043d30]/85 px-4 py-2 font-mono text-xs tracking-wider text-[#f9f7f1] uppercase transition-colors hover:border-[#c8b273]/70 hover:bg-[#064e3b]"
              >
                <span className="hidden sm:inline">Close [ESC]</span>
                <HugeiconsIcon icon={Cancel01Icon} size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Main Editorial Reader */}
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
          {/* Spatial Flip Hero Media Slot */}
          <div className="relative mb-10 aspect-[16/10] w-full sm:mb-14 sm:h-[50vh] sm:aspect-auto">
            <div
              ref={heroMediaRef}
              className={`relative z-40 h-full w-full overflow-hidden rounded-3xl border border-[#c8b273]/30 shadow-[0_28px_72px_rgba(1,16,12,0.72)] ${
                project.previewImage ? 'bg-[#070a08]' : 'bg-[#031510]'
              }`}
            >
              {imageSrc && (
                <img
                  ref={heroImgRef}
                  src={imageSrc}
                  alt={
                    project.previewImage
                      ? `${project.title} preview`
                      : `${project.title} architecture schematic`
                  }
                  className={`h-full w-full ${
                    project.previewImage ? 'object-contain p-2 sm:p-4' : 'object-cover'
                  }`}
                />
              )}
              {!project.previewImage && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#031510]/65 via-transparent to-transparent"
                />
              )}
            </div>
          </div>

          {/* Case Study Editorial Body */}
          <div ref={bodyRef} className="invisible relative z-10 mx-auto max-w-5xl opacity-0">
            <div className="mb-10 sm:mb-12">
              <span
                ref={eyebrowRef}
                className="invisible mb-4 inline-block font-mono text-xs font-semibold tracking-[0.2em] text-[#c8b273] uppercase tabular-nums opacity-0"
              >
                {`Case Study · ${project.categoryLabel} · ${project.year}`}
              </span>

              <h2
                ref={titleRef}
                className="invisible mb-5 font-serif text-4xl font-semibold italic leading-[1.06] tracking-tight text-[#f9f7f1] opacity-0 sm:text-5xl md:text-6xl"
              >
                {project.title}
              </h2>

              <p
                data-case-reveal
                className="max-w-[60ch] text-base leading-relaxed text-[#f9f7f1]/85 sm:text-xl"
              >
                <span className="font-medium text-[#c8b273]">{project.tagline}</span>
                {' — '}
                {project.description}
              </p>
            </div>

            {/* Metadata Strip (unboxed typography, zero pill chips) */}
            <div
              data-case-reveal
              className="mb-12 grid grid-cols-1 items-start gap-6 border-y border-[#c8b273]/20 py-6 md:grid-cols-12"
            >
              <div className="grid grid-cols-3 gap-4 md:col-span-6">
                <div>
                  <span className="mb-1 block font-mono text-[10px] tracking-[0.18em] text-[#c8b273]/75 uppercase">
                    Role
                  </span>
                  <span className="text-xs font-medium text-[#f9f7f1] sm:text-sm">
                    {project.role}
                  </span>
                </div>
                <div>
                  <span className="mb-1 block font-mono text-[10px] tracking-[0.18em] text-[#c8b273]/75 uppercase">
                    Timeline
                  </span>
                  <span className="font-mono text-xs text-[#f9f7f1] tabular-nums sm:text-sm">
                    {project.year}
                  </span>
                </div>
                <div>
                  <span className="mb-1 block font-mono text-[10px] tracking-[0.18em] text-[#c8b273]/75 uppercase">
                    Scope
                  </span>
                  <span className="text-xs font-medium text-[#f9f7f1] sm:text-sm">
                    {project.scope}
                  </span>
                </div>
              </div>

              <div className="md:col-span-6 md:text-right">
                <span className="mb-1 block font-mono text-[10px] tracking-[0.18em] text-[#c8b273]/75 uppercase">
                  Core Stack
                </span>
                <p className="font-mono text-xs leading-relaxed text-[#f9f7f1]/85">
                  {project.stack.join(' · ')}
                </p>
              </div>
            </div>

            {/* Two-Column Breakdown */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="flex flex-col gap-9 lg:col-span-5">
                <div data-case-reveal>
                  <span className="mb-3 block font-mono text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                    Problem &amp; Constraints
                  </span>
                  <p className="max-w-[58ch] text-sm leading-relaxed text-[#f9f7f1]/85 sm:text-base">
                    {project.problem}
                  </p>
                </div>

                <div data-case-reveal>
                  <span className="mb-3 block font-mono text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                    Outcome &amp; Highlights
                  </span>
                  <ul role="list" className="space-y-3">
                    {project.highlights.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#f9f7f1]/85"
                      >
                        <HugeiconsIcon
                          icon={CheckmarkCircle02Icon}
                          size={17}
                          className="mt-0.5 shrink-0 text-[#10b981]"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-9 lg:col-span-7">
                <div data-case-reveal>
                  <span className="mb-3 block font-mono text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                    Solution &amp; Architecture
                  </span>
                  <p className="mb-4 max-w-[60ch] text-sm leading-relaxed text-[#f9f7f1]/90 sm:text-base">
                    {project.solution}
                  </p>
                  <p className="max-w-[60ch] border-t border-[#c8b273]/15 pt-4 text-sm leading-relaxed text-[#f9f7f1]/72">
                    {project.architecture}
                  </p>
                </div>

                <div data-case-reveal>
                  <div className="mb-3 flex items-center gap-2">
                    <HugeiconsIcon
                      icon={Layers01Icon}
                      size={16}
                      className="text-[#c8b273]"
                    />
                    <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#c8b273] uppercase">
                      Key Engineering Choices
                    </span>
                  </div>
                  <div className="divide-y divide-[#c8b273]/15 border-t border-[#c8b273]/15">
                    {project.engineeringChoices.map((choice) => (
                      <div
                        key={choice.name}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-6"
                      >
                        <span className="font-mono text-xs font-semibold text-[#f9f7f1]">
                          {choice.name}
                        </span>
                        <span className="text-xs leading-relaxed text-[#f9f7f1]/75 sm:text-right">
                          {choice.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Dismissal & Source Links */}
            <div
              data-case-reveal
              className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#c8b273]/20 pt-8"
            >
              <GlassButton
                type="button"
                size="md"
                surface="hybrid"
                className="font-semibold text-[#f9f7f1] whitespace-nowrap shrink-0"
                icon={<HugeiconsIcon icon={ArrowLeft02Icon} />}
                onClick={handleClose}
              >
                Back to Projects
              </GlassButton>

              <div className="flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <GlassButton
                    asChild
                    size="md"
                    surface="hybrid"
                    className="font-semibold text-[#f9f7f1] whitespace-nowrap shrink-0"
                    icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
                  >
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      Live Demo
                    </a>
                  </GlassButton>
                )}

                <GlassButton
                  asChild
                  size="md"
                  material="tinted"
                  className="bg-[#c8b273] font-semibold text-[#031510] whitespace-nowrap shrink-0"
                  icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
                >
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                    Source on GitHub
                  </a>
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
