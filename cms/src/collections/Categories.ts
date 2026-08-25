import type { CollectionConfig } from 'payload'

import { isAdmin, isAuthenticated } from '../access/roles'
import { slugify } from '../utilities/slugify'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Chuyên mục', plural: 'Chuyên mục' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'updatedAt'],
    group: 'Nội dung',
  },
  access: {
    read: () => true,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Tên chuyên mục',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Đường dẫn',
      required: true,
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [({ value, data }) => slugify(String(value || data?.name || ''))],
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Mô tả',
    },
  ],
}
