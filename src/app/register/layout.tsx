import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'Create Account – YouFlix',
  description: 'Create your YouFlix account',
}

export default function RegisterLayout({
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
