/** @type {import('next').NextConfig} */
const nextConfig = {
  // Server-rendered: pages read content from Postgres and /admin edits it.
  //
  // trailingSlash is deliberately off. It was on to match the old static
  // export, but it redirects /api/ctf to /api/ctf/, which route handlers do
  // not match — every API route 404s. Old links just take one 308 hop.
  poweredByHeader: false,
  // The CSP only carries directives that cannot affect rendering: no script,
  // style, font or connect rules, which the inline theme script, Next's own
  // inline scripts, EmailJS and Google Fonts would each need allowances for.
  // Nothing on the site renders user-supplied HTML. frame-ancestors is the
  // modern form of X-Frame-Options; both are sent for older browsers.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
          },
          // The site opens no popups that need a handle back to this window
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
      {
        // robots.txt already disallows /admin; this also keeps it out of
        // indexes when a crawler arrives by a link
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
  async rewrites() {
    return [
      // Cloudflare serves its own managed robots.txt for this zone, so the
      // CTF breadcrumb lives at a path the origin still controls.
      { source: '/.well-known/security.txt', destination: '/api/ctf/security-txt' },
    ]
  },
}

export default nextConfig
