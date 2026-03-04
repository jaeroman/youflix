import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import ManageBillingButton from '@/app/account/ManageBillingButton'
import ProfileForm from '@/app/account/ProfileForm'
import LogoutButton from '@/components/LogoutButton'

export default async function AccountPage(): Promise<React.JSX.Element> {
  const payload = await getPayload({ config: configPromise })
  const headersList = await headers()
  const { user: authUser } = await payload.auth({ headers: headersList })

  if (!authUser) {
    redirect('/login')
  }

  // Fetch the full user to ensure the avatar relation is populated with the image URL
  const user = await payload.findByID({
    collection: 'users',
    id: authUser.id,
    depth: 1,
  })

  async function updateProfile(formData: FormData): Promise<{ success: boolean; error?: string }> {
    'use server'

    const newFirstName = formData.get('firstName') as string | null
    const newLastName = formData.get('lastName') as string | null
    const avatarFile = formData.get('avatar') as File | null

    if (!newFirstName?.trim() || !newLastName?.trim()) {
      return { success: false, error: 'First name and last name are required.' }
    }

    if (!user) {
      return { success: false, error: 'Session expired. Please sign in again.' }
    }

    try {
      const payload = await getPayload({ config: configPromise })
      let avatarId: string | undefined = undefined

      // 1. Check if a file was actually selected (size > 0)
      if (avatarFile && avatarFile.size > 0) {
        const arrayBuffer = await avatarFile.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Upload the image to the Media collection
        const media = await payload.create({
          collection: 'media',
          data: {
            alt: `${newFirstName.trim()}'s Avatar`,
          },
          file: {
            data: buffer,
            name: avatarFile.name,
            mimetype: avatarFile.type,
            size: avatarFile.size,
          },
        })
        avatarId = media.id as string
      }

      // 2. Update the user profile
      await payload.update({
        collection: 'users',
        id: user.id,
        data: {
          firstName: newFirstName.trim(),
          lastName: newLastName.trim(),
          ...(avatarId ? { avatar: avatarId } : {}), // Only update avatar if a new one was uploaded
        },
      })
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update profile.'
      return { success: false, error: message }
    }

    revalidatePath('/account')
    return { success: true }
  }

  const planLabel = user.subscriptionType === 'pro' ? 'Pro' : 'Free'
  const statusLabel =
    user.subscriptionStatus === 'active'
      ? 'Active'
      : user.subscriptionStatus === 'canceled'
        ? 'Canceled'
        : 'Inactive'
  const statusColor =
    user.subscriptionStatus === 'active'
      ? 'text-green-400'
      : user.subscriptionStatus === 'canceled'
        ? 'text-yellow-400'
        : 'text-[#8c8c8c]'

  // Safely grab the avatar URL or fall back to your placeholder image
  const avatarUrl =
    typeof user.avatar === 'object' && user.avatar?.url
      ? user.avatar.url
      : '/avatar_placeholder.png'

  return (
    <>
      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-12 py-4 bg-gradient-to-b from-black/80 to-transparent fixed top-0 left-0 right-0 z-50 max-md:px-5 max-md:py-3">
        <Link
          href="/"
          className="text-[28px] font-extrabold text-netflix-red tracking-tight no-underline max-md:text-[22px]"
        >
          YOUFLIX
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-[#ccc] no-underline transition-colors hover:text-white flex items-center gap-1.5"
          >
            ← Back to Browse
          </Link>
          <LogoutButton />
        </div>
      </nav>

      {/* ── Page Content ── */}
      <main className="min-h-screen pt-24 pb-16 px-6 bg-[linear-gradient(rgba(0,0,0,0.75),rgba(0,0,0,0.85)),radial-gradient(ellipse_at_top,#1a0000_0%,#000_70%)] font-sans">
        <div className="w-full max-w-[600px] mx-auto space-y-8">
          <h1 className="text-white text-[32px] font-bold leading-tight">My Account</h1>

          {/* ── Profile Information ── */}
          <section className="bg-[rgba(20,20,20,0.92)] rounded-lg px-8 py-8 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
            <h2 className="text-xl font-bold mb-5 text-white">Profile Information</h2>
            <ProfileForm
              email={user.email}
              firstName={user.firstName || ''}
              lastName={user.lastName || ''}
              avatarUrl={avatarUrl}
              updateAction={updateProfile}
            />
          </section>

          {/* ── Subscription Plan ── */}
          <section className="bg-[rgba(20,20,20,0.92)] rounded-lg px-8 py-8 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
            <h2 className="text-xl font-bold mb-5 text-white">Subscription</h2>

            <div className="flex items-center justify-between mb-4 max-[480px]:flex-col max-[480px]:items-start max-[480px]:gap-3">
              <div>
                <p className="text-[#b3b3b3] text-sm mb-1">Current Plan</p>
                <p className="text-white text-2xl font-bold">{planLabel}</p>
              </div>
              <div className="text-right max-[480px]:text-left">
                <p className="text-[#b3b3b3] text-sm mb-1">Status</p>
                <p className={`text-base font-semibold ${statusColor}`}>{statusLabel}</p>
              </div>
            </div>

            {user.subscriptionType === 'pro' ? (
              <div className="flex gap-3 mt-5 max-[480px]:flex-col">
                <ManageBillingButton />
              </div>
            ) : (
              <Link
                href="/subscribe/upgrade"
                className="block w-full py-3.5 mt-3 bg-netflix-red text-white text-center border-none rounded-md text-base font-semibold no-underline transition-[background] tracking-wide hover:bg-netflix-red-dark"
              >
                Upgrade to Pro
              </Link>
            )}
          </section>
        </div>
      </main>
    </>
  )
}
