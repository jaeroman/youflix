import React from 'react'
import '../globals.css'

export const metadata = {
  description: 'Stream movies and TV shows on YouFlix.',
  title: 'YouFlix',
}

export default async function RootLayout(props: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const { children } = props

  return (
    <html lang="en">
      <body className="m-0 p-0 bg-netflix-bg text-white">
        <main>{children}</main>
      </body>
    </html>
  )
}
