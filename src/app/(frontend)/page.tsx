import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'
import Button from '@/components/Button'
import ScrollableRow from '@/components/ScrollableRow'

import LogoutButton from '@/components/LogoutButton'

import config from '@/payload.config'
import type { Media, Genre, Movie, Show } from '@/payload-types'

function getImageUrl(media: string | Media | null | undefined): string | null {
  if (!media || typeof media === 'string') return null
  return media.url ?? null
}

function getGenreNames(genres: (string | Genre)[] | null | undefined): string {
  if (!genres) return ''
  return genres.map((g) => (typeof g === 'string' ? g : g.name)).join(', ')
}

export default async function HomePage(): Promise<React.JSX.Element> {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect('/login')
  }

  if (user.subscriptionStatus !== 'active') {
    redirect('/subscribe')
  }

  const [moviesResult, showsResult] = await Promise.all([
    payload.find({ collection: 'movies', limit: 20, depth: 2 }),
    payload.find({ collection: 'shows', limit: 20, depth: 2 }),
  ])

  const movies: Movie[] = moviesResult.docs
  const shows: Show[] = showsResult.docs

  // Pick a featured item for the hero (first movie with a thumbnail)
  const featured: Movie | undefined = movies.find((m) => getImageUrl(m.thumbnail) !== null)

  return (
    <main className="min-h-screen bg-netflix-bg pb-20">
      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-5 md:px-12 py-4 bg-gradient-to-b from-black/80 to-transparent fixed top-0 left-0 right-0 z-50">
        <span className="text-[22px] md:text-[28px] font-extrabold text-netflix-red tracking-tight">
          YOUFLIX
        </span>
        <div className="flex items-center gap-6 max-[480px]:hidden">
          {user ? (
            <>
              <Link className="font-bold text-white hover:text-gray-300 transition" href="/account">
                {user.firstName} {user.lastName}
              </Link>
              {user.subscriptionType !== 'pro' && (
                <Button text="Subscribe Now" link="/subscribe/upgrade" primary={false} />
              )}
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-[#ccc] transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-sm text-[#ccc] transition-colors hover:text-white"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero ── */}
      {featured ? (
        <section className="relative w-full h-[70vh] min-h-[500px] bg-black mb-12 flex items-end pb-24 px-5 md:px-12 overflow-hidden">
          {getImageUrl(featured.thumbnail) && (
            <img
              src={getImageUrl(featured.thumbnail) as string}
              alt={featured.title}
              className="absolute inset-0 w-full h-full object-cover z-0"
            />
          )}
          {/* Left-to-right dark gradient for text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/50 to-transparent z-10" />
          {/* Bottom-to-top gradient to seamlessly blend into the page background */}
          <div className="absolute inset-0 bg-gradient-to-t from-netflix-bg via-transparent to-transparent z-10" />

          <div className="relative z-20 max-w-2xl">
            <div className="flex gap-3 text-sm text-gray-300 mb-3 font-semibold">
              {featured.year && <span>{featured.year}</span>}
              {featured.genres && (
                <span className="text-netflix-red">{getGenreNames(featured.genres)}</span>
              )}
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 leading-tight">
              {featured.title}
            </h1>
            {featured.description && (
              <p className="text-base md:text-lg text-gray-300 mb-8 line-clamp-3">
                {featured.description}
              </p>
            )}
            <div className="flex gap-4">
              <Link
                href={`/movies/${featured.id}`}
                className="px-6 md:px-8 py-3 md:py-4 bg-white text-black font-bold rounded hover:bg-gray-200 transition flex items-center gap-2"
              >
                ▶ Play
              </Link>
              <Link
                href={`/movies/${featured.id}`}
                className="px-6 md:px-8 py-3 md:py-4 bg-white/20 text-white font-bold rounded hover:bg-white/30 transition flex items-center gap-2"
              >
                More Info
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="h-24" />
      )}

      {/* ── Movies Row ── */}
      {/* Negative top margin pulls the rows up to overlap the bottom of the Hero gradient slightly */}
      <section className="px-5 md:px-12 mb-12 -mt-16 relative z-30">
        <h2 className="text-xl md:text-[22px] font-bold text-white mb-4">Trending Movies</h2>
        {movies.length === 0 ? (
          <p className="text-center py-10 text-[#666] text-base">
            No movies yet. Add some from the admin panel.
          </p>
        ) : (
          <ScrollableRow>
            {movies.map((movie) => {
              const imgUrl = getImageUrl(movie.thumbnail) || '/placeholder.jpg'
              return (
                <Link
                  href={`/movies/${movie.id}`}
                  key={movie.id}
                  className="relative flex-none w-[140px] md:w-[220px] aspect-[2/3] rounded-md overflow-hidden snap-start transition-transform duration-300 hover:scale-105 hover:z-10 group bg-netflix-card"
                >
                  <img
                    src={imgUrl}
                    alt={movie.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {/* Hover Info Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                    <p className="text-sm md:text-base font-bold text-white mb-1 line-clamp-2">
                      {movie.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-300 mb-1">
                      {movie.year && <span>{movie.year}</span>}
                    </div>
                    {movie.genres && (
                      <p className="text-[10px] md:text-[11px] text-netflix-red line-clamp-1">
                        {getGenreNames(movie.genres)}
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </ScrollableRow>
        )}
      </section>

      {/* ── TV Shows Row ── */}
      <section className="px-5 md:px-12 relative z-30">
        <h2 className="text-xl md:text-[22px] font-bold text-white mb-4">Binge-Worthy TV Shows</h2>
        {shows.length === 0 ? (
          <p className="text-center py-10 text-[#666] text-base">
            No shows yet. Add some from the admin panel.
          </p>
        ) : (
          <ScrollableRow>
            {shows.map((show) => {
              const imgUrl = getImageUrl(show.coverImage) || '/placeholder.jpg'
              return (
                <Link
                  href={`/shows/${show.id}`}
                  key={show.id}
                  className="relative flex-none w-[140px] md:w-[220px] aspect-[2/3] rounded-md overflow-hidden snap-start transition-transform duration-300 hover:scale-105 hover:z-10 group bg-netflix-card"
                >
                  <img
                    src={imgUrl}
                    alt={show.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {/* Hover Info Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                    <p className="text-sm md:text-base font-bold text-white mb-1 line-clamp-2">
                      {show.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-300 mb-1">
                      {show.year && <span>{show.year}</span>}
                    </div>
                    {show.genre && (
                      <p className="text-[10px] md:text-[11px] text-netflix-red line-clamp-1">
                        {getGenreNames(show.genre)}
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </ScrollableRow>
        )}
      </section>
    </main>
  )
}
