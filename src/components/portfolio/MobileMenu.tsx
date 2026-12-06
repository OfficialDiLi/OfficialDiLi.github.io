'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Menu01Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu'

const NAV_ITEMS = [
  { label: 'Vision', href: '/#vision' },
  { label: 'About', href: '/#about' },
  { label: 'Focus', href: '/#projects' },
  { label: 'Projects', href: '/#featured-projects' },
  { label: 'Tech Stack', href: '/techstack' },
]

export function MobileMenu() {
  return (
    <div className="md:hidden">
      <GlassDropdownMenu tempo="quick">
        <GlassDropdownMenuTrigger asChild>
          <GlassButton
            size="sm"
            tint={0.28}
            aria-label="Open navigation menu"
            className="w-10 !px-0 text-[#f9f7f1]"
            icon={<HugeiconsIcon icon={Menu01Icon} />}
          />
        </GlassDropdownMenuTrigger>

        <GlassDropdownMenuContent align="end" className="z-[100] min-w-48">
          {NAV_ITEMS.map((item) => (
            <GlassDropdownMenuItem
              key={item.href}
              onSelect={() => {
                window.location.assign(item.href)
              }}
            >
              {item.label}
            </GlassDropdownMenuItem>
          ))}
          <GlassDropdownMenuSeparator />
          <GlassDropdownMenuItem
            onSelect={() => {
              window.location.assign('/#contact')
            }}
          >
            Contact
          </GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </div>
  )
}
