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

  // Fetch the full user to ensure the polymorphic 'myList' is populated with actual media data (posters/titles)
  const fullUser = await payload.findByID({
    collection: 'users',
    id: user.id,
    depth: 2,
  })

  const myListItems = fullUser.myList || []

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
        <div className="flex items-center gap-2 max-[480px]:hidden">
          {user ? (
            <>
              <Link href="/account">
                {typeof user.avatar === 'object' && user.avatar?.url ? (
                  <img
                    src={user.avatar.url}
                    alt="User Avatar"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-300" />
                )}
              </Link>
              <Link
                className="font-bold text-white hover:text-gray-300 transition mr-6 ml-2"
                href="/account"
              >
                {user.firstName}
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
              {featured.year && (
                <span className="bg-netflix-red px-2.5 py-0.5 rounded text-white font-semibold">
                  {featured.year}
                </span>
              )}
              {featured.genres && (
                <span className="bg-white px-2.5 py-0.5 rounded text-netflix-red font-semibold">
                  {getGenreNames(featured.genres)}
                </span>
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

      {/* ── My List Row ── */}
      {myListItems.length > 0 && (
        <section className="px-5 md:px-12 mb-12 -mt-16 relative z-30">
          <h2 className="text-xl md:text-[22px] font-bold text-white mb-4">My List</h2>
          <ScrollableRow>
            {myListItems.map((item: any, index: number) => {
              const media = item.value

              if (!media || typeof media === 'string') return null

              const isMovie = item.relationTo === 'movies'
              const linkHref = isMovie ? `/movies/${media.id}` : `/shows/${media.id}`
              const imgUrl =
                getImageUrl(isMovie ? media.thumbnail : media.coverImage) || '/placeholder.jpg'

              return (
                <Link
                  href={linkHref}
                  key={`${item.relationTo}-${media.id}-${index}`}
                  className="relative flex-none w-[140px] md:w-[220px] aspect-[2/3] rounded-md overflow-hidden snap-start transition-transform duration-300 hover:scale-105 hover:z-10 group bg-[#222]"
                >
                  <img
                    src={imgUrl}
                    alt={media.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                    <p className="text-sm md:text-base font-bold text-white mb-1 line-clamp-2">
                      {media.title}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-300 mb-1">
                      {media.year && <span>{media.year}</span>}
                    </div>
                  </div>
                </Link>
              )
            })}
          </ScrollableRow>
        </section>
      )}

      {/* ── Movies Row ── */}
      {/* Negative top margin conditionally applied if My List is empty! */}
      <section
        className={`px-5 md:px-12 mb-12 relative z-30 ${myListItems.length === 0 ? '-mt-16' : ''}`}
      >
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                    <p className="text-sm md:text-base font-bold text-white mb-1 line-clamp-2">
                      {movie.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-300 mb-1">
                      {movie.year && (
                        <span className="flex items-center justify-between text-xs text-gray-300 mb-1">
                          {movie.year}
                        </span>
                      )}
                    </div>
                    {movie.genres && (
                      <p className="text-[10px] md:text-[11px] text-white line-clamp-1 font-semibold">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                    <p className="text-sm md:text-base font-bold text-white mb-1 line-clamp-2">
                      {show.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-300 mb-1">
                      {show.year && <span>{show.year}</span>}
                    </div>
                    {show.genre && (
                      <p className="text-[10px] md:text-[11px] text-white line-clamp-1 font-semibold">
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
