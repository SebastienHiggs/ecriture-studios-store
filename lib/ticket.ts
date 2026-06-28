import { randomBytes } from 'crypto'
import QRCode from 'qrcode'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

// A unique, human-readable ticket code. Used as the QR payload and printed on the
// ticket. Excludes ambiguous characters (0/O, 1/I) so it's easy to read aloud /
// type at the door if a scan fails.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function ticketCode(length = 8): string {
  const bytes = randomBytes(length)
  let out = ''
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length]
  return out
}

const NAVY = rgb(0.012, 0.145, 0.259) // #032542

interface TicketData {
  eventName: string
  name: string
  timeslot: string
  choices: string
  code: string
}

/** A one-page PDF ticket with the QR code, returned as a base64 string. */
export async function buildTicketPdf(t: TicketData): Promise<string> {
  const qrPng = await QRCode.toBuffer(t.code, { width: 300, margin: 1 })

  const pdf = await PDFDocument.create()
  const page = pdf.addPage([400, 560])
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const png = await pdf.embedPng(qrPng)

  const write = (s: string, x: number, y: number, size: number, f = font) =>
    page.drawText(s, { x, y, size, font: f, color: NAVY })

  write(t.eventName, 40, 510, 22, bold)
  write(t.name, 40, 478, 14)
  write(`Timeslot: ${t.timeslot}`, 40, 456, 12)
  if (t.choices) write(t.choices, 40, 434, 11)
  page.drawImage(png, { x: 100, y: 120, width: 200, height: 200 })
  write(`Code: ${t.code}`, 40, 90, 12, bold)
  write('Present this at the door.', 40, 66, 10)

  const bytes = await pdf.save()
  return Buffer.from(bytes).toString('base64')
}
