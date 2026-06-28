// Throwaway test: proves the Google service-account auth + Sheet sharing work.
// Run from the project root:
//   node --env-file=.env.local scripts/test-sheets.mjs
// On success it appends one TEST row you can delete. Any failure prints why.

import { google } from 'googleapis'

const spreadsheetId = process.env.GOOGLE_SHEETS_ID
const tab = process.env.GOOGLE_SHEETS_TAB || 'Sheet1'
const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')

if (!spreadsheetId || !email || !key) {
  console.error('❌ Missing env. Got:', {
    GOOGLE_SHEETS_ID: !!spreadsheetId,
    GOOGLE_SERVICE_ACCOUNT_EMAIL: !!email,
    GOOGLE_PRIVATE_KEY: !!key,
  })
  process.exit(1)
}

const auth = new google.auth.JWT({
  email,
  key,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
})
const sheets = google.sheets({ version: 'v4', auth })

try {
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tab}!A:K`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[new Date().toISOString(), 'TEST-CODE', 'TEST-ORDER', 'Test Guest',
        'test@example.com', 'Test Event', 'Test Timeslot', 'Hot Drinks: Earl Grey',
        1, '0.00', '']],
    },
  })
  console.log('✅ Wrote a TEST row to the Sheet. Auth + sharing work. Delete that row when done.')
} catch (err) {
  console.error('❌ Append failed:', err.message)
  if (String(err.message).includes('403')) {
    console.error('   → 403 usually means the Sheet is not shared with', email, '(give it Editor).')
  }
  if (String(err.message).toLowerCase().includes('decoder') || String(err.message).includes('DECODER')) {
    console.error('   → key format issue: make sure GOOGLE_PRIVATE_KEY kept its \\n and surrounding quotes.')
  }
  process.exit(1)
}
