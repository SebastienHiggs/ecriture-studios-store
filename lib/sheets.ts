import { google } from 'googleapis'

// Booking log → Google Sheet. The Sheet is a convenient, shareable read-out for
// catering/planning; Stripe stays the record of truth. Auth is a service account
// (server-only). Don't forget to SHARE the Sheet with GOOGLE_SERVICE_ACCOUNT_EMAIL
// (Editor) or every write 403s.

const spreadsheetId = process.env.GOOGLE_SHEETS_ID || ''
// The DEFAULT tab, used when an event doesn't specify its own. Per-event tabs are
// set on the Sanity ticket (`sheetTab`) and passed in explicitly below, so each
// event can log to its own tab (e.g. Tea House → Sheet1, Teddy Charm → Sheet2).
const defaultTab = process.env.GOOGLE_SHEETS_TAB || 'Sheet1'

// Column order MUST match the header row in the Sheet:
// Timestamp | Ticket Code | Order ID | Name | Email | Event | Timeslot | Choices | Quantity | Amount | Attended
export type BookingRow = (string | number)[]

const options = { timeout: 10_000 }

function getSheets() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    // The private key is multiline; stored with literal "\n" in the env var.
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return google.sheets({ version: 'v4', auth })
}

/**
 * The real name of the tab to log to. Ignores stray spaces and capitals, and
 * falls back to the default tab if the event's tab doesn't exist.
 */
export async function resolveTab(wanted?: string): Promise<{ tab: string; missing: boolean }> {
  if (!wanted) return { tab: defaultTab, missing: false }
  const res = await getSheets().spreadsheets.get(
    { spreadsheetId, fields: 'sheets.properties.title' },
    options
  )
  const titles = (res.data.sheets ?? []).map((sheet) => sheet.properties?.title ?? '')
  const tidy = (title: string) => title.trim().toLowerCase()
  const match =
    titles.find((title) => title === wanted) ?? titles.find((title) => tidy(title) === tidy(wanted))
  return { tab: match ?? defaultTab, missing: !match }
}

const range = (tab: string, columns: string) => `'${tab.replace(/'/g, "''")}'!${columns}`

/** True if this Stripe session id is already in the Order ID column (column C) of `tab`. */
export async function orderAlreadyLogged(orderId: string, tab: string): Promise<boolean> {
  const res = await getSheets().spreadsheets.values.get(
    { spreadsheetId, range: range(tab, 'C:C') },
    options
  )
  return (res.data.values ?? []).flat().includes(orderId)
}

export async function appendBookingRows(rows: BookingRow[], tab: string): Promise<void> {
  await getSheets().spreadsheets.values.append(
    {
      spreadsheetId,
      range: range(tab, 'A:K'),
      // RAW, so that a customer's name can never run as a formula.
      valueInputOption: 'RAW',
      requestBody: { values: rows },
    },
    options
  )
}
