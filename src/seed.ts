import { env } from 'process'
import 'dotenv/config'
import { getPayload, type Payload } from 'payload'
import config from './payload.config'
import type { Genre, Media as MediaType } from './payload-types'

// ── Constants ──────────────────────────────────────────────────────────────────

const VIDEO_PLAYBACK_ID = env.TEST_VIDEO_PLAYBACK_ID

const GENRE_NAMES: string[] = [
  'Action',
  'Comedy',
  'Drama',
  'Sci-Fi',
  'Horror',
  'Thriller',
  'Romance',
  'Documentary',
  'Animation',
  'Fantasy',
]

const MOVIE_DATA = [
  { title: 'Midnight Reverie', description: 'A haunting journey through forgotten dreams.' },
  { title: 'The Iron Veil', description: 'A spy thriller set in Cold-War Berlin.' },
  { title: 'Solar Drift', description: 'Astronauts face peril on a doomed solar mission.' },
  { title: 'Crimson Tides', description: 'A coastal town confronts a rising supernatural threat.' },
  { title: 'Parallel Lines', description: 'Two strangers discover their lives mirror each other.' },
  {
    title: 'The Last Algorithm',
    description: 'An AI researcher races to prevent a digital catastrophe.',
  },
  { title: 'Ember Falls', description: 'A wildfire traps a group of hikers with a dark secret.' },
  { title: 'Neon Horizon', description: 'A neon-drenched cyberpunk tale of rebellion.' },
  { title: 'Below the Surface', description: 'A deep-sea expedition uncovers ancient ruins.' },
  {
    title: 'Ghost Frequency',
    description: 'A radio operator receives transmissions from the past.',
  },
] as const

const SHOW_DATA = [
  {
    title: 'The Gilded Court',
    description: 'Political intrigue in a fictional monarchy.',
    seasons: 4,
  },
  {
    title: 'Fractured',
    description: 'A detective pieces together fragmented memories.',
    seasons: 3,
  },
  {
    title: 'Orbit Station',
    description: "Life aboard humanity's first orbital colony.",
    seasons: 5,
  },
  { title: 'Wildcard', description: 'An underground poker ring with deadly stakes.', seasons: 3 },
  {
    title: 'Echoes of Tomorrow',
    description: 'Time-travel mystery spanning generations.',
    seasons: 4,
  },
  {
    title: 'Coastal Shadows',
    description: 'A small fishing village harbors dark secrets.',
    seasons: 3,
  },
  {
    title: 'The Reboot',
    description: 'A tech startup fights to survive Silicon Valley.',
    seasons: 5,
  },
  {
    title: 'Iron & Ivy',
    description: 'Rival families battle over a botanical empire.',
    seasons: 4,
  },
  {
    title: 'Night Protocol',
    description: 'An elite covert ops team takes on global threats.',
    seasons: 3,
  },
  {
    title: 'Strange Meridian',
    description: 'Paranormal investigators explore the unknown.',
    seasons: 4,
  },
] as const

const EPISODE_TEMPLATES: string[] = [
  'Pilot',
  'The Awakening',
  'Crossroads',
  'Into the Dark',
  'Revelations',
  'Breaking Point',
  'The Reckoning',
  'Echoes',
  'Turning Tide',
  'Endgame',
  'New Dawn',
  'Fallout',
]

// ── Helpers ─────────────────────────────────────────────────────────────────────

function randomInt(min: number, max: number): number {
  if (min > max) throw new Error(`randomInt: min (${min}) must be <= max (${max})`)
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pickRandom<T>(array: readonly T[], count: number): T[] {
  if (!array.length) throw new Error('pickRandom: source array must not be empty')
  const clamped = Math.min(count, array.length)
  const shuffled = [...array].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, clamped)
}

/**
 * Fetch a stock photo from picsum.photos as a Buffer.
 * Each call uses a unique seed derived from `key` so the same key always
 * returns the same image, but different keys produce different images.
 */
async function fetchPlaceholderImage(
  key: string,
  width: number = 640,
  height: number = 360,
): Promise<{ data: Buffer; size: number }> {
  const seed = encodeURIComponent(key)
  const url = `https://picsum.photos/seed/${seed}/${width}/${height}.jpg`

  const res = await fetch(url, { redirect: 'follow' })

  if (!res.ok) {
    throw new Error(
      `Failed to fetch placeholder image for "${key}": ${res.status} ${res.statusText}`,
    )
  }

  const arrayBuffer = await res.arrayBuffer()
  const data = Buffer.from(arrayBuffer)

  return { data, size: data.byteLength }
}

async function collectionHasDocuments(payload: Payload, collection: string): Promise<boolean> {
  const result = await payload.find({ collection: collection as any, limit: 1 })
  return result.totalDocs > 0
}

// ── Clear ───────────────────────────────────────────────────────────────────────

/** Delete order matters — children before parents to avoid orphan references. */
const CLEARABLE_COLLECTIONS = ['episodes', 'seasons', 'shows', 'movies', 'media', 'genres'] as const

async function clearAll(payload: Payload): Promise<void> {
  console.log('\n🗑️  Clearing existing data...')

  for (const collection of CLEARABLE_COLLECTIONS) {
    const { totalDocs } = await payload.find({ collection, limit: 0 })

    if (totalDocs === 0) {
      console.log(`  ⏭  ${collection} is already empty`)
      continue
    }

    await payload.delete({
      collection,
      where: { id: { exists: true } },
    })

    console.log(`  🧹 Deleted ${totalDocs} docs from ${collection}`)
  }
}

