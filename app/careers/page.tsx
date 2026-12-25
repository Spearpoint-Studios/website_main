import type { Metadata } from 'next'
import { site } from '@/content/site'
import { openRoles } from '@/content/roles'
import { scenes } from '@/content/scenes'
import { Action } from '@/components/action'
import { DepthScene } from '@/components/depth-scene'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

// Roles can close on a date, so the list depends on when it is asked for.
// Prerendered at build time it would keep showing an expired role until the
// next deploy.
export const dynamic = 'force-dynamic'

function formatClosingDay(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
  }).format(Date.parse(iso))
}

export const metadata: Metadata = {
  title: `Careers at ${site.name}`,
  description: `Open roles at ${site.name}.`,
  openGraph: {
    title: `Careers at ${site.name}`,
    description: `Open roles at ${site.name}.`,
    url: 'https://spearpointstudio.com/careers',
    siteName: site.name,
    images: ['/brand/og.jpg'],
    type: 'website',
  },
}

export default function CareersPage() {
  const roles = openRoles()
  const hiring = roles.length > 0

  return (
    <>
      <SiteHeader />
      <main>
        <section className={hiring ? 'scene-page is-short' : 'scene-page'}>
          <DepthScene scene={scenes.town} priority />
          <div className="panel-shade" />
          <div className="shell">
            <h1 className="heading">{hiring ? 'Open roles' : 'Nothing open right now'}</h1>
            {hiring ? (
              <p className="lede">
                We are a small team, and everyone here owns something real. If one of these looks
                like you, tell us what you are good at.
              </p>
            ) : (
              <>
                <p className="lede">
                  We are a small team, so we only post a role when there is real work behind it. This
                  page updates the moment that changes.
                </p>
                <p className="lede">
                  You can still say hello and tell us what you are good at. We read everything.
                </p>
                <div className="actions">
                  <Action href={site.discordUrl} look="spear">Say hello on Discord</Action>
                  <Action href="/#contact">Send a message</Action>
                </div>
              </>
            )}
          </div>
        </section>

        {hiring ? (
          <div className="shell role-list">
            {roles.map((role) => (
              <article className="role" key={role.slug}>
                <div>
                  <h2>{role.title}</h2>
                  <p className="role-where">
                    {role.location}
                    {role.closesAt && `, applications close ${formatClosingDay(role.closesAt)}`}
                  </p>
                </div>
                <div className="role-text">
                  <p>{role.summary}</p>
                  {role.description?.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <Action href={`/?role=${role.slug}#contact`} look="spear">Apply</Action>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  )
}
