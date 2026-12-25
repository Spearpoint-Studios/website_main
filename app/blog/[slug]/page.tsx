import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'
import type { Metadata } from 'next'
import { site } from '@/content/site'
import { allPosts, postBySlug } from '@/content/posts'
import { formatPostDate } from '@/lib/post-date'
import { Action } from '@/components/action'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

type PostPageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return allPosts().map((post) => ({ slug: post.meta.slug }))
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = postBySlug(slug)
  if (!post) return {}

  const { meta } = post
  const title = `${meta.title} — ${site.name}`

  return {
    title,
    description: meta.excerpt,
    openGraph: {
      title: meta.title,
      description: meta.excerpt,
      url: `https://spearpointstudio.com/blog/${meta.slug}`,
      siteName: site.name,
      images: [meta.cover?.src ?? '/brand/og.jpg'],
      type: 'article',
      publishedTime: meta.date,
    },
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params
  const post = postBySlug(slug)
  if (!post) notFound()

  const { meta, default: Body } = post

  return (
    <>
      <SiteHeader />
      <main className="shell page post-page">
        <article>
          <header className="page-head">
            <div className="post-row-when">
              <span className="tag">{meta.tag}</span>
              <time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
            </div>
            <h1 className="heading">{meta.title}</h1>
            {meta.countdown ? (
              <Action href={`/blog/${meta.slug}/timer`}>Open the countdown</Action>
            ) : null}
          </header>

          {meta.cover ? (
            <ViewTransition name={`cover-${meta.slug}`} share="morph" default="none">
              <div className="post-cover">
                <Image
                  src={meta.cover.src}
                  alt={meta.cover.alt}
                  width={1920}
                  height={1080}
                  sizes="(min-width: 72rem) 68rem, 100vw"
                  priority
                />
              </div>
            </ViewTransition>
          ) : null}

          <div className="prose">
            <Body />
          </div>
        </article>

        <div className="post-foot">
          <Action href="/blog">All posts</Action>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
