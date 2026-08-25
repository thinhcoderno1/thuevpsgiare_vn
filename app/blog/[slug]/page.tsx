/* eslint-disable @next/next/no-img-element */

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, UserRound } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { RichText } from '@/components/blog/RichText'
import { getMediaURL, getPostBySlug, getRelationshipName } from '@/lib/cms'

type PageProps = { params: { slug: string } }

function formatDate(value?: string | null) {
  if (!value) return null
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug)
  if (!post) return { title: 'Không tìm thấy bài viết' }

  const seoImage = getMediaURL(post.seo?.ogImage, 'social') || getMediaURL(post.featuredImage, 'social')
  const canonical = post.seo?.canonical || `/blog/${post.slug}/`
  const title = post.seo?.title || post.title
  const description = post.seo?.description || post.excerpt

  return {
    title,
    description,
    alternates: { canonical },
    robots: post.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: 'article',
      url: canonical,
      title,
      description,
      publishedTime: post.publishedAt || post.createdAt,
      modifiedTime: post.updatedAt,
      images: seoImage ? [{ url: seoImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: seoImage ? [seoImage] : undefined,
    },
  }
}

export const revalidate = 300

export default async function BlogPostPage({ params }: PageProps) {
  const post = await getPostBySlug(params.slug)
  if (!post) notFound()

  const image = getMediaURL(post.featuredImage)
  const category = getRelationshipName(post.category)
  const author = getRelationshipName(post.author) || 'Fast Byte'
  const date = formatDate(post.publishedAt || post.createdAt)
  const canonical = post.seo?.canonical || `https://thuevpsgiare.vn/blog/${post.slug}/`

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.seo?.description || post.excerpt,
    image: image ? [image] : undefined,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: canonical,
    author: { '@type': 'Person', name: author },
    publisher: { '@type': 'Organization', name: 'Fast Byte', url: 'https://thuevpsgiare.vn' },
  }

  return (
    <div className="bg-surface-subtle py-10 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <Container className="max-w-[980px]">
        <Link href="/blog/" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900">
          <ArrowLeft size={16} /> Quay lại Blog
        </Link>

        <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          {image && (
            <img
              src={image}
              alt={typeof post.featuredImage === 'object' ? post.featuredImage.alt : post.title}
              className="aspect-[16/8] w-full object-cover"
            />
          )}
          <div className="px-6 py-9 md:px-12 md:py-12 lg:px-16">
            {category && <span className="rounded-pill bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700">{category}</span>}
            <h1 className="mt-5 text-balance text-3xl font-extrabold leading-tight text-brand-900 md:text-5xl">{post.title}</h1>
            <p className="mt-5 text-lg leading-8 text-ink-500">{post.excerpt}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-line pb-7 text-sm text-ink-400">
              <span className="flex items-center gap-2"><UserRound size={16} />{author}</span>
              {date && <span className="flex items-center gap-2"><CalendarDays size={16} />{date}</span>}
            </div>
            <RichText content={post.content} />
          </div>
        </article>
      </Container>
    </div>
  )
}
