import Link from 'next/link'
import ScrollableRow from '@/components/ScrollableRow'

interface MediaItem {
  id: string
  title: string
  coverImage?: { url: string } | string | null
}

interface MediaRowProps {
  title: string
  items: MediaItem[]
  type: 'movie' | 'show'
}

export default function MediaRow({ title, items, type }: MediaRowProps): React.JSX.Element | null {
  if (!items || items.length === 0) return null

  return (
    <div className="mb-8 pl-5 md:pl-12">
      <h2 className="text-xl md:text-[22px] font-bold text-white mb-4">{title}</h2>

      <ScrollableRow>
        {items.map((item) => {
          const imageUrl =
            item.coverImage && typeof item.coverImage !== 'string'
              ? item.coverImage.url
              : '/placeholder.jpg'
          const linkHref = type === 'movie' ? `/movies/${item.id}` : `/shows/${item.id}`

          return (
            <Link
              href={linkHref}
              key={item.id}
              className="relative flex-none w-[140px] md:w-[220px] aspect-[2/3] rounded-md overflow-hidden snap-start transition-transform duration-300 hover:scale-105 hover:z-10 group bg-netflix-card"
            >
              <img
                src={imageUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 md:p-4">
                <p className="text-sm md:text-base font-bold text-white mb-1 line-clamp-2">
                  {item.title}
                </p>
              </div>
            </Link>
          )
        })}
      </ScrollableRow>
    </div>
  )
}
