// Throwaway test: proves Resend (API key + verified sender domain) works and that
// the QR-code PDF generates + attaches. Sends one real email.
//   node --env-file=.env.local scripts/test-email.mjs [recipient]
// Defaults to sebastienjhiggs@gmail.com.

import QRCode from 'qrcode'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { Resend } from 'resend'

const to = process.argv[2] || 'sebastienjhiggs@gmail.com'
const from = process.env.RESEND_FROM
const eventName = process.env.EVENT_NAME || 'Test Event'
const code = 'TEST-' + Math.floor(Math.random() * 10000)

if (!process.env.RESEND_API_KEY || !from) {
  console.error('❌ Missing RESEND_API_KEY or RESEND_FROM in env.')
  process.exit(1)
}

// Build a minimal QR PDF (mirrors lib/ticket.ts).
const qrPng = await QRCode.toBuffer(code, { width: 300, margin: 1 })
const pdf = await PDFDocument.create()
const page = pdf.addPage([400, 560])
const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
const png = await pdf.embedPng(qrPng)
const navy = rgb(0.012, 0.145, 0.259)
page.drawText(eventName, { x: 40, y: 510, size: 22, font: bold, color: navy })
page.drawImage(png, { x: 100, y: 200, width: 200, height: 200 })
page.drawText(`Code: ${code}`, { x: 40, y: 150, size: 12, font: bold, color: navy })
const pdfBase64 = Buffer.from(await pdf.save()).toString('base64')

const resend = new Resend(process.env.RESEND_API_KEY)
const { data, error } = await resend.emails.send({
  from,
  to,
  subject: `${eventName} — test ticket`,
  html: `<p>Test ticket. Code: <strong>${code}</strong>. PDF with QR attached.</p>`,
  attachments: [{ filename: `ticket-${code}.pdf`, content: pdfBase64 }],
})

if (error) {
  console.error('❌ Resend rejected the send:', error)
  process.exit(1)
}
console.log(`✅ Sent to ${to}. Resend id: ${data?.id}. Check your inbox (and spam).`)
