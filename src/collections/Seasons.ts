import type { CollectionConfig } from 'payload'

export const Seasons: CollectionConfig = {
  slug: 'seasons',
  admin: {
    useAsTitle: 'title',
    group: 'TV Shows',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'seasonNumber',
      type: 'number',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'show', // The Relational Link
      type: 'relationship',
      relationTo: 'shows',
      required: true,
      admin: {
        description: 'Which show does this season belong to?',
      },
    },
  ],
}