// ── Seeders ─────────────────────────────────────────────────────────────────────

async function seedGenres(payload: Payload): Promise<Genre[]> {
  console.log('\n🎭 Seeding genres...')
  const genres: Genre[] = []

  for (const name of GENRE_NAMES) {
    const existing = await payload.find({
      collection: 'genres',
      where: { name: { equals: name } },
      limit: 1,
    })

    if (existing.totalDocs > 0) {
      console.log(`  ⏭  Genre "${name}" already exists — skipping`)
      genres.push(existing.docs[0])
      continue
    }

    const genre = await payload.create({ collection: 'genres', data: { name } })
    console.log(`  ✅ Created genre: ${name}`)
    genres.push(genre)
  }

  return genres
}

async function seedMedia(payload: Payload, alt: string): Promise<MediaType> {
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: alt } },
    limit: 1,
  })

  if (existing.totalDocs > 0) return existing.docs[0]

  const slug = alt.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const { data, size } = await fetchPlaceholderImage(slug)

  const media = await payload.create({
    collection: 'media',
    data: { alt },
    file: {
      data,
      mimetype: 'image/jpeg',
      name: `${slug}.jpg`,
      size,
    },
  })

  return media
}

async function seedMovies(payload: Payload, genres: Genre[]): Promise<void> {
  console.log('\n🎬 Seeding movies...')

  if (await collectionHasDocuments(payload, 'movies')) {
    console.log('  ⏭  Movies collection already has data — skipping')
    return
  }

  for (const movie of MOVIE_DATA) {
    const thumbnail = await seedMedia(payload, `${movie.title} Thumbnail`)
    const selectedGenres = pickRandom(genres, randomInt(1, 3))

    await payload.create({
      collection: 'movies',
      data: {
        title: movie.title,
        description: movie.description,
        year: randomInt(2015, 2024),
        thumbnail: thumbnail.id,
        genres: selectedGenres.map((g) => g.id),
        videoPlaybackId: VIDEO_PLAYBACK_ID,
      },
    })

    console.log(`  ✅ Created movie: ${movie.title}`)
  }
}

async function seedShows(payload: Payload, genres: Genre[]): Promise<void> {
  console.log('\n📺 Seeding shows, seasons, and episodes...')

  if (await collectionHasDocuments(payload, 'shows')) {
    console.log('  ⏭  Shows collection already has data — skipping')
    return
  }

  for (const showDef of SHOW_DATA) {
    const coverImage = await seedMedia(payload, `${showDef.title} Cover`)
    const selectedGenres = pickRandom(genres, randomInt(1, 3))

    const show = await payload.create({
      collection: 'shows',
      data: {
        title: showDef.title,
        description: showDef.description,
        year: randomInt(2015, 2024),
        coverImage: coverImage.id,
        genre: selectedGenres.map((g) => g.id),
      },
    })

    console.log(`  ✅ Created show: ${showDef.title}`)

    for (let s = 1; s <= showDef.seasons; s++) {
      const season = await payload.create({
        collection: 'seasons',
        data: {
          title: `${showDef.title} — Season ${s}`,
          seasonNumber: s,
          show: show.id,
        },
      })

      console.log(`    📁 Created season ${s}`)

      const episodeCount = randomInt(8, 12)
      for (let e = 1; e <= episodeCount; e++) {
        const episodeTitle = EPISODE_TEMPLATES[(s - 1 + e - 1) % EPISODE_TEMPLATES.length]

        await payload.create({
          collection: 'episodes',
          data: {
            title: `S${s}E${e}: ${episodeTitle}`,
            episodeNumber: e,
            show: show.id,
            season: season.id,
            videoPlaybackId: VIDEO_PLAYBACK_ID,
          },
        })
      }

      console.log(`      🎞  Created ${episodeCount} episodes`)
    }
  }
}

// ── Main ────────────────────────────────────────────────────────────────────────

async function initPayload(): Promise<Payload> {
  try {
    return await getPayload({ config })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`Failed to initialise Payload: ${message}`)
  }
}

export async function seed(): Promise<void> {
  console.log('🌱 Starting database seed...\n')
  const payload = await initPayload()

  try {
    const genres = await seedGenres(payload)

    if (genres.length === 0) {
      throw new Error('No genres were created or found — cannot proceed with seeding')
    }

    await seedMovies(payload, genres)
    await seedShows(payload, genres)

    console.log('\n✅ Database seeding complete!')
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`\n❌ Seeding failed: ${message}`)
    throw error
  }
}

export async function reseed(): Promise<void> {
  console.log('🔄 Starting database reseed...\n')
  const payload = await initPayload()

  try {
    await clearAll(payload)

    const genres = await seedGenres(payload)

    if (genres.length === 0) {
      throw new Error('No genres were created or found — cannot proceed with seeding')
    }

    await seedMovies(payload, genres)
    await seedShows(payload, genres)

    console.log('\n✅ Database reseed complete!')
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`\n❌ Reseed failed: ${message}`)
    throw error
  }
}

// ── CLI entry point ─────────────────────────────────────────────────────────────

const command = process.argv[2]

const run = command === 'reseed' ? reseed : seed

run()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
