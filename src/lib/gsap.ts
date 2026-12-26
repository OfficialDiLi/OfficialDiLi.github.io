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
 * Attaches GPU-composited ScrollTrigger scrub parallax to `[data-parallax-speed]` elements
 * within `scope` without relying on ScrollSmoother main-thread scroll hijacking.
 */
export function registerParallaxOrbs(scope: HTMLElement | null): () => void {
  if (!scope || typeof window === 'undefined') return () => {}

  const targets = gsap.utils.toArray<HTMLElement>('[data-parallax-speed]', scope)
  const tweens: gsap.core.Tween[] = []

  targets.forEach((el) => {
    const rawSpeed = Number.parseFloat(el.dataset.parallaxSpeed ?? '')
    if (!Number.isFinite(rawSpeed) || rawSpeed === 1) return

    const delta = (1 - rawSpeed) * 120
    const tween = gsap.to(el, {
      y: delta,
      ease: 'none',
      force3D: true,
      scrollTrigger: {
        trigger: scope,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
    tweens.push(tween)
  })

  return () => {
    tweens.forEach((tween) => {
      tween.scrollTrigger?.kill()
      tween.kill()
    })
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

const DECIPHER_NARROW = 'iljtfr'
const DECIPHER_WIDE = 'mw'
const DECIPHER_DIGITS = '0123456789'
const DECIPHER_UPPER = 'ABCDEFGHKNPQRSTXYZ'
const DECIPHER_LOWER = 'acdeghknopqrsuvxzy'

function pickMatchedGlyph(ch: string, seed: number): string {
  if (ch >= '0' && ch <= '9') {
    return DECIPHER_DIGITS[Math.abs(seed) % DECIPHER_DIGITS.length] ?? '0'
  }
  if (ch === 'i' || ch === 'l' || ch === 'j' || ch === 't' || ch === 'f' || ch === 'r') {
    return DECIPHER_NARROW[Math.abs(seed) % DECIPHER_NARROW.length] ?? 'i'
  }
  if (ch === 'm' || ch === 'w') {
    return DECIPHER_WIDE[Math.abs(seed) % DECIPHER_WIDE.length] ?? 'm'
  }
  if (ch >= 'A' && ch <= 'Z') {
    return DECIPHER_UPPER[Math.abs(seed) % DECIPHER_UPPER.length] ?? 'A'
  }
  if (ch >= 'a' && ch <= 'z') {
    return DECIPHER_LOWER[Math.abs(seed) % DECIPHER_LOWER.length] ?? 'a'
  }
  return ch
}

interface ActiveDecipher {
  cancel: () => void
}

const activeDeciphers = new WeakMap<HTMLElement, ActiveDecipher>()

/**
 * Performs a zero-layout-shift left-to-right decipher reveal from the first character.
 * An invisible in-flow sizer locks the exact final width, line breaks, and height so
 * surrounding cards and grids never resize or reflow mid-animation.
 */
export function decipherText(
  el: HTMLElement,
  targetText?: string,
  options?: {
    duration?: number
    delay?: number
    cursorLength?: number
    cursorColor?: string
    scrollTrigger?: ScrollTrigger.Vars
  }
): () => void {
  const previous = activeDeciphers.get(el)
  if (previous) {
    previous.cancel()
  }

  const rawText = targetText ?? el.dataset.scrambleOriginal ?? el.textContent ?? ''
  const original = rawText.replace(/\s+/g, ' ').trim()
  if (!original) return () => {}
  el.dataset.scrambleOriginal = original

  const duration =
    options?.duration ?? Math.min(0.82, Math.max(0.32, original.length * 0.0055))
  const delay = options?.delay ?? 0
  const cursorLength = options?.cursorLength ?? Math.min(3, Math.max(1, Math.round(original.length * 0.08)))
  const cursorColor = options?.cursorColor ?? '#c8b273'

  const prevAriaLabel = el.getAttribute('aria-label')
  const prevInlinePosition = el.style.position
  let mounted = false
  let finished = false
  let safetyTimer: number | null = null
  let tween: gsap.core.Tween | null = null

  let revealedSpan: HTMLSpanElement | null = null
  let cursorSpan: HTMLSpanElement | null = null
  let tailSpan: HTMLSpanElement | null = null

  const state = { progress: 0 }
  let lastRevealIdx = -1
  let lastFlickerTick = -1

  const restore = () => {
    if (finished) return
    finished = true
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer)
      safetyTimer = null
    }
    if (activeDeciphers.get(el) === controller) {
      activeDeciphers.delete(el)
    }
    if (!el.isConnected) return
    if (mounted) {
      el.textContent = original
      el.style.position = prevInlinePosition
      if (prevAriaLabel === null) {
        el.removeAttribute('aria-label')
      } else {
        el.setAttribute('aria-label', prevAriaLabel)
      }
      mounted = false
    } else if (targetText !== undefined && el.textContent !== original) {
      el.textContent = original
    }
  }

  const controller: ActiveDecipher = {
    cancel: () => {
      tween?.scrollTrigger?.kill()
      tween?.kill()
      restore()
    },
  }
  activeDeciphers.set(el, controller)

  const mountLayers = () => {
    if (mounted || finished || !el.isConnected) return
    const computed = window.getComputedStyle(el)
    if (computed.position === 'static') {
      el.style.position = 'relative'
    }
    el.setAttribute('aria-label', original)

    const sizer = document.createElement('span')
    sizer.setAttribute('aria-hidden', 'true')
    sizer.style.visibility = 'hidden'
    sizer.textContent = original

    const overlay = document.createElement('span')
    overlay.setAttribute('aria-hidden', 'true')
    overlay.style.position = 'absolute'
    overlay.style.inset = '0'
    overlay.style.overflow = 'hidden'
    overlay.style.pointerEvents = 'none'
    overlay.style.textAlign = 'inherit'
    overlay.style.paddingTop = computed.paddingTop
    overlay.style.paddingRight = computed.paddingRight
    overlay.style.paddingBottom = computed.paddingBottom
    overlay.style.paddingLeft = computed.paddingLeft

    revealedSpan = document.createElement('span')
    cursorSpan = document.createElement('span')
    cursorSpan.style.color = cursorColor
    tailSpan = document.createElement('span')
    tailSpan.style.color = 'transparent'
    tailSpan.style.userSelect = 'none'

    overlay.appendChild(revealedSpan)
    overlay.appendChild(cursorSpan)
    overlay.appendChild(tailSpan)

    el.textContent = ''
    el.appendChild(sizer)
    el.appendChild(overlay)
    mounted = true

    safetyTimer = window.setTimeout(() => {
      restore()
    }, Math.round(duration * 1000) + 250)
  }

  const renderFrame = (progress: number) => {
    if (finished || !revealedSpan || !cursorSpan || !tailSpan) return
    const total = original.length
    const revealIdx = Math.min(total, Math.floor(progress * total))
    const flickerTick = Math.floor(performance.now() / 42)
    if (revealIdx === lastRevealIdx && flickerTick === lastFlickerTick) return
    lastRevealIdx = revealIdx
    lastFlickerTick = flickerTick

    const cursorEnd = Math.min(total, revealIdx + cursorLength)
    revealedSpan.textContent = original.slice(0, revealIdx)

    let cursorOut = ''
    for (let i = revealIdx; i < cursorEnd; i++) {
      const ch = original[i] ?? ''
      if (ch === ' ') {
        cursorOut += ' '
      } else {
        cursorOut += pickMatchedGlyph(ch, i * 17 + flickerTick * 31)
      }
    }
    cursorSpan.textContent = cursorOut
    tailSpan.textContent = original.slice(cursorEnd)
  }

  tween = gsap.to(state, {
    progress: 1,
    duration,
    delay,
    ease: 'none',
    scrollTrigger: options?.scrollTrigger,
    onStart: () => {
      mountLayers()
      renderFrame(0)
    },
    onUpdate: () => {
      if (!mounted) mountLayers()
      renderFrame(state.progress)
    },
    onComplete: restore,
    onInterrupt: restore,
  })

  return controller.cancel
}

/**
 * Applies zero-reflow left-to-right deciphering to section and card body paragraphs
 * so text writes in from the first character without changing line breaks or layout height.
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
): () => void {
  const elements = gsap.utils.toArray<HTMLElement>(targets)
  const useScrollTrigger = options?.trigger !== false
  const cleanups: Array<() => void> = []

  elements.forEach((el, index) => {
    const raw = el.dataset.scrambleOriginal ?? el.textContent ?? ''
    if (!raw.trim()) return

    const triggerTarget =
      options?.trigger && options.trigger !== 'self' ? options.trigger : el
    const delay =
      (options?.delay ?? 0) +
      (triggerTarget === el ? 0 : index * (options?.staggerDelay ?? 0.04))

    const cleanup = decipherText(el, raw, {
      delay,
      scrollTrigger: useScrollTrigger
        ? {
            trigger: triggerTarget,
            start: options?.start ?? 'top 90%',
            once: true,
          }
        : undefined,
    })
    cleanups.push(cleanup)
  })

  return () => {
    cleanups.forEach((fn) => fn())
  }
}

export { Flip, gsap, ScrambleTextPlugin, ScrollSmoother, ScrollTrigger, SplitText, useGSAP }
