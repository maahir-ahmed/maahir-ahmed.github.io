// Search and link-preview metadata. Every value comes from content the site
// already shows publicly (page text from /admin, or the defaults in pages.js);
// nothing here should ever be read from the environment.

// The public domain, as in public/CNAME and /.well-known/security.txt
export const SITE_URL = 'https://maahirahmed.com'
export const SITE_NAME = 'Maahir Ahmed'
// The hero photo on the home page
export const DEFAULT_IMAGE = { url: '/profile.jpg', width: 938, height: 922 }

// One line, cut at a word boundary, for meta descriptions
export function summarise(text, max = 160) {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\u2013\u2014-]+$/, '')}…`
}

const isLink = (value) => /^(\/(?!\/)|https?:\/\/)\S+$/.test(String(value ?? ''))

// Next.js metadata for one public page. `path` is site-relative.
export function metadataFor({ title, description, path, image }) {
  const summary = summarise(description)
  const images = [isLink(image) ? { url: image } : DEFAULT_IMAGE]
  return {
    title,
    description: summary,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_AU', url: path, title, description: summary, images },
    twitter: { card: 'summary', title, description: summary, images: images.map((img) => img.url) },
  }
}

// schema.org Person for the home page, from its public hero and contact text
export function personJsonLd({ name, description, sameAs = [] }) {
  const links = sameAs.filter((url) => /^https:\/\/\S+$/.test(String(url ?? '')))
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}${DEFAULT_IMAGE.url}`,
    ...(description ? { description: summarise(description, 300) } : {}),
    ...(links.length ? { sameAs: links } : {}),
  }
}

// JSON for a <script type="application/ld+json">. The text is editable in
// /admin, so anything that could close the script tag or start a comment is
// escaped (JSON.parse reads the escapes back as the same characters).
export function jsonLdText(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
