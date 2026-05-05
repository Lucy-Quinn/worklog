import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Sidebar } from '@/components/layout/Sidebar/Sidebar'
import './globals.scss'

export const metadata: Metadata = {
  title: { default: 'Work Log', template: '%s · Work Log' },
  description: 'Personal work diary for tracking weekly progress and achievements.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Prevent flash of wrong theme on load */}
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var t = localStorage.getItem('theme');
            var p = t || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            document.documentElement.setAttribute('data-theme', p);
          } catch(e) {}
        ` }} />
      </head>
      <body>
        <div className="appShell">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
          <main className="mainContent">{children}</main>
        </div>
      </body>
    </html>
  )
}
