import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'Sign In – YouFlix',
  description: 'Sign in to your YouFlix account',
}

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <html lang="en">
      <body className="m-0 p-0">{children}</body>
    </html>
  )
}
