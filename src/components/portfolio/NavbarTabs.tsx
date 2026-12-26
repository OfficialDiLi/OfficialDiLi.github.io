'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass'

export type NavTabId = 'home' | 'vision' | 'projects' | 'experience' | 'techstack' | 'contact'

export const NAV_OPTIONS: readonly { value: NavTabId; label: string }[] = [
  { value: 'home', label: 'Home' },
  { value: 'vision', label: 'Vision' },
  { value: 'projects', label: 'Projects' },
  { value: 'experience', label: 'Experience' },
  { value: 'techstack', label: 'Tech Stack' },
  { value: 'contact', label: 'Contact' },
]

const SECTION_IDS: readonly NavTabId[] = ['vision', 'projects', 'experience', 'contact']

function prefersSmoothBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export function navigateToNavTab(next: NavTabId, onLockedScroll?: () => void) {
  if (next === 'techstack') {
    if (!window.location.pathname.startsWith('/techstack')) {
      window.location.href = '/techstack'
    }
    return
  }

  const behavior = prefersSmoothBehavior()

  if (next === 'home') {
    if (window.location.pathname !== '/') {
      window.location.href = '/'
      return
    }
    onLockedScroll?.()
    window.scrollTo({ top: 0, behavior })
    if (window.location.hash) {
      window.history.pushState(null, '', '/')
    }
    return
  }

  const hash = `#${next}`
  if (window.location.pathname !== '/') {
    window.location.href = `/${hash}`
    return
  }

  const target = document.getElementById(next)
  if (!target) return

  onLockedScroll?.()
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 82)
  window.scrollTo({ top, behavior })
  window.history.pushState(null, '', hash)
}

export function NavbarTabs({ initialTab = 'home' }: { initialTab?: NavTabId }) {
  const [activeTab, setActiveTab] = useState<NavTabId>(initialTab)
  const lockUntilRef = useRef(0)

  useEffect(() => {
    const pathname = window.location.pathname
    if (pathname.startsWith('/techstack')) {
      setActiveTab('techstack')
      return
    }

    const hash = window.location.hash.replace('#', '') as NavTabId
    if (SECTION_IDS.includes(hash)) {
      lockUntilRef.current = performance.now() + 900
      setActiveTab(hash)
    }

    const visibleSections = new Set<NavTabId>()
    const sectionEls = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    )

    const resolveActive = () => {
      if (performance.now() < lockUntilRef.current) return
      if (window.scrollY < 100) {
        setActiveTab((prev) => (prev === 'home' ? prev : 'home'))
        return
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveTab((prev) => (prev === 'contact' ? prev : 'contact'))
        return
      }
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const id = SECTION_IDS[i]
        if (visibleSections.has(id)) {
          setActiveTab((prev) => (prev === id ? prev : id))
          return
        }
      }
    }

    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== 'undefined' && sectionEls.length > 0) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = entry.target.id as NavTabId
            if (entry.isIntersecting) visibleSections.add(id)
            else visibleSections.delete(id)
          }
          resolveActive()
        },
        {
          rootMargin: '-22% 0px -60% 0px',
          threshold: 0,
        }
      )
      sectionEls.forEach((el) => observer!.observe(el))
    }

    let scrollTimer: number | null = null
    const onScroll = () => {
      if (scrollTimer !== null) return
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null
        resolveActive()
      }, 60)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (scrollTimer !== null) window.clearTimeout(scrollTimer)
    }
  }, [])

  const handleSelect = (next: NavTabId) => {
    setActiveTab(next)
    navigateToNavTab(next, () => {
      lockUntilRef.current = performance.now() + 900
    })
  }

  const styledOptions = useMemo(
    () =>
      NAV_OPTIONS.map((item) => {
        const selected = item.value === activeTab
        return {
          value: item.value,
          'aria-label': item.label,
          label: (
            <span
              className={`whitespace-nowrap transition-colors duration-200 ${
                selected
                  ? 'text-[#031510]'
                  : 'text-[#a9bbb3] hover:text-[#f5f2ea]'
              }`}
            >
              {item.label}
            </span>
          ),
        }
      }),
    [activeTab]
  )

  return (
    <GlassTabs<NavTabId>
      aria-label="Primary navigation"
      size="sm"
      surface="hybrid"
      value={activeTab}
      onValueChange={handleSelect}
      options={styledOptions}
      highlightClassName="bg-[#c8b273]"
    />
  )
}
