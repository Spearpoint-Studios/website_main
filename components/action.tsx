import Link from 'next/link'

type ActionProps = {
  href: string
  children: React.ReactNode
  // `spear` is the one main action in a view, `line` is everything else.
  look?: 'spear' | 'line'
}

export function Action({ href, children, look = 'line' }: ActionProps) {
  const className = `action action-${look}`
  if (/^https?:/.test(href)) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    )
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  )
}
