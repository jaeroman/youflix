'use client'

import { useRouter } from 'next/navigation'

export default function SubscriptionCanceledPage(): React.JSX.Element {
  const router = useRouter()

  const handleRetry = (): void => {
    router.push('/subscribe')
  }

  const handleGoHome = (): void => {
    router.push('/')
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] p-6 font-sans">
      <div className="w-full max-w-[480px] bg-[rgba(20,20,20,0.92)] rounded-lg px-10 py-12 shadow-[0_8px_32px_rgba(0,0,0,0.6)] text-center">
        <div className="text-6xl mb-6">😕</div>
        <h1 className="text-white text-[28px] font-bold mb-4 leading-tight">
          Payment Canceled
        </h1>
        <p className="text-[#b3b3b3] text-base mb-8 leading-relaxed">
          Your subscription was not completed. No charges were made. You can try again anytime or
          continue with the free plan.
        </p>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full py-3.5 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:bg-netflix-red-dark"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={handleGoHome}
            className="w-full py-3.5 bg-transparent text-[#b3b3b3] border border-[#444] rounded-md text-base font-semibold cursor-pointer transition-colors tracking-wide hover:text-white hover:border-[#666]"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    </div>
  )
}

