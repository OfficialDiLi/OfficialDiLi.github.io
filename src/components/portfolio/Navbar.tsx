'use client'

import { useEffect, useMemo, useState } from 'react'
import { GlassCard } from '@/components/liquid-glass'
import { NavbarAction } from './NavbarAction'
import { NAV_OPTIONS, NavbarTabs, navigateToNavTab, type NavTabId } from './NavbarTabs'

const DARK_SECTION_IDS = ['vision', 'focus'] as const

export function Navbar({ initialTab = 'home' }: { initialTab?: NavTabId }) {
  const [overDark, setOverDark] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    let rafId = 0

    const checkBackdropTone = () => {
      rafId = 0
      let isDark = false
      for (const id of DARK_SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= 48 && rect.bottom >= 20) {
          isDark = true
          break
        }
      }
      setOverDark((prev) => (prev === isDark ? prev : isDark))
    }

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(checkBackdropTone)
      }
    }

    checkBackdropTone()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const navOptics = useMemo(
    () =>
      overDark
        ? {
            borderColor: '#ffffff',
            borderAlpha: 0.24,
            outlineColor: '#022c22',
            outlineAlpha: 0.3,
          }
        : {
            borderColor: '#022c22',
            borderAlpha: 0.14,
            outlineColor: '#ffffff',
            outlineAlpha: 0.55,
          },
    [overDark]
  )

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-6 lg:px-8">
      <div className="pointer-events-auto mx-auto max-w-7xl">
        <GlassCard
          tint={0}
          blur={4}
          optics={navOptics}
          className={`flex h-14 items-center justify-between gap-4 rounded-2xl px-4 transition-colors duration-200 sm:rounded-full sm:px-5 ${
            overDark
              ? 'border-[#ffffff]/20 bg-[#022c22]/55 text-[#f9f7f1]'
              : 'border-[#022c22]/12 bg-[#f9f7f1]/55 text-[#022c22]'
          }`}
        >
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            className={`shrink-0 whitespace-nowrap text-lg font-bold tracking-tight transition-colors ${
              overDark
                ? 'text-[#c8b273] hover:text-[#E3AD00]'
                : 'text-[#022c22] hover:text-[#064e3b]'
            }`}
          >
            OfficialDiLi
          </a>

          {/* Zone 2: Liquid Glass Navigation Tabs */}
          <nav aria-label="Primary" className="hidden items-center md:flex">
            <NavbarTabs initialTab={initialTab} overDark={overDark} />
          </nav>

          {/* Zone 3: Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <NavbarAction />

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors md:hidden ${
                overDark
                  ? 'text-[#f9f7f1] hover:bg-white/10'
                  : 'text-[#022c22] hover:bg-[#022c22]/8'
              }`}
            >
              {!mobileOpen ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </GlassCard>

        {/* Mobile Liquid Glass Drawer */}
        {mobileOpen && (
          <GlassCard
            tint={0.14}
            blur={6}
            optics={navOptics}
            className={`mt-2 rounded-2xl p-3 md:hidden ${
              overDark
                ? 'border-[#ffffff]/20 bg-[#022c22]/80 text-[#f9f7f1]'
                : 'border-[#022c22]/15 bg-[#f9f7f1]/85 text-[#022c22]'
            }`}
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    navigateToNavTab(item.value)
                  }}
                  className={`w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    overDark
                      ? 'text-[#f9f7f1] hover:bg-white/10'
                      : 'text-[#022c22] hover:bg-[#022c22]/8'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </GlassCard>
        )}
      </div>
    </header>
  )
}
