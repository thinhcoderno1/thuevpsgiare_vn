import type { MetadataRoute } from 'next'
import { getPosts } from '@/lib/cms'

const siteURL = 'https://thuevpsgiare.vn'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts(1000)
  const staticRoutes = [
    '',
    '/blog/',
    '/gioi-thieu/',
    '/lien-he/',
    '/dieu-khoan-su-dung/',
    '/chinh-sach-bao-mat/',
    '/chinh-sach-xu-ly-khieu-nai/',
    '/quy-dinh-doi-tra-va-hoan-tien/',
    '/phuong-thuc-thanh-toan/',
    '/huong-dan-thanh-toan-vnpay/',
  ]

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteURL}${route}`,
      lastModified: new Date(),
      changeFrequency: route === '' ? ('weekly' as const) : ('monthly' as const),
      priority: route === '' ? 1 : route === '/blog/' ? 0.8 : 0.6,
    })),
    ...posts.map((post) => ({
      url: `${siteURL}/blog/${post.slug}/`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
