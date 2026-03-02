import React from 'react'
import '../globals.css'

export const metadata = {
  title: 'Choose Your Plan – YouFlix',
  description: 'Select a subscription plan for YouFlix',
}

export default function ChoosePlanLayout({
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
