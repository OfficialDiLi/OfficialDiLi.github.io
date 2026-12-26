'use client'

import { useEffect } from 'react'
import { ScrollTrigger } from '@/lib/gsap'

export function SmoothScrollProvider() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scrollToHash = (hash: string, smooth: boolean) => {
      const target = document.querySelector(hash)
      if (!target) return
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76)
      window.scrollTo({
        top,
        behavior: smooth && !prefersReduced ? 'smooth' : 'auto',
      })
    }

    if (window.location.hash) {
      requestAnimationFrame(() => {
        scrollToHash(window.location.hash, false)
      })
    }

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
      scrollToHash(hash, true)
      window.history.pushState(null, '', hash)
    }

    document.addEventListener('click', handleAnchorClick)

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)

    return () => {
      window.clearTimeout(refreshId)
      document.removeEventListener('click', handleAnchorClick)
    }
  }, [])

  return null
}
