import App from '../App'
import { getPageContent, pageMetadata, sectionValues } from '../lib/content'
import { jsonLdText, personJsonLd } from '../lib/seo'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return pageMetadata('home')
}

export default async function Page() {
  const [content, hero, contact] = await Promise.all([
    getPageContent('home'),
    sectionValues('home', 'hero'),
    sectionValues('home', 'contact'),
  ])
  // Only what the page itself shows: name, hero text, photo and LinkedIn
  const person = personJsonLd({ name: hero.name, description: hero.description, sameAs: [contact.linkedinUrl] })
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(person) }} />
      <App content={content} />
    </>
  )
}
