import { notFound } from 'next/navigation'
import ProductionEventPage from '../../../components/production/ProductionEventPage'
import { getProduction, productionMetadata } from '../../../lib/content'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { slug } = await params
  return productionMetadata(slug)
}

export default async function EventPage({ params }) {
  const { slug } = await params
  const production = await getProduction(slug)
  if (!production) notFound()
  return <ProductionEventPage production={production} />
}
