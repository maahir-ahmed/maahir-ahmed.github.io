import UniversityApp from '../../UniversityApp'
import { getPageContent, pageMetadata } from '../../lib/content'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return pageMetadata('university')
}

export default async function UniversityPage() {
  return <UniversityApp content={await getPageContent('university')} />
}
