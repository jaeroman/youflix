import Link from 'next/link'

export default function Button({
  text,
  link,
  primary,
}: {
  text: string
  link: string
  primary: boolean
}) {
  return (
    <Link
      href={link}
      className={`px-4 py-2 rounded transition font-bold ${primary ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white text-netflix-red hover:text-netflix-red-dark'}`}
    >
      {text}
    </Link>
  )
}
