import type { Metadata } from 'next'
import { Action } from '@/components/action'
import { DepthScene } from '@/components/depth-scene'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { scenes } from '@/content/scenes'
import { site } from '@/content/site'

export const metadata: Metadata = { title: `Page not found at ${site.name}` }

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="scene-page">
          <DepthScene scene={scenes.forest} priority />
          <div className="panel-shade" />
          <div className="shell">
            <h1 className="heading">This page does not exist</h1>
            <p className="lede">The link may be old, or the page may have moved.</p>
            <div className="actions">
              <Action href="/" look="spear">Go to the home page</Action>
              <Action href="/blog">Read the blog</Action>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
