import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import type { Media, Genre, Show, Season, Episode } from '@/payload-types'
import MyListButton from '@/components/MyListButton'

function getImageUrl(media: string | Media | null | undefined): string | null {
  if (!media || typeof media === 'string') return null
  return media.url ?? null
}

function getGenreNames(genres: (string | Genre)[] | null | undefined): string {
  if (!genres) return ''
  return genres.map((g) => (typeof g === 'string' ? g : g.name)).join(', ')
}

export default async function SingleShowPage({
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

  let show: Show
  try {
    show = await payload.findByID({
      collection: 'shows',
      id,
      depth: 2,
    })
  } catch {
    return notFound()
  }

  // Fetch seasons and all episodes for this show in parallel
  const [seasonsResult, episodesResult] = await Promise.all([
    payload.find({
      collection: 'seasons',
      where: { show: { equals: id } },
      sort: 'seasonNumber',
      limit: 50,
    }),
    payload.find({
      collection: 'episodes',
      where: { show: { equals: id } },
      sort: 'episodeNumber',
      limit: 200,
      depth: 1,
    }),
  ])

  const seasons: Season[] = seasonsResult.docs
  const allEpisodes: Episode[] = episodesResult.docs

  // Group episodes by season
  const episodesBySeason: Record<string, Episode[]> = {}
  for (const episode of allEpisodes) {
    const seasonId: string = typeof episode.season === 'string' ? episode.season : episode.season.id
    if (!episodesBySeason[seasonId]) {
      episodesBySeason[seasonId] = []
    }
    episodesBySeason[seasonId].push(episode)
  }

  const coverUrl: string | null = getImageUrl(show.coverImage)

  const isCurrentlySaved =
    user?.myList?.some((item: any) => item.relationTo === 'shows' && item.value?.id === show.id) ||
    false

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
      <section className="relative h-[65vh] min-h-[420px] flex items-end px-12 pb-16 overflow-hidden max-md:h-[50vh] max-md:min-h-[340px] max-md:px-5 max-md:pb-10">
        <div className="hero-gradient absolute inset-0 z-0">
          {coverUrl && (
            <img src={coverUrl} alt={show.title} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="relative z-10 max-w-[650px]">
          <div className="flex items-center gap-3 text-[13px] text-[#999] mb-2">
            {show.year && (
              <span className="bg-netflix-red px-2.5 py-0.5 rounded text-white font-semibold">
                {show.year}
              </span>
            )}
            {show.genre && (
              <span className="bg-white px-2.5 py-0.5 rounded text-netflix-red font-semibold">
                {getGenreNames(show.genre)}
              </span>
            )}
            {seasons.length > 0 && (
              <span className="text-[#999]">
                {seasons.length} Season{seasons.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <h1 className="text-5xl font-extrabold m-0 mb-3 leading-tight max-md:text-[32px] max-[480px]:text-[26px]">
            {show.title}
          </h1>
          {show.description && (
            <p className="text-[15px] text-[#ccc] m-0 mb-6 leading-relaxed max-w-[520px] max-[480px]:text-[13px]">
              {show.description}
            </p>
          )}
          <MyListButton mediaId={show.id} collection="shows" isCurrentlySaved={isCurrentlySaved} />
        </div>
      </section>

      {/* ── Episodes ── */}
      <section className="px-12 pb-16 max-md:px-5 max-md:pb-10">
        {seasons.length === 0 ? (
          <p className="text-center py-12 text-[#666] text-base">No seasons available yet.</p>
        ) : (
          seasons.map((season: Season) => {
            const seasonEpisodes: Episode[] = episodesBySeason[season.id] ?? []
            return (
              <div key={season.id} className="mb-10 last:mb-0">
                <h2 className="text-[20px] font-bold m-0 mb-4 flex items-baseline gap-3">
                  {season.title}
                  <span className="text-xs text-[#888] font-normal">
                    {seasonEpisodes.length} Episode{seasonEpisodes.length !== 1 ? 's' : ''}
                  </span>
                </h2>

                {seasonEpisodes.length === 0 ? (
                  <p className="text-[#666] text-sm py-4">No episodes in this season yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {seasonEpisodes.map((episode: Episode) => (
                      <div
                        key={episode.id}
                        className="flex items-center justify-between bg-netflix-card rounded-lg px-5 py-4 transition-colors hover:bg-[#252525] group"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="text-[#555] text-lg font-bold w-8 text-center shrink-0">
                            {episode.episodeNumber}
                          </span>
                          <span className="font-medium text-[15px] truncate">{episode.title}</span>
                        </div>

                        {episode.videoPlaybackId ? (
                          <Link
                            href={`/watch/episode/${episode.id}`}
                            className="shrink-0 flex items-center gap-1.5 px-5 py-2 bg-white text-black font-semibold rounded text-sm cursor-pointer transition-[background] hover:bg-white/85"
                          >
                            <span>▶</span> Play
                          </Link>
                        ) : (
                          <span className="shrink-0 text-xs text-[#555] px-3 py-1.5 border border-[#333] rounded">
                            Unavailable
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </section>
    </>
  )
}
