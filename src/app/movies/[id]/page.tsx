import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import type { Media, Genre, Movie } from '@/payload-types'
import MyListButton from '@/components/MyListButton'

function getImageUrl(media: string | Media | null | undefined): string | null {
  if (!media || typeof media === 'string') return null
  return media.url ?? null
}

function getGenreNames(genres: (string | Genre)[] | null | undefined): string {
  if (!genres) return ''
  return genres.map((g) => (typeof g === 'string' ? g : g.name)).join(', ')
}

export default async function SingleMoviePage({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<React.JSX.Element> {
  const { id } = await params
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect('/login')
  }

  let movie: Movie
  try {
    movie = await payload.findByID({
      collection: 'movies',
      id,
      depth: 2,
    })
  } catch {
    return notFound()
  }

  const thumbnailUrl: string | null = getImageUrl(movie.thumbnail)

  const isCurrentlySaved =
    user?.myList?.some(
      (item: any) => item.relationTo === 'movies' && item.value?.id === movie.id,
    ) || false

  return (
    <>
      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-12 py-4 bg-gradient-to-b from-black/80 to-transparent fixed top-0 left-0 right-0 z-50 max-md:px-5 max-md:py-3">
        <Link
          href="/"
          className="text-[28px] font-extrabold text-netflix-red tracking-tight no-underline max-md:text-[22px]"
        >
          YOUFLIX
        </Link>
        <Link
          href="/"
          className="text-sm text-[#ccc] no-underline transition-colors hover:text-white flex items-center gap-1.5"
        >
          ← Back to Browse
        </Link>
      </nav>

      {/* ── Hero ── */}
      <section className="relative h-[75vh] min-h-[480px] flex items-end px-12 pb-16 overflow-hidden max-md:h-[55vh] max-md:min-h-[360px] max-md:px-5 max-md:pb-10">
        <div className="hero-gradient absolute inset-0 z-0">
          {thumbnailUrl && (
            <img src={thumbnailUrl} alt={movie.title} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="relative z-10 max-w-[650px]">
          <div className="flex items-center gap-3 text-[13px] text-[#999] mb-2">
            {movie.year && (
              <span className="bg-netflix-red px-2.5 py-0.5 rounded text-white font-semibold">
                {movie.year}
              </span>
            )}
            {movie.genres && (
              <span className="bg-white px-2.5 py-0.5 rounded text-netflix-red font-semibold">
                {getGenreNames(movie.genres)}
              </span>
            )}
          </div>
          <h1 className="text-5xl font-extrabold m-0 mb-3 leading-tight max-md:text-[32px] max-[480px]:text-[26px]">
            {movie.title}
          </h1>
          {movie.description && (
            <p className="text-[15px] text-[#ccc] m-0 mb-6 leading-relaxed max-w-[520px] max-[480px]:text-[13px]">
              {movie.description}
            </p>
          )}

          <div className="flex gap-3">
            {movie.videoPlaybackId ? (
              <Link
                href={`/watch/movie/${movie.id}`}
                className="px-8 py-4 bg-white text-black font-bold rounded hover:bg-gray-200 transition flex items-center gap-2 text-xl w-max"
              >
                <span>▶</span> Play Movie
              </Link>
            ) : (
              <Link
                href="/subscribe"
                className="flex items-center gap-2 px-8 py-3.5 bg-netflix-red text-white font-bold rounded-md text-base no-underline transition-[background] hover:bg-netflix-red-dark"
              >
                Subscribe to Watch
              </Link>
            )}

            <MyListButton
              mediaId={movie.id}
              collection="movies"
              isCurrentlySaved={isCurrentlySaved}
            />
          </div>
        </div>
      </section>

      {/* ── Details ── */}
      <section className="px-12 pb-16 max-md:px-5 max-md:pb-10">
        <h2 className="text-[22px] font-bold m-0 mb-4">About this Movie</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-6 max-w-[600px]">
          {movie.year && (
            <div>
              <p className="text-xs text-[#888] m-0 mb-1 uppercase tracking-wider">Year</p>
              <p className="text-sm m-0">{movie.year}</p>
            </div>
          )}
          {movie.genres && (
            <div>
              <p className="text-xs text-[#888] m-0 mb-1 uppercase tracking-wider">Genres</p>
              <p className="text-sm m-0">{getGenreNames(movie.genres)}</p>
            </div>
          )}
        </div>
        {movie.description && (
          <div className="mt-8 max-w-[700px]">
            <p className="text-xs text-[#888] m-0 mb-2 uppercase tracking-wider">Description</p>
            <p className="text-[15px] text-[#ccc] m-0 leading-relaxed">{movie.description}</p>
          </div>
        )}
      </section>
    </>
  )
}
