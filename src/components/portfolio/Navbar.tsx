'use client'

import { useState } from 'react'
import { GlassCard, GlassSurfaceProvider } from '@/components/liquid-glass'
import { NavbarAction } from './NavbarAction'
import { NAV_OPTIONS, NavbarTabs, navigateToNavTab, type NavTabId } from './NavbarTabs'

export function Navbar({ initialTab = 'home' }: { initialTab?: NavTabId }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <GlassSurfaceProvider surface="hybrid">
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-6 lg:px-8 print:hidden">
        <div className="pointer-events-auto mx-auto max-w-7xl">
          <GlassCard
            surface="clear"
            tintColor="#031510b8"
            className="flex h-14 items-center justify-between gap-8 rounded-full px-4 text-[#f5f2ea] sm:px-5"
          >
            {/* Zone 1: Single-line Brand Wordmark */}
            <a
              href="/"
              className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-[#f5f2ea] transition-colors hover:text-[#c8b273]"
            >
              OfficialDiLi
            </a>

            {/* Zone 2: Liquid Glass v4 Navigation Tabs (5 concise links) */}
            <nav aria-label="Primary" className="hidden items-center md:flex">
              <NavbarTabs initialTab={initialTab} />
            </nav>

            {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
            <div className="flex shrink-0 items-center gap-2">
              <NavbarAction />

              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#f5f2ea] transition-colors hover:bg-white/10 md:hidden"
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

          {/* Mobile Floating Liquid Glass v4 Drawer */}
          {mobileOpen && (
            <GlassCard
              surface="clear"
              tintColor="#031510e0"
              className="mt-2 rounded-2xl p-3 text-[#f5f2ea] md:hidden"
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
                    className="w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#f5f2ea] transition-colors hover:bg-white/10 hover:text-[#c8b273]"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </GlassCard>
          )}
        </div>
      </header>
    </GlassSurfaceProvider>
  )
}
