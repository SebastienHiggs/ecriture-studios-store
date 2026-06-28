import { google } from 'googleapis'

// Booking log → Google Sheet. The Sheet is a convenient, shareable read-out for
// catering/planning; Stripe stays the record of truth. Auth is a service account
// (server-only). Don't forget to SHARE the Sheet with GOOGLE_SERVICE_ACCOUNT_EMAIL
// (Editor) or every write 403s.

const spreadsheetId = process.env.GOOGLE_SHEETS_ID || ''
// The tab name. Override with GOOGLE_SHEETS_TAB if your tab isn't "Sheet1".
const tab = process.env.GOOGLE_SHEETS_TAB || 'Sheet1'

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

/** True if this Stripe session id is already in the Order ID column (column C). */
export async function orderAlreadyLogged(orderId: string): Promise<boolean> {
  const sheets = getSheets()
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${tab}!C:C`,
  })
  const ids = (res.data.values ?? []).flat()
  return ids.includes(orderId)
}

export async function appendBookingRows(rows: BookingRow[]): Promise<void> {
  if (rows.length === 0) return
  const sheets = getSheets()
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tab}!A:K`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows },
  })
}
