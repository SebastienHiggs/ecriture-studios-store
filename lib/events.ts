// Event dates, always in Sydney time wherever the code runs. The server uses UTC
// and a customer's phone may be set to another time zone.
const TIME_ZONE = 'Australia/Sydney'

export interface EventDates {
  date: string
  endDate?: string | null
  allDay?: boolean | null
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: TIME_ZONE,
  })

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: TIME_ZONE,
  })

/** e.g. "Saturday, February 6, 2027 · 10:00 AM – 1:00 PM" */
export function formatEventWhen({ date, endDate, allDay }: EventDates): string {
  const start = formatDate(date)
  if (allDay) {
    const end = endDate ? formatDate(endDate) : start
    return end === start ? `${start} · All day` : `${start} – ${end}`
  }
  return `${start} · ${formatTime(date)}${endDate ? ` – ${formatTime(endDate)}` : ''}`
}

/** "2027-02-06 10:00:00" in Sydney time, for the bookings sheet. */
export const sydneyTimestamp = (at: Date) => at.toLocaleString('sv-SE', { timeZone: TIME_ZONE })

/** The moment today began in Sydney, allowing for daylight saving. */
export function startOfSydneyDay(now: Date): Date {
  // Read Sydney's clock as if it were UTC; the difference is Sydney's offset.
  const clock = (at: Date) => Date.parse(`${sydneyTimestamp(at).replace(' ', 'T')}Z`)
  const midnight = Date.parse(`${sydneyTimestamp(now).slice(0, 10)}T00:00:00Z`)
  const offsetAt = (ms: number) => clock(new Date(ms)) - ms
  // The offset can change during the day, so take it at midnight itself.
  const guess = midnight - offsetAt(midnight)
  return new Date(midnight - offsetAt(guess))
}
