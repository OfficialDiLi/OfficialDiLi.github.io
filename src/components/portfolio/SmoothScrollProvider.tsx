'use client'

import {
  gsap,
  MOTION_SAFE_QUERY,
  ScrollSmoother,
  ScrollTrigger,
  SMOOTHER_READY_EVENT,
  useGSAP,
} from '@/lib/gsap'

export function SmoothScrollProvider() {
  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add(MOTION_SAFE_QUERY, () => {
      const wrapper = document.getElementById('smooth-wrapper')
      const content = document.getElementById('smooth-content')
      if (!wrapper || !content) return

      const smoother = ScrollSmoother.create({
        wrapper,
        content,
        smooth: 1.15,
        smoothTouch: 0.1,
        effects: false,
        ignoreMobileResize: true,
      })

      window.dispatchEvent(new CustomEvent(SMOOTHER_READY_EVENT))

      requestAnimationFrame(() => {
        ScrollTrigger.refresh()
        if (window.location.hash) {
          const target = document.querySelector(window.location.hash)
          if (target) {
            smoother.scrollTo(target, false, 'top 72px')
          }
        }
      })

      const handleAnchorClick = (event: MouseEvent) => {
        const anchor = (event.target as HTMLElement | null)?.closest('a')
        if (!anchor) return

        const href = anchor.getAttribute('href')
        if (!href) return

        let hash = ''
        if (href.startsWith('#') && href.length > 1) {
          hash = href
        } else if (href.startsWith('/#') && window.location.pathname === '/') {
          hash = href.slice(1)
        }

        if (!hash) return

        const target = document.querySelector(hash)
        if (!target) return

        event.preventDefault()
        smoother.scrollTo(target, true, 'top 72px')
        window.history.pushState(null, '', hash)
      }

      document.addEventListener('click', handleAnchorClick)

      return () => {
        document.removeEventListener('click', handleAnchorClick)
        smoother.kill()
      }
    })
  }, [])

  return null
}
