'use client'

import { useState } from 'react'

export default function ManageBillingButton() {
  const [isLoading, setIsLoading] = useState(false)

  const handleManageBilling = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
      })

      const data = await res.json()

      if (data.url) {
        // Redirect the user to the Stripe Customer Portal
        window.location.href = data.url
      } else {
        alert(data.error || 'Something went wrong')
        setIsLoading(false)
      }
    } catch (error) {
      console.error(error)
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleManageBilling}
      disabled={isLoading}
      className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded font-bold transition disabled:opacity-50 hover:cursor-pointer"
    >
      {isLoading ? 'Redirecting...' : 'Manage Subscription'}
    </button>
  )
}
