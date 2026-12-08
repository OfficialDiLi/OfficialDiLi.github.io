import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(
    Flip,
    ScrollTrigger,
    ScrollSmoother,
    SplitText,
    ScrambleTextPlugin,
    useGSAP
  )
}

export const MOTION_SAFE_QUERY = '(prefers-reduced-motion: no-preference)'
export const SMOOTHER_READY_EVENT = 'dili:smoother-ready'

/**
 * Attaches ScrollSmoother speed parallax to `[data-parallax-speed]` elements within `scope`
 * strictly after React hydration has completed, avoiding cross-island DOM mutations prior to hydration.
 */
export function registerParallaxOrbs(scope: HTMLElement | null): () => void {
  if (!scope || typeof window === 'undefined') return () => {}

  const createdEffects: ScrollTrigger[] = []

  const applyEffects = () => {
    const smoother = ScrollSmoother.get()
    if (!smoother) return false

    const targets = gsap.utils.toArray<HTMLElement>('[data-parallax-speed]', scope)
    targets.forEach((el) => {
      const speed = el.dataset.parallaxSpeed
      if (speed) {
        const added = smoother.effects(el, { speed })
        if (Array.isArray(added)) {
          createdEffects.push(...added)
        }
      }
    })
    return true
  }

  if (applyEffects()) {
    return () => {
      createdEffects.forEach((st) => st.kill())
    }
  }

  const handleReady = () => {
    applyEffects()
  }

  window.addEventListener(SMOOTHER_READY_EVENT, handleReady, { once: true })
  return () => {
    window.removeEventListener(SMOOTHER_READY_EVENT, handleReady)
    createdEffects.forEach((st) => st.kill())
  }
}

/**
 * Splits heading elements into masked words/chars and animates them in cleanly.
 * Returns the created SplitText instances so callers can revert them on cleanup.
 */
export function splitHeadingReveal(
  targets: gsap.DOMTarget,
  options?: {
    mode?: 'chars' | 'words'
    trigger?: gsap.DOMTarget
    start?: string
    stagger?: number
    duration?: number
    delay?: number
    fade?: boolean
  }
): SplitText[] {
  const mode = options?.mode ?? 'words'
  const fade = options?.fade ?? true
  const elements = gsap.utils.toArray<HTMLElement>(targets)
  const splits: SplitText[] = []

  elements.forEach((el) => {
    const split = SplitText.create(el, {
      type: mode === 'chars' ? 'words,chars' : 'words',
      mask: mode,
      aria: 'auto',
    })
    splits.push(split)

    const animTargets = mode === 'chars' ? split.chars : split.words
    gsap.from(animTargets, {
      yPercent: fade ? 105 : 28,
      ...(fade ? { opacity: 0 } : {}),
      duration: options?.duration ?? (mode === 'chars' ? 0.55 : 0.5),
      delay: options?.delay ?? 0,
      stagger: options?.stagger ?? (mode === 'chars' ? 0.02 : 0.045),
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: options?.trigger
        ? {
            trigger: options.trigger === 'self' ? el : options.trigger,
            start: options.start ?? 'top 86%',
            once: true,
          }
        : undefined,
    })
  })

  return splits
}

let refreshTimer: number | null = null

function scheduleScrollTriggerRefresh() {
  if (typeof window === 'undefined') return
  if (refreshTimer !== null) {
    window.clearTimeout(refreshTimer)
  }
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null
    ScrollTrigger.refresh()
  }, 60)
}

/**
 * Applies GSAP ScrambleText to section and card body paragraphs while keeping
 * layout height stable (tweenLength: false) and caching the clean original text.
 * Triggers whenever elements scroll into view in either direction (onEnter / onEnterBack).
 */
export function scrambleBodyReveal(
  targets: gsap.DOMTarget,
  options?: {
    trigger?: gsap.DOMTarget | 'self' | false
    start?: string
    end?: string
    delay?: number
    staggerDelay?: number
  }
) {
  const elements = gsap.utils.toArray<HTMLElement>(targets)
  const useScrollTrigger = options?.trigger !== false

  elements.forEach((el, index) => {
    const original = el.dataset.scrambleOriginal ?? el.textContent ?? ''
    if (!original.trim()) return
    el.dataset.scrambleOriginal = original

    const duration = Math.min(1.05, Math.max(0.55, original.length * 0.009))
    const triggerTarget =
      options?.trigger && options.trigger !== 'self' ? options.trigger : el
    const delay =
      (options?.delay ?? 0) +
      (triggerTarget === el ? 0 : index * (options?.staggerDelay ?? 0.04))

    gsap.to(el, {
      duration,
      delay,
      ease: 'none',
      scrambleText: {
        text: original,
        chars: 'lowerCase',
        speed: 0.45,
        revealDelay: 0.08,
        tweenLength: false,
      },
      scrollTrigger: useScrollTrigger
        ? {
            trigger: triggerTarget,
            start: options?.start ?? 'top 92%',
            end: options?.end ?? 'bottom 8%',
            toggleActions: 'restart none restart none',
            invalidateOnRefresh: true,
            onLeave: (self) => {
              self.animation?.progress(1)
            },
            onLeaveBack: (self) => {
              self.animation?.progress(1)
            },
          }
        : undefined,
    })
  })

  if (useScrollTrigger && elements.length > 0) {
    scheduleScrollTriggerRefresh()
  }
}

export { Flip, gsap, ScrambleTextPlugin, ScrollSmoother, ScrollTrigger, SplitText, useGSAP }
