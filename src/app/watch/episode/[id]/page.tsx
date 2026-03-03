import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import VideoPlayer from '@/components/VideoPlayer'
import Link from 'next/link'

export default async function WatchEpisodePage({ params }: { params: Promise<{ id: string }> }) {
  // 1. Await the params for Next.js 15
  const resolvedParams = await params
  const episodeId = resolvedParams.id

  const payload = await getPayload({ config: configPromise })
  const headersList = await headers()

  // 2. Authenticate the user
  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    redirect('/login')
  }

  // 3. Fetch the Episode
  let episode
  try {
    episode = await payload.findByID({
      collection: 'episodes',
      id: episodeId,
      user: user,
    })
  } catch (error) {
    return notFound()
  }

  // 4. The Paywall Check
  if (!episode.videoPlaybackId) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-4xl font-bold mb-4">Premium Content</h1>
        <p className="text-xl text-gray-400 mb-8">
          You need an active Pro subscription to watch this episode.
        </p>
        <Link
          href="/subscribe/upgrade"
          className="px-8 py-4 bg-red-600 rounded font-bold hover:bg-red-700 transition"
        >
          Upgrade to Pro
        </Link>
      </div>
    )
  }

  // 5. Render the Player
  return (
    <main className="bg-black min-h-screen">
      <VideoPlayer
        playbackId={episode.videoPlaybackId}
        // Optional: You could format this to say "S1:E1 - Title"
        title={episode.title}
      />
    </main>
  )
}
