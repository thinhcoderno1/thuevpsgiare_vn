/* eslint-disable @next/next/no-img-element */

import type { ReactNode } from 'react'
import { getMediaURL, type CMSMedia, type RichTextNode } from '@/lib/cms'

function renderText(node: RichTextNode, key: string): ReactNode {
  let content: ReactNode = node.text || ''
  const format = typeof node.format === 'number' ? node.format : 0

  if (format & 16) content = <code>{content}</code>
  if (format & 1) content = <strong>{content}</strong>
  if (format & 2) content = <em>{content}</em>
  if (format & 8) content = <u>{content}</u>
  if (format & 4) content = <s>{content}</s>
  if (format & 32) content = <sub>{content}</sub>
  if (format & 64) content = <sup>{content}</sup>

  return <span key={key}>{content}</span>
}

function renderNodes(nodes: RichTextNode[] = [], prefix = 'node'): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${prefix}-${index}`
    const children = renderNodes(node.children || [], key)

    switch (node.type) {
      case 'text':
        return renderText(node, key)
      case 'paragraph':
        return <p key={key}>{children}</p>
      case 'heading': {
        const tag = ['h2', 'h3', 'h4'].includes(String(node.tag)) ? String(node.tag) : 'h2'
        if (tag === 'h3') return <h3 key={key}>{children}</h3>
        if (tag === 'h4') return <h4 key={key}>{children}</h4>
        return <h2 key={key}>{children}</h2>
      }
      case 'quote':
        return <blockquote key={key}>{children}</blockquote>
      case 'list':
        return node.tag === 'ol' ? <ol key={key}>{children}</ol> : <ul key={key}>{children}</ul>
      case 'listitem':
        return <li key={key}>{children}</li>
      case 'link':
      case 'autolink': {
        const href = node.fields?.url || node.url || '#'
        const newTab = node.fields?.newTab ?? node.newTab
        return (
          <a
            key={key}
            href={href}
            target={newTab ? '_blank' : undefined}
            rel={newTab ? 'noopener noreferrer' : undefined}
          >
            {children}
          </a>
        )
      }
      case 'upload': {
        const media = typeof node.value === 'object' ? (node.value as CMSMedia) : null
        const src = getMediaURL(media)
        if (!src || !media) return null

        return (
          <figure key={key}>
            <img
              src={src}
              alt={media.alt || ''}
              width={media.width || undefined}
              height={media.height || undefined}
              loading="lazy"
            />
            {media.caption && <figcaption>{media.caption}</figcaption>}
          </figure>
        )
      }
      case 'horizontalrule':
        return <hr key={key} />
      case 'linebreak':
        return <br key={key} />
      case 'root':
        return <div key={key}>{children}</div>
      default:
        return <span key={key}>{children}</span>
    }
  })
}

export function RichText({ content }: { content?: { root?: RichTextNode } | null }) {
  if (!content?.root?.children?.length) return null
  return <div className="blog-content">{renderNodes(content.root.children)}</div>
}
