import { createHash } from 'crypto'
import { readFile } from 'fs/promises'
import path from 'path'
import fontkit from '@pdf-lib/fontkit'
import QRCode from 'qrcode'
import { PDFDocument, rgb, type PDFFont } from 'pdf-lib'

/** One guest's place at an event. */
export interface Ticket {
  code: string
  eventName: string
  when?: string
  venue?: string
  timeslot?: string
  choices: string[] // e.g. "Hot Drinks: Earl Grey"
}

// A human-readable ticket code. Used as the QR payload and printed on the
// ticket. Excludes ambiguous characters (0/O, 1/I) so it's easy to read aloud /
// type at the door if a scan fails.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/**
 * The code for one seat. Worked out from the order rather than picked at random,
 * so if Stripe sends the order twice the guest still has one code. Only the buyer
 * ever sees their order ID, so nobody else can work it out.
 */
export function ticketCode(orderId: string, lineId: string, seat: number, length = 8): string {
  const bytes = createHash('sha256').update(`${orderId}:${lineId}:${seat}`).digest()
  return Array.from(bytes.subarray(0, length), (b) => ALPHABET[b % ALPHABET.length]).join('')
}

const NAVY = rgb(0.012, 0.145, 0.259) // #032542
const PAGE_WIDTH = 400
const MARGIN = 40
const QR_SIZE = 200

// These font files were re-saved with glyph padding (fontTools, `glyf.padding = 4`).
// Without it the PDF library drops most letters, so do the same to any new font and
// look at a finished ticket.
const loadFont = (file: string) => readFile(path.join(process.cwd(), 'assets/fonts', file))

// Everything a guest might see printed, used to decide whether the Chinese and
// Japanese font (10 MB) is needed.
const printed = (name: string, tickets: Ticket[]) =>
  [name, ...tickets.flatMap((t) => [t.eventName, t.when, t.venue, t.timeslot, ...t.choices])].join('')

/** A PDF with one page per ticket, returned as a base64 string. */
export async function buildTicketPdf(
  name: string,
  tickets: Ticket[],
  orderedAt: Date
): Promise<string> {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  // Fixed dates and font names, so the same order always makes the same file.
  pdf.setCreationDate(orderedAt)
  pdf.setModificationDate(orderedAt)
  const embed = async (file: string) =>
    pdf.embedFont(await loadFont(file), { subset: true, customName: file.replace('.ttf', '') })

  const regular = await embed('NotoSans-Regular.ttf')
  const bold = await embed('NotoSans-Bold.ttf')
  const supported = new Map<PDFFont, Set<number>>()
  const has = (font: PDFFont, char: string) => {
    if (!supported.has(font)) supported.set(font, new Set(font.getCharacterSet()))
    return supported.get(font)!.has(char.codePointAt(0)!)
  }
  const needsFallback = [...printed(name, tickets)].some((c) => c.trim() && !has(regular, c))
  const fallback = needsFallback ? await embed('NotoSansSC-Regular.ttf') : null

  // Split text into stretches that one font can print. Characters that no font
  // has, such as emoji, are left out; the email still shows them.
  const runs = (text: string, font: PDFFont) => {
    const out: { text: string; font: PDFFont }[] = []
    for (const char of text) {
      const use = has(font, char) ? font : fallback && has(fallback, char) ? fallback : null
      if (!use) continue
      const last = out.at(-1)
      if (last?.font === use) last.text += char
      else out.push({ text: char, font: use })
    }
    return out
  }
  const widthOf = (text: string, font: PDFFont, size: number) =>
    runs(text, font).reduce((w, run) => w + run.font.widthOfTextAtSize(run.text, size), 0)

  const wrap = (text: string, font: PDFFont, size: number): string[] => {
    const max = PAGE_WIDTH - MARGIN * 2
    return text.normalize('NFC').split(/\r?\n/).flatMap((paragraph) => {
      const lines: string[] = []
      let line = ''
      // Break between words, or anywhere in Chinese and Japanese text.
      for (const word of paragraph.match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]+|\s+/g) ?? []) {
        if (widthOf((line + word).trimEnd(), font, size) <= max) {
          line += word
          continue
        }
        if (line.trim()) lines.push(line.trimEnd())
        line = ''
        // A single word too long for the page is broken wherever it has to be.
        for (const char of word.trimStart()) {
          if (widthOf(line + char, font, size) > max) {
            lines.push(line)
            line = ''
          }
          line += char
        }
      }
      if (line.trim()) lines.push(line.trimEnd())
      return lines
    })
  }

  for (const [i, t] of tickets.entries()) {
    // Lay the text out first, then make the page tall enough to hold it.
    const lines: { text: string; font: PDFFont; size: number; gap: number }[] = []
    const add = (text: string | undefined, size: number, font = regular) =>
      wrap(text ?? '', font, size).forEach((line, n) =>
        lines.push({ text: line, font, size, gap: n === 0 ? 8 : 0 })
      )
    add(t.eventName, 22, bold)
    add(name, 14)
    add(t.when, 12, bold)
    add(t.venue, 12)
    if (t.timeslot) add(`Timeslot: ${t.timeslot}`, 12)
    for (const choice of t.choices) add(choice, 11)

    const textHeight = lines.reduce((h, l) => h + l.gap + l.size * 1.35, 0)
    const footerHeight = QR_SIZE + 90
    const height = Math.max(560, MARGIN + textHeight + 24 + footerHeight + MARGIN)
    const page = pdf.addPage([PAGE_WIDTH, height])
    const write = (text: string, y: number, size: number, font: PDFFont) => {
      let x = MARGIN
      for (const run of runs(text, font)) {
        page.drawText(run.text, { x, y, size, font: run.font, color: NAVY })
        x += run.font.widthOfTextAtSize(run.text, size)
      }
    }

    let y = height - MARGIN
    for (const line of lines) {
      y -= line.gap + line.size * 1.35
      write(line.text, y, line.size, line.font)
    }

    const qr = await pdf.embedPng(await QRCode.toBuffer(t.code, { width: 300, margin: 1 }))
    page.drawImage(qr, { x: (PAGE_WIDTH - QR_SIZE) / 2, y: 120, width: QR_SIZE, height: QR_SIZE })
    write(`Code: ${t.code}`, 90, 12, bold)
    write(
      tickets.length > 1
        ? `Ticket ${i + 1} of ${tickets.length}. Admits one. Present this at the door.`
        : 'Admits one. Present this at the door.',
      66,
      10,
      regular
    )
  }

  return Buffer.from(await pdf.save()).toString('base64')
}
