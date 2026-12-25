'use client'

import { useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { site } from '@/content/site'

const LINKS = [
  { href: '/#game', label: 'Game' },
  { href: '/blog', label: 'Blog' },
  { href: '/careers', label: 'Careers' },
  { href: '/#contact', label: 'Contact' },
] as const

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}

// Clear while a scene fills the screen, since scenes carry their own shading,
// and solid as soon as text slides beneath it.
function contentIsBeneath(): boolean {
  const scene = document.querySelector('.stage, .scene-page')
  if (window.scrollY <= 24) return false
  return !scene || scene.getBoundingClientRect().bottom < window.innerHeight
}

export function SiteHeader() {
  const pathname = usePathname()
  const solid = useSyncExternalStore(subscribe, contentIsBeneath, () => false)

  return (
    <header className={solid ? 'hd is-solid' : 'hd'}>
      <div className="shell hd-in">
        <Link href="/" className="hd-brand" aria-label={`${site.name}, home`}>
          <Image src="/brand/mark.png" alt="" width={28} height={28} priority />
          <span>{site.name}</span>
        </Link>
        <nav className="hd-nav" aria-label="Main">
          {LINKS.map(({ href, label }) => {
            const current = pathname === href || pathname.startsWith(`${href}/`)
            return (
              <Link key={href} href={href} aria-current={current ? 'page' : undefined}>
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
