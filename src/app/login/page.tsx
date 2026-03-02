'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage(): React.JSX.Element {
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.')
      return
    }

    setIsLoading(true)

    try {
      const res: Response = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const data: { errors?: { message: string }[] } = await res.json().catch(() => ({}))
        throw new Error(data.errors?.[0]?.message || 'Invalid email or password.')
      }

      router.push('/')
      router.refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] p-6 font-sans">
      <div className="w-full max-w-[450px] bg-[rgba(20,20,20,0.92)] rounded-lg px-10 py-12 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        <h1 className="text-white text-[32px] font-bold mb-7 leading-tight">Sign In</h1>

        {error && (
          <div className="bg-netflix-red/12 border border-netflix-red/35 rounded-md text-[#f5b7b1] px-4 py-3 mb-5 text-sm leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} noValidate>
          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-[#b3b3b3] text-[13px] font-medium mb-1.5 tracking-wide"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              disabled={isLoading}
              className="w-[100%] px-4 py-3.5 bg-netflix-input border border-netflix-border rounded-md text-white text-[15px] outline-none transition-colors focus:border-netflix-red focus:ring-2 focus:ring-netflix-red/15 placeholder:text-[#8c8c8c]"
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-[#b3b3b3] text-[13px] font-medium mb-1.5 tracking-wide"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              disabled={isLoading}
              className="w-[100%] px-4 py-3.5 bg-netflix-input border border-netflix-border rounded-md text-white text-[15px] outline-none transition-colors focus:border-netflix-red focus:ring-2 focus:ring-netflix-red/15 placeholder:text-[#8c8c8c]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 mt-2 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:not-disabled:bg-netflix-red-dark disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-[#8c8c8c] text-sm">
          New to YouFlix?{' '}
          <Link href="/register" className="text-white no-underline font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
