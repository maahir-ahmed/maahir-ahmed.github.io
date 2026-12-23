import { SITE_URL } from '../lib/seo'

// Real directives only. The CTF breadcrumb lives in /.well-known/security.txt:
// Cloudflare serves its own robots.txt for this zone, so a hint here would be
// invisible in production and duplicate the one that does work.
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
