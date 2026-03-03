import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'My Account – YouFlix',
  description: 'Manage your YouFlix account settings.',
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <html lang="en">
      <body className="m-0 p-0 bg-netflix-bg text-white">{children}</body>
    </html>
  )
}
