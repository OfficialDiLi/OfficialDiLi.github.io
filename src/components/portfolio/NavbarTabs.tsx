'use client'

import { useEffect, useState } from 'react'
import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass'

type NavRoute =
  | '/#vision'
  | '/#about'
  | '/#projects'
  | '/#featured-projects'
  | '/techstack'
  | '/#contact'

const NAV_OPTIONS: readonly GlassTabOption<NavRoute>[] = [
  { value: '/#vision', label: 'Vision' },
  { value: '/#about', label: 'About' },
  { value: '/#projects', label: 'Focus' },
  { value: '/#featured-projects', label: 'Projects' },
  { value: '/techstack', label: 'Tech Stack' },
  { value: '/#contact', label: 'Contact' },
]

const SECTION_IDS: { id: string; route: NavRoute }[] = [
  { id: 'vision', route: '/#vision' },
  { id: 'about', route: '/#about' },
  { id: 'projects', route: '/#projects' },
  { id: 'featured-projects', route: '/#featured-projects' },
  { id: 'contact', route: '/#contact' },
]

function resolveRoute(): NavRoute | null {
  if (typeof window === 'undefined') return null
  const { pathname, hash } = window.location

  if (pathname.startsWith('/techstack')) return '/techstack'
  if (pathname.startsWith('/projects')) return '/#featured-projects'

  const matched = SECTION_IDS.find((s) => `#${s.id}` === hash)
  return matched ? matched.route : null
}

export function NavbarTabs() {
  const [active, setActive] = useState<NavRoute | null>(null)

  useEffect(() => {
    setActive(resolveRoute())

    const onHashChange = () => setActive(resolveRoute())
    window.addEventListener('hashchange', onHashChange)

    if (window.location.pathname !== '/') {
      return () => window.removeEventListener('hashchange', onHashChange)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

        if (visible) {
          const match = SECTION_IDS.find((s) => s.id === visible.target.id)
          if (match) setActive(match.route)
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0.1, 0.4] },
    )

    SECTION_IDS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      window.removeEventListener('hashchange', onHashChange)
      observer.disconnect()
    }
  }, [])

  function handleSelect(next: NavRoute) {
    setActive(next)

    if (next.startsWith('/#') && window.location.pathname === '/') {
      const targetId = next.slice(2)
      const el = document.getElementById(targetId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        window.history.replaceState(null, '', next)
        return
      }
    }

    window.location.assign(next)
  }

  return (
    <nav aria-label="Primary" className="hidden md:flex">
      <GlassTabs
        aria-label="Primary navigation"
        size="sm"
        value={active}
        onValueChange={handleSelect}
        options={NAV_OPTIONS}
        highlightClassName="bg-[#c8b273]/30"
        className="border border-white/10 bg-white/10 [&_[role=radio]]:text-[#f9f7f1]/80 [&_[role=radio]:hover]:text-[#c8b273] [&_[role=radio][aria-checked=true]]:text-[#f9f7f1]"
      />
    </nav>
  )
}
