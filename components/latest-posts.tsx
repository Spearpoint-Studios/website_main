import Image from 'next/image'
import Link from 'next/link'
import { ViewTransition } from 'react'
import { Action } from '@/components/action'
import { latestPosts } from '@/content/posts'
import { formatPostDate } from '@/lib/post-date'

export function LatestPosts() {
  const posts = latestPosts(3)
  if (posts.length === 0) return null

  return (
    <section className="section" id="latest">
      <div className="shell">
        <div className="section-head section-head-split">
          <h2 className="heading">Latest</h2>
          <Action href="/blog">Read all posts</Action>
        </div>
        <ol className="post-rows">
          {posts.map(({ meta }) => (
            <li key={meta.slug}>
              <Link href={`/blog/${meta.slug}`} className="post-row">
                <div className="post-row-when">
                  <span className="tag">{meta.tag}</span>
                  <time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
                </div>
                <div className="post-row-text">
                  <h3>{meta.title}</h3>
                  <p>{meta.excerpt}</p>
                </div>
                {meta.cover ? (
                  <ViewTransition name={`cover-${meta.slug}`} share="morph" default="none">
                    <div className="post-row-cover">
                      <Image src={meta.cover.src} alt="" fill sizes="(min-width: 60rem) 20rem, 100vw" />
                    </div>
                  </ViewTransition>
                ) : null}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
