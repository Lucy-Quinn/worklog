import { PrismaClient } from '@prisma/client'

// SQLite stores these as strings — keep in sync with src/types/index.ts
const PRStatus = { OPENED: 'OPENED', MERGED: 'MERGED', REVIEWED: 'REVIEWED' } as const
const AchievementCategory = {
  IMPACT: 'IMPACT',
  COLLABORATION: 'COLLABORATION',
  INITIATIVE: 'INITIATIVE',
  DELIVERY: 'DELIVERY',
  QUALITY: 'QUALITY',
} as const

const prisma = new PrismaClient()

async function main() {
  console.log('Clearing existing data...')
  await prisma.note.deleteMany()
  await prisma.achievement.deleteMany()
  await prisma.ticket.deleteMany()
  await prisma.pullRequest.deleteMany()
  await prisma.week.deleteMany()

  console.log('Seeding weeks...')

  // Week 1: March 17, 2026
  await prisma.week.create({
    data: {
      weekStart: new Date('2026-03-16T00:00:00.000Z'),
      summary:
        'Heavy auth week. The JWT migration landed cleanly — the refactor touched more files than expected but tests held up. The session expiry fix needs a follow-up in staging before we can close the ticket.',
      pullRequests: {
        create: [
          {
            title: 'Refactor auth middleware to use JWT',
            link: 'https://github.com/acme/platform/pull/412',
            status: PRStatus.MERGED,
            notes: 'Reviewed by Sarah. Needed one round of feedback on the token refresh logic.',
          },
          {
            title: 'Add rate limiting to API endpoints',
            link: 'https://github.com/acme/platform/pull/419',
            status: PRStatus.REVIEWED,
            notes: 'Used sliding window algorithm. Waiting on product sign-off for the limits.',
          },
          {
            title: 'Fix session expiry edge case for long-lived tokens',
            link: 'https://github.com/acme/platform/pull/424',
            status: PRStatus.MERGED,
          },
        ],
      },
      tickets: {
        create: [
          {
            ticketKey: 'AUTH-142',
            title: 'Investigate token refresh failures in production',
            url: 'https://acme.atlassian.net/browse/AUTH-142',
            notes: 'Root cause was a race condition in the refresh handler.',
          },
          {
            ticketKey: 'AUTH-155',
            title: 'Update auth docs for JWT migration',
            url: 'https://acme.atlassian.net/browse/AUTH-155',
          },
          {
            ticketKey: 'INFRA-89',
            title: 'Review nginx config for upstream timeouts',
            url: 'https://acme.atlassian.net/browse/INFRA-89',
          },
        ],
      },
      achievements: {
        create: [
          {
            title: 'Resolved critical auth bug affecting 12% of users',
            detail:
              'Identified and fixed a race condition in the token refresh handler that was causing silent session drops. Zero incidents since the fix deployed.',
            category: AchievementCategory.IMPACT,
          },
          {
            title: 'Pair programmed with new hire on auth flow',
            detail: 'Spent two sessions walking through the JWT implementation and code review process.',
            category: AchievementCategory.COLLABORATION,
          },
          {
            title: 'Proactively identified rate limiting gap before launch',
            detail: 'Flagged missing rate limiting on public endpoints during review — not in the original spec.',
            category: AchievementCategory.INITIATIVE,
          },
        ],
      },
      notes: {
        create: [
          {
            content:
              'Need to follow up on AUTH-142 in staging — the fix looks right but I want to see it run under load before closing. Also worth checking if the nginx timeout config change could affect the token refresh window.',
          },
        ],
      },
    },
  })

  // Week 2: March 24, 2026
  await prisma.week.create({
    data: {
      weekStart: new Date('2026-03-23T00:00:00.000Z'),
      summary:
        'Dashboard feature week. Shipped the analytics component ahead of schedule. The Chart.js integration had a tricky type issue but resolved it with a custom wrapper. E2E tests are in good shape.',
      pullRequests: {
        create: [
          {
            title: 'Add dashboard analytics component',
            link: 'https://github.com/acme/platform/pull/431',
            status: PRStatus.MERGED,
            notes: 'Main dashboard feature. Included memoization for the data transform layer.',
          },
          {
            title: 'Integrate Chart.js for metrics visualisation',
            link: 'https://github.com/acme/platform/pull/438',
            status: PRStatus.OPENED,
            notes: 'Hit a type mismatch in Chart.js v4 — created a thin wrapper component to isolate it.',
          },
          {
            title: 'Write E2E tests for dashboard views',
            link: 'https://github.com/acme/platform/pull/440',
            status: PRStatus.REVIEWED,
          },
        ],
      },
      tickets: {
        create: [
          {
            ticketKey: 'DASH-201',
            title: 'Dashboard performance audit',
            url: 'https://acme.atlassian.net/browse/DASH-201',
            notes: 'Found and fixed two unnecessary re-renders using React DevTools.',
          },
          {
            ticketKey: 'DASH-208',
            title: 'Export metrics to CSV',
            url: 'https://acme.atlassian.net/browse/DASH-208',
          },
          {
            ticketKey: 'FE-44',
            title: 'Accessibility audit for new dashboard components',
            url: 'https://acme.atlassian.net/browse/FE-44',
            notes: 'Added aria-labels and keyboard navigation support to all chart interactions.',
          },
        ],
      },
      achievements: {
        create: [
          {
            title: 'Delivered dashboard feature 2 days ahead of schedule',
            detail:
              'Finished the analytics component early by scoping tightly and deferring the CSV export to a follow-up ticket.',
            category: AchievementCategory.DELIVERY,
          },
          {
            title: 'Improved dashboard load time by 40% via memoization',
            detail:
              'Profiled the render cycle and identified an expensive transform happening on every render. Memoized the result and added a stale-time check.',
            category: AchievementCategory.QUALITY,
          },
          {
            title: 'Presented dashboard demo to stakeholders',
            detail: 'Led the sprint demo. Got positive feedback from the PM and two direct feature requests captured.',
            category: AchievementCategory.IMPACT,
          },
        ],
      },
      notes: {
        create: [
          {
            content:
              'Chart.js PR still needs sign-off from design before merge — the colour palette is slightly off from the design system. Will sync with design on Monday. DASH-208 (CSV export) pushed to next sprint by agreement.',
          },
        ],
      },
    },
  })

  // Week 3: March 31, 2026
  await prisma.week.create({
    data: {
      weekStart: new Date('2026-03-30T00:00:00.000Z'),
      summary:
        'Infrastructure week. Set up the full CI/CD pipeline for staging and got the auto-scaling policies in place. The VPC migration had a brief DNS hiccup (resolved within 20 mins) but the runbook we wrote made recovery straightforward.',
      pullRequests: {
        create: [
          {
            title: 'Set up CI/CD pipeline for staging environment',
            link: 'https://github.com/acme/platform/pull/455',
            status: PRStatus.MERGED,
            notes:
              'Pipeline runs lint, test, build, and deploy on every push to main. Added Slack notification for failures.',
          },
          {
            title: 'Add Slack notifications for deploy events',
            link: 'https://github.com/acme/platform/pull/461',
            status: PRStatus.MERGED,
          },
        ],
      },
      tickets: {
        create: [
          {
            ticketKey: 'INFRA-102',
            title: 'Migrate staging environment to new VPC',
            url: 'https://acme.atlassian.net/browse/INFRA-102',
            notes: 'DNS propagation delay caused ~20 min downtime. Noted in runbook for next migration.',
          },
          {
            ticketKey: 'INFRA-107',
            title: 'Configure auto-scaling policies for web tier',
            url: 'https://acme.atlassian.net/browse/INFRA-107',
            notes: 'Scale-out threshold set at 70% CPU, scale-in at 30%. Tested with synthetic load.',
          },
          {
            ticketKey: 'OPS-33',
            title: 'Document deployment runbook for staging',
            url: 'https://acme.atlassian.net/browse/OPS-33',
          },
        ],
      },
      achievements: {
        create: [
          {
            title: 'Automated deployment pipeline, reducing manual steps by 80%',
            detail:
              'Previous process required 6 manual steps and a Slack ping to ops. New pipeline is fully automated end-to-end.',
            category: AchievementCategory.DELIVERY,
          },
          {
            title: 'Mentored junior engineer on infrastructure-as-code',
            detail: 'Ran two sessions on Terraform and the AWS provider. They submitted their first infra PR by end of week.',
            category: AchievementCategory.COLLABORATION,
          },
          {
            title: 'Wrote comprehensive deployment runbook adopted by the team',
            detail:
              'Runbook covers VPC migration, rollback steps, and known gotchas. Already used to resolve the DNS incident quickly.',
            category: AchievementCategory.QUALITY,
          },
        ],
      },
      notes: {
        create: [
          {
            content:
              'VPC migration DNS issue logged in the runbook. For the next region, we should add a pre-flight DNS TTL check. Auto-scaling policies need a review after 2 weeks of production data — the thresholds are conservative right now.',
          },
        ],
      },
    },
  })

  console.log('Seed complete — 3 weeks created.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
