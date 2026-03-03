'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface UserData {
  id: string
  subscriptionStatus?: string
  subscriptionType?: string
}

const PRO_FEATURES: string[] = [
  'Full catalog — every movie and show',
  '4K Ultra HD streaming',
  'Watch on up to 4 devices',
  'Completely ad-free',
  'Download & watch offline',
]

export default function UpgradePage(): React.JSX.Element {
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCheckingUser, setIsCheckingUser] = useState<boolean>(true)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async (): Promise<void> => {
      try {
        const res: Response = await fetch('/api/users/me', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        })

        if (!res.ok) {
          router.replace('/login')
          return
        }

        const data: { user?: UserData } = await res.json()

        if (!data.user) {
          router.replace('/login')
          return
        }

        if (data.user.subscriptionType === 'pro' && data.user.subscriptionStatus === 'active') {
          router.replace('/')
          return
        }
      } catch {
        router.replace('/login')
        return
      }

      setIsCheckingUser(false)
    }

    checkUser()
  }, [router])

  const handleUpgrade = async (): Promise<void> => {
    setError('')
    setIsLoading(true)

    try {
      const checkoutRes: Response = await fetch('/api/checkout', {
        method: 'POST',
      })

      if (!checkoutRes.ok) {
        const data: { error?: string } = await checkoutRes.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to create checkout session. Please try again.')
      }

      const checkoutData: { url?: string; error?: string } = await checkoutRes.json()

      if (!checkoutData.url) {
        throw new Error(checkoutData.error || 'Failed to create secure checkout session.')
      }

      window.location.href = checkoutData.url
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(message)
      setIsLoading(false)
    }
  }

  if (isCheckingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)]">
        <div className="text-[#8c8c8c] text-base">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] p-6 font-sans">
      <div className="w-full max-w-[480px] bg-[rgba(20,20,20,0.92)] rounded-lg px-10 py-12 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        <div className="text-5xl mb-5 text-center">🚀</div>
        <h1 className="text-white text-[28px] font-bold mb-2 leading-tight text-center">
          Upgrade to Pro
        </h1>
        <p className="text-[#8c8c8c] text-sm mb-8 text-center">
          Unlock the full YouFlix experience for just{' '}
          <span className="text-netflix-red font-semibold">$14.99/mo</span>
        </p>

        {error && (
          <div className="bg-netflix-red/12 border border-netflix-red/35 rounded-md text-[#f5b7b1] px-4 py-3 mb-5 text-sm leading-relaxed">
            {error}
          </div>
        )}

        <div className="bg-[rgba(30,30,30,0.8)] border border-[#333] rounded-lg p-6 mb-8">
          <h2 className="text-white text-base font-semibold mb-4">Everything in Pro:</h2>
          <ul className="list-none m-0 p-0">
            {PRO_FEATURES.map((feature: string) => (
              <li
                key={feature}
                className="text-[#b3b3b3] text-[14px] py-1.5 leading-relaxed before:content-['✓_'] before:text-green-500"
              >
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          className="w-full py-3.5 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:not-disabled:bg-netflix-red-dark disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={handleUpgrade}
          disabled={isLoading}
        >
          {isLoading ? 'Redirecting to checkout…' : 'Upgrade Now — $14.99/mo'}
        </button>

        <button
          type="button"
          className="w-full py-3 mt-3 bg-transparent text-[#8c8c8c] border-none rounded-md text-sm cursor-pointer transition-colors hover:text-white"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Maybe later
        </button>
      </div>
    </div>
  )
}
