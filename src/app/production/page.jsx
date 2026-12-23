import ProductionApp from '../../ProductionApp'
import { getPageContent, pageMetadata } from '../../lib/content'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return pageMetadata('production')
}

export default async function ProductionPage() {
  return <ProductionApp content={await getPageContent('production')} />
}
