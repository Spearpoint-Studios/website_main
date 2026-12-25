import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { site } from '@/content/site'
import { allPosts, postBySlug } from '@/content/posts'
import { Action } from '@/components/action'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Countdown } from '@/components/countdown'

type TimerPageProps = { params: Promise<{ slug: string }> }

// Only posts that carry a countdown get a timer page; every other slug 404s.
export const dynamicParams = false

export function generateStaticParams() {
  return allPosts()
    .filter((post) => post.meta.countdown)
    .map((post) => ({ slug: post.meta.slug }))
}

export async function generateMetadata({ params }: TimerPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = postBySlug(slug)
  if (!post?.meta.countdown) return {}

  const { meta } = post
  const title = `Countdown: ${meta.title} — ${site.name}`

  return {
    title,
    description: meta.excerpt,
    openGraph: {
      title: `Countdown: ${meta.title}`,
      description: meta.excerpt,
      url: `https://spearpointstudio.com/blog/${meta.slug}/timer`,
      siteName: site.name,
      images: [meta.cover?.src ?? '/brand/og.jpg'],
      type: 'website',
    },
  }
}

export default async function TimerPage({ params }: TimerPageProps) {
  const { slug } = await params
  const post = postBySlug(slug)
  if (!post?.meta.countdown) notFound()

  const { meta } = post
  const countdown = meta.countdown!

  return (
    <>
      <SiteHeader />
      <main className="shell page">
        <header className="page-head">
          <h1 className="heading">{meta.title}</h1>
        </header>
        <Countdown at={countdown.at} label={countdown.label} />
        <div className="actions timer-foot">
          <Action href={`/blog/${meta.slug}`}>Read the announcement</Action>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
