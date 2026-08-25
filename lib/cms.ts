export type CMSMedia = {
  id: number | string
  alt: string
  caption?: string | null
  url?: string | null
  width?: number | null
  height?: number | null
  sizes?: {
    thumbnail?: { url?: string | null; width?: number | null; height?: number | null }
    card?: { url?: string | null; width?: number | null; height?: number | null }
    social?: { url?: string | null; width?: number | null; height?: number | null }
  } | null
}

export type CMSCategory = {
  id: number | string
  name: string
  slug: string
  description?: string | null
}

export type CMSAuthor = {
  id: number | string
  name?: string | null
}

export type RichTextNode = {
  type?: string
  text?: string
  tag?: string
  format?: number | string
  url?: string
  newTab?: boolean
  children?: RichTextNode[]
  value?: CMSMedia | number | string
  fields?: {
    url?: string
    newTab?: boolean
  }
  [key: string]: unknown
}

export type CMSPost = {
  id: number | string
  title: string
  slug: string
  excerpt: string
  featuredImage: CMSMedia | number | string
  content: { root?: RichTextNode }
  category: CMSCategory | number | string
  author: CMSAuthor | number | string
  publishedAt?: string | null
  featured?: boolean | null
  updatedAt: string
  createdAt: string
  _status?: 'draft' | 'published'
  seo?: {
    title?: string | null
    description?: string | null
    canonical?: string | null
    ogImage?: CMSMedia | number | string | null
    noIndex?: boolean | null
  } | null
}

type PaginatedResponse<T> = {
  docs: T[]
  totalDocs: number
  totalPages: number
  page: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

const cmsURL = (process.env.PAYLOAD_CMS_URL || 'http://localhost:3001').replace(/\/$/, '')

async function fetchCMS<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${cmsURL}${path}`, {
      next: { revalidate: 300 },
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

export async function getPosts(limit = 12): Promise<CMSPost[]> {
  const params = new URLSearchParams({
    depth: '2',
    limit: String(limit),
    sort: '-publishedAt',
  })
  params.set('where[_status][equals]', 'published')

  const response = await fetchCMS<PaginatedResponse<CMSPost>>(`/api/posts?${params}`)
  return response?.docs || []
}

export async function getPostBySlug(slug: string): Promise<CMSPost | null> {
  const params = new URLSearchParams({ depth: '2', limit: '1' })
  params.set('where[slug][equals]', slug)
  params.set('where[_status][equals]', 'published')

  const response = await fetchCMS<PaginatedResponse<CMSPost>>(`/api/posts?${params}`)
  return response?.docs[0] || null
}

export function getMediaURL(media?: CMSMedia | number | string | null, size?: 'thumbnail' | 'card' | 'social') {
  if (!media || typeof media !== 'object') return null
  const path = (size && media.sizes?.[size]?.url) || media.url
  if (!path) return null
  if (/^https?:\/\//.test(path)) return path
  return `${cmsURL}${path.startsWith('/') ? '' : '/'}${path}`
}

export function getRelationshipName(
  relationship?: CMSCategory | CMSAuthor | number | string | null,
): string | null {
  if (!relationship || typeof relationship !== 'object') return null
  if ('name' in relationship && relationship.name) return relationship.name
  return null
}
