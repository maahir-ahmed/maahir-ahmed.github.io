import SecSocApp from '../../SecSocApp'
import { getPageContent } from '../../lib/content'
import { metadataFor } from '../../lib/seo'

export const dynamic = 'force-dynamic'

export const metadata = metadataFor({
  title: 'Maahir Ahmed - SecSoc 2027 Nomination',
  description: 'Candidate statement for Vice President of Internals and Vice President of Technicals.',
  path: '/secsoc',
})

export default async function SecSocPage() {
  return <SecSocApp content={await getPageContent('secsoc')} />
}
