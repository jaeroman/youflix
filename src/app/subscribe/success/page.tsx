'use client'

import { useRouter } from 'next/navigation'

export default function SubscriptionSuccessPage(): React.JSX.Element {
  const router = useRouter()

  const handleGoHome = (): void => {
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] p-6 font-sans">
      <div className="w-full max-w-[480px] bg-[rgba(20,20,20,0.92)] rounded-lg px-10 py-12 shadow-[0_8px_32px_rgba(0,0,0,0.6)] text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-white text-[28px] font-bold mb-4 leading-tight">
          You&apos;re All Set!
        </h1>
        <p className="text-[#b3b3b3] text-base mb-8 leading-relaxed">
          Your Pro subscription is now active. Enjoy unlimited access to our full catalog in 4K Ultra
          HD with no ads.
        </p>
        <button
          type="button"
          onClick={handleGoHome}
          className="w-full py-3.5 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:bg-netflix-red-dark"
        >
          Start Watching
        </button>
      </div>
    </div>
  )
}

