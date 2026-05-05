import styles from './loading.module.scss'

export default function WeekLoading() {
  return (
    <div className={styles.skeleton}>
      <div className={styles.headerSkeleton}>
        <div className={`${styles.line} ${styles.lineLabel}`} />
        <div className={`${styles.line} ${styles.lineTitle}`} />
      </div>
      {[...Array(4)].map((_, i) => (
        <div key={i} className={styles.cardSkeleton}>
          <div className={`${styles.line} ${styles.lineSm}`} />
          <div className={`${styles.line} ${styles.lineMd}`} />
          <div className={`${styles.line} ${styles.lineLg}`} />
        </div>
      ))}
    </div>
  )
}
