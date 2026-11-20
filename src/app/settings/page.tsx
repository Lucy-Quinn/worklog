import type { Metadata } from 'next'
import { ExportButtons } from './ExportButtons'
import { ReviewExport } from './ReviewExport'
import { ThemeToggle } from '@/components/layout/Sidebar/ThemeToggle'
import styles from './page.module.scss'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Settings</h1>
      </div>

      <div className={styles.sections}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>App Settings</h2>
          <div className={styles.sectionBody}>
            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <span className={styles.settingLabel}>Theme</span>
                <span className={styles.settingDesc}>Toggle between light and dark mode.</span>
              </div>
              <ThemeToggle />
            </div>
            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <span className={styles.settingLabel}>Week start day</span>
                <span className={styles.settingDesc}>Currently fixed to Monday.</span>
              </div>
              <span className={styles.comingSoon}>Coming soon</span>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Export</h2>
          <div className={styles.sectionBody}>
            <ReviewExport />
            <ExportButtons />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>AI Features</h2>
          <div className={styles.sectionBody}>
            <div className={styles.settingRow}>
              <div className={styles.settingInfo}>
                <span className={styles.settingLabel}>✦ Polish notes</span>
                <span className={styles.settingDesc}>
                  Rewrites notes to be clear, professional, and correctly spelled using Google Gemini.
                  Falls back to basic rule-based formatting if no key is set.
                </span>
              </div>
              <span className={process.env.GEMINI_API_KEY ? styles.configured : styles.notConfigured}>
                {process.env.GEMINI_API_KEY ? '✓ Gemini connected' : 'Using basic rules'}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
