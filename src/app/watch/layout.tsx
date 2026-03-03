import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'YouFlix - Watch',
  description: 'Stream movies and TV shows on YouFlix.',
}

export default function WatchLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <html lang="en">
      <body className="m-0 p-0 bg-black text-white">{children}</body>
    </html>
  )
}
