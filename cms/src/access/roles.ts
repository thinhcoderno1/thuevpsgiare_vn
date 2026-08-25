import type { Access } from 'payload'

type UserWithRole = {
  id?: number | string
  role?: 'admin' | 'editor'
}

export const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

export const isAdmin: Access = ({ req: { user } }) =>
  (user as UserWithRole | null)?.role === 'admin'

export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true

  return {
    _status: {
      equals: 'published',
    },
  }
}
