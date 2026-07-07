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
        {/* Key must match THEME_STORAGE_KEY in ThemeToggle.tsx */}
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var storedTheme = localStorage.getItem('theme');
            var preferredTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            document.documentElement.setAttribute('data-theme', preferredTheme);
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
