import type { Metadata } from 'next'
import { site } from '@/content/site'
import { allPosts } from '@/content/posts'
import { Action } from '@/components/action'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { PostCard } from '@/components/post-card'

const TITLE = `Devlog — ${site.name}`
const DESCRIPTION = 'Notes on what Spearpoint Studio is building, written while it is being built.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://spearpointstudio.com/blog',
    siteName: site.name,
    images: ['/brand/og.jpg'],
    type: 'website',
  },
}

export default function BlogPage() {
  const posts = allPosts()

  return (
    <>
      <SiteHeader />
      <main className="shell page">
        <div className="page-head">
          <h1 className="heading">What we are building</h1>
          <p className="lede">
            Notes from the studio, written while the work is still in progress rather than after it
            is finished.
          </p>
          {posts.length === 0 ? (
            <>
              <p className="lede">
                Nothing is posted yet. Until then, the day-to-day conversation happens in Discord,
                and you are welcome to join it.
              </p>
              <div className="actions">
                <Action href={site.discordUrl} look="spear">Join the Discord</Action>
              </div>
            </>
          ) : null}
        </div>
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post.meta.slug} meta={post.meta} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
