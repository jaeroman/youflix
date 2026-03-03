import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import Link from 'next/link'
import VideoPlayer from '@/components/VideoPlayer'
import type { Movie, Media } from '@/payload-types'

function getImageUrl(media: string | Media | null | undefined): string | null {
  if (!media || typeof media === 'string') return null
  return media.url ?? null
}

export default async function WatchMoviePage({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<React.JSX.Element> {
  const payload = await getPayload({ config: configPromise })
  const headersList = await headers()
  const { id: movieId } = await params

  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    redirect('/login')
  }

  let movie: Movie
  try {
    movie = await payload.findByID({
      collection: 'movies',
      id: movieId,
      depth: 2,
      user: user,
      overrideAccess: false,
    })
  } catch {
    return notFound()
  }

  if (!movie.videoPlaybackId) {
    const thumbnailUrl: string | null = getImageUrl(movie.thumbnail)

    return (
      <div className="relative min-h-screen bg-black text-white flex flex-col items-center justify-center overflow-hidden">
        {/* Background image with overlay */}
        {thumbnailUrl && (
          <div className="absolute inset-0 z-0">
            <img
              src={thumbnailUrl}
              alt=""
              className="w-full h-full object-cover opacity-20 blur-sm scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/60" />
          </div>
        )}

        <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg">
          {/* Lock icon */}
          <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-8">
            <span className="text-4xl">🔒</span>
          </div>

          <h1 className="text-3xl font-bold mb-3 leading-tight">{movie.title}</h1>
          <p className="text-[#999] text-base mb-2">Premium Content</p>
          <p className="text-[#b3b3b3] text-[15px] leading-relaxed mb-8 max-w-md">
            Upgrade to a Pro subscription to unlock this movie and enjoy our full catalog in 4K
            Ultra HD with no ads.
          </p>

          <div className="flex flex-col gap-3 w-full max-w-xs">
            <Link
              href="/subscribe/upgrade"
              className="w-full py-3.5 bg-netflix-red text-white text-center border-none rounded-md text-base font-semibold no-underline transition-[background] tracking-wide hover:bg-netflix-red-dark"
            >
              Upgrade to Pro
            </Link>
            <Link
              href={`/movies/${movie.id}`}
              className="w-full py-3.5 bg-transparent text-[#b3b3b3] text-center border border-[#444] rounded-md text-base font-semibold no-underline transition-colors tracking-wide hover:text-white hover:border-[#666]"
            >
              ← Back to Details
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="bg-black min-h-screen">
      <VideoPlayer playbackId={movie.videoPlaybackId} title={movie.title} />
    </main>
  )
}
