import type { Metadata } from 'next'
import { Container } from '@/components/ui/Container'
import { PostCard } from '@/components/blog/PostCard'
import { getPosts } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Blog VPS, Máy Chủ & Hạ Tầng | Fast Byte',
  description: 'Kiến thức thực tế về VPS, máy chủ, bảo mật, hiệu năng và vận hành website từ Fast Byte.',
  alternates: { canonical: '/blog/' },
  openGraph: {
    title: 'Blog VPS, Máy Chủ & Hạ Tầng | Fast Byte',
    description: 'Kiến thức thực tế về VPS, máy chủ, bảo mật, hiệu năng và vận hành website từ Fast Byte.',
    url: '/blog/',
    type: 'website',
  },
}

export const revalidate = 300

export default async function BlogPage() {
  const posts = await getPosts(24)

  return (
    <div className="bg-surface-subtle py-14 md:py-20">
      <Container>
        <header className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <span className="text-sm font-bold uppercase tracking-[0.16em] text-brand-600">Fast Byte Blog</span>
          <h1 className="mt-3 text-balance text-3xl font-extrabold text-brand-900 md:text-5xl">
            Kiến thức VPS và vận hành hạ tầng
          </h1>
          <p className="mt-5 text-base leading-8 text-ink-500 md:text-lg">
            Hướng dẫn, kinh nghiệm xử lý sự cố và các tiêu chí lựa chọn hạ tầng dành cho người quản trị website.
          </p>
        </header>

        {posts.length > 0 ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-sm">
            <h2 className="text-xl font-bold text-ink-900">Chưa có bài viết được xuất bản</h2>
            <p className="mt-3 text-ink-500">Các bài viết mới sẽ xuất hiện tại đây sau khi được xuất bản trong CMS.</p>
          </div>
        )}
      </Container>
    </div>
  )
}
