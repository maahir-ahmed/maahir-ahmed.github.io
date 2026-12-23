import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { SITE_URL, metadataFor } from '../lib/seo'
import './globals.css'

// Downloaded at build time and served from this site, so pages make no
// request to Google. The variables feed --font-sans and --font-mono.
const plexSans = IBM_Plex_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plex-sans',
})
const plexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plex-mono',
})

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
    <html lang="en" data-theme="dark" className={`${plexSans.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint so light mode never flashes dark */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}",
          }}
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
