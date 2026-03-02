import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'Movie – YouFlix',
  description: 'Watch movies on YouFlix.',
}

export default function MoviesLayout({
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
