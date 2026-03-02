'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type PlanType = 'free' | 'pro'

interface PlanOption {
  id: PlanType
  name: string
  price: string
  features: string[]
}

const PLANS: PlanOption[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    features: ['Limited catalog', 'Standard quality', '1 device at a time', 'Ad-supported'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$14.99/mo',
    features: [
      'Full catalog',
      '4K Ultra HD',
      'Up to 4 devices',
      'No ads',
      'Download & watch offline',
    ],
  },
]

export default function ChoosePlanPage(): React.JSX.Element {
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('free')
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isCheckingSubscription, setIsCheckingSubscription] = useState<boolean>(true)
  const router = useRouter()

  useEffect(() => {
    const checkSubscription = async (): Promise<void> => {
      try {
        const res: Response = await fetch('/api/users/me', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        })

        if (!res.ok) {
          setIsCheckingSubscription(false)
          return
        }

        const data: { user?: { subscriptionStatus?: string } } = await res.json()

        if (data.user?.subscriptionStatus === 'active') {
          router.replace('/')
          return
        }
      } catch {
        // If the check fails, allow the user to proceed
      }

      setIsCheckingSubscription(false)
    }

    checkSubscription()
  }, [router])

  const handleConfirm = async (): Promise<void> => {
    setError('')
    setIsLoading(true)

    try {
      if (selectedPlan === 'free') {
        // --- LOGIC FOR FREE PLAN (Safe to patch from client) ---
        const meRes: Response = await fetch('/api/users/me', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        })

        if (!meRes.ok) throw new Error('Session expired. Please sign in again.')
        const meData: { user?: { id: string } } = await meRes.json()
        if (!meData.user?.id) throw new Error('Session expired. Please sign in again.')

        const updateRes: Response = await fetch(`/api/users/${meData.user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscriptionType: 'free' }), // Ensure it matches your schema field
        })

        if (!updateRes.ok) {
          const data: { errors?: { message: string }[] } = await updateRes.json().catch(() => ({}))
          throw new Error(data.errors?.[0]?.message || 'Failed to update plan. Please try again.')
        }

        router.push('/')
        router.refresh()
      } else if (selectedPlan === 'pro') {
        // --- LOGIC FOR PRO PLAN (Must go through Stripe) ---
        const checkoutRes = await fetch('/api/checkout', {
          method: 'POST',
        })

        const checkoutData = await checkoutRes.json()

        if (checkoutData.url) {
          // Redirect the user securely to the Stripe-hosted checkout page
          window.location.href = checkoutData.url
        } else {
          throw new Error(checkoutData.error || 'Failed to create secure checkout session.')
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  if (isCheckingSubscription) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <p className="text-white text-lg">Loading…</p>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] p-6 font-sans">
      <div className="w-full max-w-[560px] bg-[rgba(20,20,20,0.92)] rounded-lg px-10 py-12 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        <h1 className="text-white text-[32px] font-bold mb-7 leading-tight">Choose Your Plan</h1>
        <p className="text-[#8c8c8c] text-sm -mt-4 mb-6">
          You can always change this later in your account settings.
        </p>

        {error && (
          <div className="bg-netflix-red/12 border border-netflix-red/35 rounded-md text-[#f5b7b1] px-4 py-3 mb-5 text-sm leading-relaxed">
            {error}
          </div>
        )}

        <div className="flex gap-4 mb-6 max-[480px]:flex-col">
          {PLANS.map((plan: PlanOption) => (
            <button
              key={plan.id}
              type="button"
              className={`flex-1 bg-netflix-card border-2 rounded-lg p-5 cursor-pointer text-left text-white transition-[border-color,background] hover:not-disabled:border-[#555] ${
                selectedPlan === plan.id
                  ? 'border-netflix-red bg-netflix-red/6'
                  : 'border-netflix-input'
              }`}
              onClick={() => setSelectedPlan(plan.id)}
              disabled={isLoading}
            >
              <div className="flex justify-between items-baseline mb-3.5">
                <span className="text-lg font-bold">{plan.name}</span>
                <span className="text-base font-semibold text-netflix-red">{plan.price}</span>
              </div>
              <ul className="list-none m-0 p-0">
                {plan.features.map((feature: string) => (
                  <li
                    key={feature}
                    className="text-[#b3b3b3] text-[13px] py-1 leading-relaxed before:content-['✓_'] before:text-green-500"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="w-full py-3.5 mt-2 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:not-disabled:bg-netflix-red-dark disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={handleConfirm}
          disabled={isLoading}
        >
          {isLoading ? 'Processing…' : 'Continue'}
        </button>
      </div>
    </div>
  )
}
