'use client'

import { useRef, useState, useEffect, useCallback, type ReactNode } from 'react'

interface ScrollableRowProps {
  children: ReactNode
  className?: string
}

const SCROLL_AMOUNT = 900 // ~4 cards at 220px each

export default function ScrollableRow({
  children,
  className = '',
}: ScrollableRowProps): React.JSX.Element {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false)
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false)

  const updateArrows = useCallback((): void => {
    const el = scrollRef.current
    if (!el) return

    setCanScrollLeft(el.scrollLeft > 0)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    updateArrows()

    el.addEventListener('scroll', updateArrows, { passive: true })
    const resizeObserver = new ResizeObserver(updateArrows)
    resizeObserver.observe(el)

    return () => {
      el.removeEventListener('scroll', updateArrows)
      resizeObserver.disconnect()
    }
  }, [updateArrows])

  const scroll = useCallback((direction: 'left' | 'right'): void => {
    const el = scrollRef.current
    if (!el) return

    const offset = direction === 'left' ? -SCROLL_AMOUNT : SCROLL_AMOUNT
    el.scrollBy({ left: offset, behavior: 'smooth' })
  }, [])

  return (
    <div className="group/carousel relative">
      {/* Left Arrow */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scroll('left')}
          aria-label="Scroll left"
          className="absolute left-0 top-0 bottom-6 z-20 w-12 bg-black/60 hover:bg-black/80 text-white/70 hover:text-white transition-all cursor-pointer border-none rounded-r-md hidden md:flex items-center justify-center opacity-0 group-hover/carousel:opacity-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}

      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        className={`flex gap-3 md:gap-4 overflow-x-auto pb-6 scrollbar-hidden snap-x scroll-smooth ${className}`}
      >
        {children}
      </div>

      {/* Right Arrow */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scroll('right')}
          aria-label="Scroll right"
          className="absolute right-0 top-0 bottom-6 z-20 w-12 bg-black/60 hover:bg-black/80 text-white/70 hover:text-white transition-all cursor-pointer border-none rounded-l-md hidden md:flex items-center justify-center opacity-0 group-hover/carousel:opacity-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6"
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </button>
      )}
    </div>
  )
}

