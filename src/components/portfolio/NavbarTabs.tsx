'use client'

import { useEffect, useRef, useState } from 'react'
import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass/glass-tabs'
import { ScrollSmoother } from '@/lib/gsap'

export type NavTabId = 'home' | 'vision' | 'about' | 'projects' | 'focus' | 'techstack' | 'contact'

export const NAV_OPTIONS: readonly GlassTabOption<NavTabId>[] = [
  { value: 'home', label: 'Home' },
  { value: 'vision', label: 'Vision' },
  { value: 'about', label: 'About' },
  { value: 'projects', label: 'Projects' },
  { value: 'focus', label: 'Focus' },
  { value: 'techstack', label: 'Tech Stack' },
  { value: 'contact', label: 'Contact' },
]

const SECTION_IDS: readonly NavTabId[] = ['vision', 'about', 'projects', 'focus', 'contact']

export function navigateToNavTab(next: NavTabId, onLockedScroll?: () => void) {
  if (next === 'techstack') {
    if (!window.location.pathname.startsWith('/techstack')) {
      window.location.href = '/techstack'
    }
    return
  }

  if (next === 'home') {
    if (window.location.pathname !== '/') {
      window.location.href = '/'
      return
    }
    onLockedScroll?.()
    const smoother = ScrollSmoother.get()
    if (smoother) {
      smoother.scrollTo(0, true)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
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
  const smoother = ScrollSmoother.get()
  if (smoother) {
    smoother.scrollTo(target, true, 'top 76px')
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  window.history.pushState(null, '', hash)
}

export function NavbarTabs({
  initialTab = 'home',
  overDark = false,
}: {
  initialTab?: NavTabId
  overDark?: boolean
}) {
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

    let rafId = 0
    const updateFromScroll = () => {
      rafId = 0
      if (performance.now() < lockUntilRef.current) return

      const scrollY = window.scrollY
      if (scrollY < 120) {
        setActiveTab((prev) => (prev === 'home' ? prev : 'home'))
        return
      }

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveTab((prev) => (prev === 'contact' ? prev : 'contact'))
        return
      }

      let current: NavTabId = 'home'
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= 160) {
          current = id
        }
      }

      setActiveTab((prev) => (prev === current ? prev : current))
    }

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const handleSelect = (next: NavTabId) => {
    setActiveTab(next)
    navigateToNavTab(next, () => {
      lockUntilRef.current = performance.now() + 900
    })
  }

  return (
    <GlassTabs<NavTabId>
      aria-label="Primary navigation"
      size="sm"
      value={activeTab}
      onValueChange={handleSelect}
      options={NAV_OPTIONS}
      highlightClassName={
        overDark
          ? 'bg-[#043d30] ring-1 ring-white/25'
          : 'bg-[#022c22]'
      }
      className={
        overDark
          ? "!bg-white/[0.06] [&_[aria-checked='false']]:!text-[#f9f7f1]/80 [&_[aria-checked='false']]:hover:!text-[#f9f7f1] [&_[aria-checked='true']]:!text-[#f9f7f1]"
          : "!bg-[#022c22]/[0.04] [&_[aria-checked='false']]:!text-[#022c22]/80 [&_[aria-checked='false']]:hover:!text-[#022c22] [&_[aria-checked='true']]:!text-[#f9f7f1]"
      }
    />
  )
}
