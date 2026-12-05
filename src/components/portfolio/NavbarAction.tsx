'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'

export function NavbarAction() {
  return (
    <GlassButton
      asChild
      size="sm"
      material="tinted"
      className="bg-[#c8b273] text-[#022c22] font-semibold whitespace-nowrap shrink-0"
      icon={<HugeiconsIcon icon={ArrowUpRight01Icon} />}
    >
      <a
        href="https://github.com/OfficialDiLi"
        target="_blank"
        rel="me noopener noreferrer"
      >
        GitHub
      </a>
    </GlassButton>
  )
}
