import type { CollectionConfig } from 'payload'

import { isAdmin } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'updatedAt'],
    group: 'Hệ thống',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8,
  },
  access: {
    admin: ({ req: { user } }) => Boolean(user),
    create: async ({ req }) => {
      if ((req.user as { role?: string } | null)?.role === 'admin') return true

      const existingUsers = await req.payload.count({
        collection: 'users',
        overrideAccess: true,
      })

      return existingUsers.totalDocs === 0
    },
    read: ({ req: { user } }) => {
      if (!user) return false
      if ((user as { role?: string }).role === 'admin') return true

      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if ((user as { role?: string }).role === 'admin') return true

      return { id: { equals: user.id } }
    },
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && !req.user) {
          return { ...data, role: 'admin' }
        }

        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Họ và tên',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      label: 'Vai trò',
      defaultValue: 'editor',
      required: true,
      options: [
        { label: 'Quản trị viên', value: 'admin' },
        { label: 'Biên tập viên', value: 'editor' },
      ],
      access: {
        create: ({ req: { user } }) =>
          !user || (user as { role?: string }).role === 'admin',
        update: ({ req: { user } }) =>
          (user as { role?: string } | null)?.role === 'admin',
      },
      admin: { position: 'sidebar' },
    },
  ],
}
