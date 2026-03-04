'use client'

import { useActionState, useCallback, useState } from 'react'
import Toast from '@/components/Toast'

interface ProfileFormProps {
  email: string
  firstName: string
  lastName: string
  avatarUrl: string // <--- Changed back to strictly string
  updateAction: (formData: FormData) => Promise<{ success: boolean; error?: string }>
}

const inputClasses =
  'w-full px-4 py-3.5 bg-netflix-input border border-netflix-border rounded-md text-white text-[15px] outline-none transition-colors focus:border-netflix-red focus:ring-2 focus:ring-netflix-red/15 placeholder:text-[#8c8c8c]'
const labelClasses = 'block text-[#b3b3b3] text-[13px] font-medium mb-1.5 tracking-wide'

export default function ProfileForm({
  email,
  firstName,
  lastName,
  avatarUrl,
  updateAction,
}: ProfileFormProps): React.JSX.Element {
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null)
  // Initializes with either their real avatar OR the placeholder-avatar.png
  const [previewUrl, setPreviewUrl] = useState<string>(avatarUrl)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSubmit = useCallback(
    async (_prev: unknown, formData: FormData): Promise<{ success: boolean; error?: string }> => {
      const result = await updateAction(formData)

      if (result.success) {
        setToast({ message: 'Profile updated successfully.', variant: 'success' })
      } else {
        setToast({ message: result.error ?? 'Failed to update profile.', variant: 'error' })
      }

      return result
    },
    [updateAction],
  )

  const [, formAction, isPending] = useActionState(handleSubmit, {
    success: false,
  })

  return (
    <>
      {toast && (
        <Toast message={toast.message} variant={toast.variant} onDismiss={() => setToast(null)} />
      )}

      <form action={formAction} noValidate>
        {/* ── Avatar Upload Section ── */}
        <div className="mb-6 flex items-center gap-6">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-netflix-input flex-shrink-0 border border-netflix-border">
            {/* The SVG is gone! It just flawlessly renders whichever URL is in state */}
            <img src={previewUrl} alt="Avatar Preview" className="w-full h-full object-cover" />
          </div>
          <div>
            <label className={labelClasses}>Profile Picture</label>
            <input
              type="file"
              name="avatar"
              accept="image/*"
              onChange={handleImageChange}
              disabled={isPending}
              className="block w-full text-sm text-[#8c8c8c] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-bold file:bg-[#333] file:text-white hover:file:bg-[#444] transition cursor-pointer"
            />
            <p className="text-[#666] text-xs mt-2">Recommended: Square image, max 2MB.</p>
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="email" className={labelClasses}>
            Email
          </label>
          <input
            id="email"
            type="email"
            defaultValue={email}
            disabled
            className="w-full px-4 py-3.5 bg-netflix-input/50 border border-netflix-border rounded-md text-[#666] text-[15px] outline-none cursor-not-allowed"
          />
          <p className="text-[#666] text-xs mt-1">Email cannot be changed.</p>
        </div>

        <div className="flex gap-3 max-[480px]:flex-col max-[480px]:gap-0">
          <div className="mb-4 flex-1">
            <label htmlFor="firstName" className={labelClasses}>
              First Name
            </label>
            <input
              id="firstName"
              type="text"
              name="firstName"
              defaultValue={firstName}
              disabled={isPending}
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
              name="lastName"
              defaultValue={lastName}
              disabled={isPending}
              className={inputClasses}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3.5 mt-1 bg-netflix-red text-white border-none rounded-md text-base font-semibold cursor-pointer transition-[background,opacity] tracking-wide hover:not-disabled:bg-netflix-red-dark disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </>
  )
}
