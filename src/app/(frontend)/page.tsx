import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'
import Button from '@/components/Button'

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
    <>
      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-12 py-4 bg-gradient-to-b from-black/80 to-transparent fixed top-0 left-0 right-0 z-50 max-md:px-5 max-md:py-3">
        <span className="text-[28px] font-extrabold text-netflix-red tracking-tight max-md:text-[22px]">
          YOUFLIX
        </span>
        <div className="flex items-center gap-6 max-[480px]:hidden">
          {user ? (
            <>
              <Link className="font-bold" href="/account">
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
        <section className="relative h-[75vh] min-h-[480px] flex items-end px-12 pb-16 overflow-hidden max-md:h-[55vh] max-md:min-h-[360px] max-md:px-5 max-md:pb-10">
          <div className="hero-gradient absolute inset-0 z-0">
            {getImageUrl(featured.thumbnail) && (
              <img
                src={getImageUrl(featured.thumbnail) as string}
                alt={featured.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="relative z-10 max-w-[550px]">
            <div className="flex gap-3 text-[13px] text-[#999] mb-2">
              {featured.year && <span>{featured.year}</span>}
              {featured.genres && (
                <span className="text-netflix-red">{getGenreNames(featured.genres)}</span>
              )}
            </div>
            <h1 className="text-5xl font-extrabold m-0 mb-3 leading-tight max-md:text-[32px] max-[480px]:text-[26px]">
              {featured.title}
            </h1>
            {featured.description && (
              <p className="text-[15px] text-[#ccc] m-0 mb-5 leading-relaxed line-clamp-3 max-[480px]:text-[13px]">
                {featured.description}
              </p>
            )}
          </div>
        </section>
      ) : (
        <div className="h-20" />
      )}

      {/* ── Movies Row ── */}
      <section className="px-12 mb-10 max-md:px-5 max-md:mb-7">
        <h2 className="text-[22px] font-bold m-0 mb-4">Movies</h2>
        {movies.length === 0 ? (
          <p className="text-center py-20 px-12 text-[#666] text-base">
            No movies yet. Add some from the admin panel.
          </p>
        ) : (
          <div className="flex gap-3 overflow-x-auto scroll-smooth pb-2 scrollbar-hidden">
            {movies.map((movie) => {
              const imgUrl = getImageUrl(movie.thumbnail)
              return (
                <Link href={`/movies/${movie.id}`} key={movie.id}>
                  <div className="flex-none w-[220px] cursor-pointer transition-transform duration-200 rounded-md overflow-hidden bg-netflix-card hover:scale-105 max-md:w-[160px] max-[480px]:w-[140px]">
                    <div className="relative w-full aspect-[2/3] bg-[#222]">
                      {imgUrl && (
                        <img
                          src={imgUrl}
                          alt={movie.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="text-sm font-semibold m-0 mb-1 whitespace-nowrap overflow-hidden text-ellipsis">
                        {movie.title}
                      </p>
                      {movie.year && <p className="text-xs text-[#888] m-0">{movie.year}</p>}
                      {movie.genres && (
                        <p className="text-[11px] text-netflix-red mt-1 m-0 whitespace-nowrap overflow-hidden text-ellipsis">
                          {getGenreNames(movie.genres)}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* ── TV Shows Row ── */}
      <section className="px-12 mb-10 max-md:px-5 max-md:mb-7">
        <h2 className="text-[22px] font-bold m-0 mb-4">TV Shows</h2>
        {shows.length === 0 ? (
          <p className="text-center py-20 px-12 text-[#666] text-base">
            No shows yet. Add some from the admin panel.
          </p>
        ) : (
          <div className="flex gap-3 overflow-x-auto scroll-smooth pb-2 scrollbar-hidden">
            {shows.map((show) => {
              const imgUrl = getImageUrl(show.coverImage)
              return (
                <Link href={`/shows/${show.id}`} key={show.id}>
                  <div
                    className="flex-none w-[220px] cursor-pointer transition-transform duration-200 rounded-md overflow-hidden bg-netflix-card hover:scale-105 max-md:w-[160px] max-[480px]:w-[140px]"
                    key={show.id}
                  >
                    <div className="relative w-full aspect-[2/3] bg-[#222]">
                      {imgUrl && (
                        <img
                          src={imgUrl}
                          alt={show.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="text-sm font-semibold m-0 mb-1 whitespace-nowrap overflow-hidden text-ellipsis">
                        {show.title}
                      </p>
                      {show.year && <p className="text-xs text-[#888] m-0">{show.year}</p>}
                      {show.genre && (
                        <p className="text-[11px] text-netflix-red mt-1 m-0 whitespace-nowrap overflow-hidden text-ellipsis">
                          {getGenreNames(show.genre)}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
