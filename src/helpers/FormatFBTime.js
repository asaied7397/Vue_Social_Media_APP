import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export function formatFbTime(isoDate) {
  const now = dayjs()
  const date = dayjs(isoDate)

  const diffSeconds = now.diff(date, 'second')

  if (diffSeconds < 60) return 'Just now'

  const diffMinutes = now.diff(date, 'minute')
  if (diffMinutes < 60) return `${diffMinutes} Mins Ago`

  const diffHours = now.diff(date, 'hour')
  if (diffHours < 24) return `${diffHours} Hrs Ago`

  const diffDays = now.diff(date, 'day')
  if (diffDays < 30) return `${diffDays} Days Ago`

  const diffMonths = now.diff(date, 'month')
  if (diffMonths < 12) return `${diffMonths} Mths Ago`

  const diffYears = now.diff(date, 'year')
  return `${diffYears} Yrs Ago`
}
