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

function getSheets() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    // The private key is multiline; stored with literal "\n" in the env var.
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  return google.sheets({ version: 'v4', auth })
}

/** True if this Stripe session id is already in the Order ID column (column C) of `tab`. */
export async function orderAlreadyLogged(orderId: string, tab = defaultTab): Promise<boolean> {
  const sheets = getSheets()
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${tab}!C:C`,
  })
  const ids = (res.data.values ?? []).flat()
  return ids.includes(orderId)
}

export async function appendBookingRows(rows: BookingRow[], tab = defaultTab): Promise<void> {
  if (rows.length === 0) return
  const sheets = getSheets()
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tab}!A:K`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows },
  })
}
