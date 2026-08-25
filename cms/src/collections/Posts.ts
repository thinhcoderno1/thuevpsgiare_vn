import type { CollectionConfig } from 'payload'

import { isAdmin, isAuthenticated, publishedOrAuthenticated } from '../access/roles'
import { slugify } from '../utilities/slugify'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Bài viết', plural: 'Bài viết' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', '_status', 'category', 'publishedAt', 'updatedAt'],
    group: 'Nội dung',
    listSearchableFields: ['title', 'slug', 'excerpt'],
  },
  access: {
    read: publishedOrAuthenticated,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAdmin,
    readVersions: isAuthenticated,
  },
  versions: {
    drafts: {
      autosave: { interval: 1500 },
      validate: false,
    },
    maxPerDoc: 50,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        const nextData = { ...data }

        if (operation === 'create' && !nextData.author && req.user) {
          nextData.author = req.user.id
        }

        if (nextData._status === 'published' && !nextData.publishedAt) {
          nextData.publishedAt = new Date().toISOString()
        }

        return nextData
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Tiêu đề', required: true },
    {
      name: 'slug',
      type: 'text',
      label: 'Đường dẫn',
      required: true,
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [({ value, data }) => slugify(String(value || data?.title || ''))],
      },
      admin: { description: 'Tự động tạo từ tiêu đề; có thể chỉnh trước khi xuất bản.' },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'Mô tả ngắn',
      required: true,
      maxLength: 320,
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Ảnh đại diện',
      required: true,
    },
    { name: 'content', type: 'richText', label: 'Nội dung', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'categories',
          label: 'Chuyên mục',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'author',
          type: 'relationship',
          relationTo: 'users',
          label: 'Tác giả',
          required: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Ngày xuất bản',
      admin: {
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' },
        position: 'sidebar',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Bài viết nổi bật',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'SEO title',
          maxLength: 70,
          admin: { description: 'Để trống sẽ dùng tiêu đề bài viết.' },
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Meta description',
          maxLength: 170,
          admin: { description: 'Để trống sẽ dùng mô tả ngắn.' },
        },
        { name: 'canonical', type: 'text', label: 'Canonical URL' },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Ảnh Open Graph',
        },
        {
          name: 'noIndex',
          type: 'checkbox',
          label: 'Không lập chỉ mục bài viết này',
          defaultValue: false,
        },
      ],
    },
  ],
}
