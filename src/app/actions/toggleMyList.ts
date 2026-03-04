'use server'

import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function toggleMyList(mediaId: string, collection: 'movies' | 'shows') {
  const payload = await getPayload({ config: configPromise })
  const headersList = await headers()
  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    throw new Error('You must be logged in to save to your list.')
  }

  // 1. Get the user's current list (or an empty array if undefined)
  // Because it's polymorphic, Payload returns an array of objects:
  // e.g., [{ relationTo: 'movies', value: '123' }, { relationTo: 'shows', value: '456' }]
  const currentList = user.myList || []

  // 2. Check if the item is already in the list
  const existingItemIndex = currentList.findIndex((item: any) => {
    const itemId = typeof item.value === 'string' ? item.value : item.value?.id
    return item.relationTo === collection && itemId === mediaId
  })

  let newList = [...currentList]

  if (existingItemIndex > -1) {
    // It's already in the list, so remove it
    newList.splice(existingItemIndex, 1)
  } else {
    // It's not in the list, so add it
    newList.push({ relationTo: collection, value: mediaId })
  }

  // 3. Update the user in the database
  await payload.update({
    collection: 'users',
    id: user.id,
    data: {
      myList: newList,
    },
  })

  // 4. Force Next.js to refresh the UI immediately
  revalidatePath('/')
  revalidatePath(`/${collection}/${mediaId}`)

  return existingItemIndex > -1 ? 'removed' : 'added'
}
