'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface RegisterFormState {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
}

const INITIAL_FORM: RegisterFormState = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function RegisterPage(): React.JSX.Element {
  const [form, setForm] = useState<RegisterFormState>(INITIAL_FORM)
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const router = useRouter()

  const updateField = <K extends keyof RegisterFormState>(
    field: K,
    value: RegisterFormState[K],
  ): void => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const validate = (): string | null => {
    if (!form.firstName.trim()) return 'First name is required.'
    if (!form.lastName.trim()) return 'Last name is required.'
    if (!form.email.trim()) return 'Email is required.'
    if (!form.password) return 'Password is required.'
    if (form.password.length < 6) return 'Password must be at least 6 characters.'
    if (form.password !== form.confirmPassword) return 'Passwords do not match.'
    return null
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    setError('')

    const validationError: string | null = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsLoading(true)

    try {
      const res: Response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      })

      if (!res.ok) {
        const data: { errors?: { message: string }[] } = await res.json().catch(() => ({}))
        throw new Error(data.errors?.[0]?.message || 'Registration failed. Please try again.')
      }

      // Auto-login after successful registration
      const loginRes: Response = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.trim(), password: form.password }),
      })

      if (!loginRes.ok) {
        // Registration succeeded but auto-login failed — fall back to login page
        router.push('/login')
        return
      }

      router.push('/subscribe')
      router.refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const inputClasses: string =
    'w-[100%] px-4 py-3.5 bg-netflix-input border border-netflix-border rounded-md text-white text-[15px] outline-none transition-colors focus:border-netflix-red focus:ring-2 focus:ring-netflix-red/15 placeholder:text-[#8c8c8c]'
  const labelClasses: string = 'block text-[#b3b3b3] text-[13px] font-medium mb-1.5 tracking-wide'

  return (
    <div className="flex items-center justify-center min-h-screen bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] p-6 font-sans">
      <div className="w-full max-w-[450px] bg-[rgba(20,20,20,0.92)] rounded-lg px-10 py-12 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        <h1 className="text-white text-[32px] font-bold mb-7 leading-tight">Create Account</h1>

        {error && (
          <div className="bg-netflix-red/12 border border-netflix-red/35 rounded-md text-[#f5b7b1] px-4 py-3 mb-5 text-sm leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} noValidate>
          <div className="flex gap-3 max-[480px]:flex-col max-[480px]:gap-0">
            <div className="mb-4 flex-1">
              <label htmlFor="firstName" className={labelClasses}>
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                placeholder="John"
                value={form.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
                autoComplete="given-name"
                required
                disabled={isLoading}
                className={inputClasses}
              />
            </div>
            <div className="mb-4 flex-1">
              <label htmlFor="lastName" className={labelClasses}>
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                placeholder="Doe"
                value={form.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
                autoComplete="family-name"
                required
                disabled={isLoading}
                className={inputClasses}
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="email" className={labelClasses}>
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              autoComplete="email"
              required
              disabled={isLoading}
              className={inputClasses}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className={labelClasses}>
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
              disabled={isLoading}
              className={inputClasses}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className={labelClasses}>
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              autoComplete="new-password"
              required
              disabled={isLoading}
              className={inputClasses}
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 mt-2 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:not-disabled:bg-netflix-red-dark disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-[#8c8c8c] text-sm">
          Already have an account?{' '}
          <Link href="/login" className="text-white no-underline font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
