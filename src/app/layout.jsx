import { SITE_URL, metadataFor } from '../lib/seo'
import './globals.css'

// Defaults for pages without their own (the 404 and error screens). Public
// pages build theirs from their hero text; see pageMetadata in lib/content.js.
const defaults = metadataFor({
  title: 'Maahir Ahmed - Computer Science Student',
  description: 'Passionate about cybersecurity, technology, audio-visual production and rock climbing.',
  path: '/',
})

// No canonical or og:url here, so a 404 never claims to be the home page
export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...defaults,
  alternates: undefined,
  openGraph: { ...defaults.openGraph, url: undefined },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint so light mode never flashes dark */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* Every page's <main> carries id="main" */}
        <a href="#main" className="skip-link">Skip to content</a>
        {children}
      </body>
    </html>
  )
}
