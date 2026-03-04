import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    create: () => true,
    read: ({ req: { user } }) => {
      if (!user) return false
      if (user.roles?.includes('admin')) return true
      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (user.roles?.includes('admin')) return true
      return { id: { equals: user.id } }
    },
    delete: ({ req: { user } }) => {
      if (!user) return false
      return user.roles?.includes('admin') || false
    },
  },
  fields: [
    {
      name: 'firstName',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      type: 'text',
      required: true,
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'subscriptionStatus',
      type: 'select',
      options: ['active', 'inactive', 'canceled'],
      defaultValue: 'inactive',
      required: true,
    },
    {
      name: 'subscriptionType',
      type: 'select',
      options: ['free', 'pro'],
      defaultValue: 'free',
      required: true,
    },
    {
      name: 'stripeCustomerId',
      type: 'text',
    },
    {
      name: 'stripeSubscriptionId',
      type: 'text',
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      options: ['admin', 'editor', 'user'],
      defaultValue: ['user'],
      required: true,
      saveToJWT: true,
    },
    {
      name: 'myList',
      type: 'relationship',
      relationTo: ['movies', 'shows'],
      hasMany: true,
      defaultValue: [],
    },
  ],
}
