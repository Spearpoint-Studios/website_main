import Image from 'next/image'
import Link from 'next/link'
import { ViewTransition } from 'react'
import type { PostMeta } from '@/content/posts'
import { formatPostDate } from '@/lib/post-date'

export function PostCard({ meta }: { meta: PostMeta }) {
  return (
    <Link href={`/blog/${meta.slug}`} className={meta.cover ? 'post-card' : 'post-card is-plain'}>
      {meta.cover ? (
        <ViewTransition name={`cover-${meta.slug}`} share="morph" default="none">
          <div className="post-card-cover">
            <Image src={meta.cover.src} alt="" fill sizes="(min-width: 48rem) 50vw, 100vw" />
          </div>
        </ViewTransition>
      ) : null}
      <div className="post-card-body">
        <div className="post-row-when">
          <span className="tag">{meta.tag}</span>
          <time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
        </div>
        <h2>{meta.title}</h2>
        <p>{meta.excerpt}</p>
      </div>
    </Link>
  )
}
