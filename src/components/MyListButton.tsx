'use client'

import { useState } from 'react'
import { toggleMyList } from '@/app/actions/toggleMyList'

interface MyListButtonProps {
  mediaId: string
  collection: 'movies' | 'shows'
  isCurrentlySaved: boolean
}

export default function MyListButton({ mediaId, collection, isCurrentlySaved }: MyListButtonProps) {
  const [isSaved, setIsSaved] = useState(isCurrentlySaved)
  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = async () => {
    setIsLoading(true)

    // Optimistically update the UI immediately
    setIsSaved(!isSaved)

    try {
      await toggleMyList(mediaId, collection)
    } catch (error) {
      // Revert if the server request fails
      setIsSaved(isSaved)
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex items-center gap-2 px-6 py-3 font-bold rounded transition hover:cursor-pointer ${
        isSaved
          ? 'bg-gray-800 text-white hover:bg-gray-700'
          : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
      }`}
    >
      <span className="text-xl leading-none">{isSaved ? '✓' : '+'}</span>
      {isSaved ? 'Added to List' : 'My List'}
    </button>
  )
}
