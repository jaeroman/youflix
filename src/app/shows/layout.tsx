import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'Show – YouFlix',
  description: 'Watch TV shows on YouFlix.',
}

export default function ShowsLayout({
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
