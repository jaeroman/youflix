'use client'

import { useEffect, useState } from 'react'

type ToastVariant = 'success' | 'error'

interface ToastProps {
  message: string
  variant?: ToastVariant
  duration?: number
  onDismiss: () => void
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success:
    'bg-green-600/90 border-green-500/50 text-white',
  error:
    'bg-netflix-red/90 border-netflix-red/50 text-white',
}

const VARIANT_ICONS: Record<ToastVariant, string> = {
  success: '✓',
  error: '✕',
}

export default function Toast({
  message,
  variant = 'success',
  duration = 3000,
  onDismiss,
}: ToastProps): React.JSX.Element | null {
  const [isVisible, setIsVisible] = useState<boolean>(true)

  useEffect(() => {
    if (duration <= 0) return

    const timer = setTimeout(() => {
      setIsVisible(false)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration])

  useEffect(() => {
    if (!isVisible) {
      const fadeTimer = setTimeout(() => {
        onDismiss()
      }, 300)

      return () => clearTimeout(fadeTimer)
    }
  }, [isVisible, onDismiss])

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-lg border shadow-[0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-300 ${VARIANT_STYLES[variant]} ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      }`}
    >
      <span className="text-base font-bold leading-none">{VARIANT_ICONS[variant]}</span>
      <span className="text-sm font-medium leading-snug">{message}</span>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        className="ml-2 text-white/70 hover:text-white transition-colors text-lg leading-none cursor-pointer bg-transparent border-none p-0"
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  )
}

