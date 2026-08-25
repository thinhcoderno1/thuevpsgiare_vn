/* eslint-disable @next/next/no-img-element */

import Link from 'next/link'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { getMediaURL, getRelationshipName, type CMSPost } from '@/lib/cms'

function formatDate(value?: string | null) {
  if (!value) return null
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

export function PostCard({ post }: { post: CMSPost }) {
  const image = getMediaURL(post.featuredImage, 'card')
  const category = getRelationshipName(post.category)
  const date = formatDate(post.publishedAt || post.createdAt)

  return (
    <article className="card-hover-effect flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <Link href={`/blog/${post.slug}/`} className="block aspect-[16/9] overflow-hidden bg-surface-blue">
        {image ? (
          <img
            src={image}
            alt={typeof post.featuredImage === 'object' ? post.featuredImage.alt : post.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center font-heading text-lg font-bold text-brand-700">
            Fast Byte Blog
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-medium text-ink-400">
          {category && <span className="rounded-pill bg-brand-50 px-3 py-1 text-brand-700">{category}</span>}
          {date && <span className="flex items-center gap-1.5"><CalendarDays size={14} />{date}</span>}
        </div>
        <h2 className="text-xl font-bold leading-snug text-ink-900">
          <Link href={`/blog/${post.slug}/`} className="transition-colors hover:text-brand-700">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-ink-500">{post.excerpt}</p>
        <Link
          href={`/blog/${post.slug}/`}
          className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900"
        >
          Đọc bài viết <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  )
}
