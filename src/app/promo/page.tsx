import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PromoFilm from '@/features/promo/components/PromoFilm'

export const metadata: Metadata = {
  title: 'Promo',
  robots: { index: false },
}

// The source of the promo video. Dev only: `pnpm promo:record` renders it to a file.
export default async function PromoPage({
  searchParams,
}: {
  searchParams: Promise<{ record?: string }>
}) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { record } = await searchParams
  return <PromoFilm autoplay={record === undefined} />
}
