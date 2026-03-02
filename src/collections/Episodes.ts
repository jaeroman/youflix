import type { CollectionConfig } from 'payload'

export const Episodes: CollectionConfig = {
  slug: 'episodes',
  admin: {
    useAsTitle: 'title',
    group: 'TV Shows',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'episodeNumber',
      type: 'number',
      required: true,
    },
    {
      name: 'show',
      type: 'relationship',
      relationTo: 'shows',
      required: true,
      admin: {
        description: 'Which show does this episode belong to?',
      },
    },
    {
      name: 'season',
      type: 'relationship',
      relationTo: 'seasons',
      required: true,
      admin: {
        description: 'Please select a Show first to see available seasons.',
      },
      filterOptions: ({ siblingData }) => {
        const data = siblingData as { show?: string | number }
        if (data?.show) {
          return {
            show: {
              equals: data.show,
            },
          }
        }

        // If no show is selected yet, return false to prevent showing ANY seasons.
        return false
      },
    },
    {
      name: 'videoPlaybackId',
      type: 'text',
      // Access Control: Only subscribers can query the video ID
      access: {
        read: ({ req: { user } }) => {
          if (!user) return false
          return user.subscriptionStatus === 'active'
        },
      },
    },
  ],
}
