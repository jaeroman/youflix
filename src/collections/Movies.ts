import type { CollectionConfig } from 'payload'

export const Movies: CollectionConfig = {
  slug: 'movies',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'thumbnail', 'year', 'genres'],
    group: 'Movies',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'year',
      type: 'number',
    },
    {
      name: 'genres',
      type: 'relationship',
      relationTo: 'genres',
      hasMany: true,
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'videoPlaybackId',
      type: 'text',
      admin: {
        description: 'The Mux Playback ID for the video stream',
      },
      access: {
        read: ({ req: { user } }) => {
          if (!user) return false
          return user.subscriptionStatus === 'active'
        },
      },
    },
  ],
}
