'use client'

import MuxPlayer from '@mux/mux-player-react'
import { useRouter } from 'next/navigation'

interface VideoPlayerProps {
  playbackId: string
  title: string
}

export default function VideoPlayer({ playbackId, title }: VideoPlayerProps) {
  const router = useRouter()

  return (
    <div className="relative w-full h-screen bg-black flex items-center justify-center">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="absolute top-8 left-8 z-50 p-3 bg-black/50 hover:bg-black/80 text-white rounded-full transition hover:cursor-pointer"
      >
        ← Back
      </button>

      <MuxPlayer
        streamType="on-demand"
        playbackId={playbackId}
        metadataVideoTitle={title}
        primaryColor="#e50914"
        secondaryColor="#ffffff"
        autoPlay
        className="w-full h-full max-h-screen"
      />
    </div>
  )
}
