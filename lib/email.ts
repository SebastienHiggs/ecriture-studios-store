import { Resend } from 'resend'
import type { Ticket } from './ticket'

// The verified sender, e.g. "Ecriture Studios <tickets@yourdomain.com>". In
// development this falls back to Resend's test sender.
function sender(): string {
  const from = process.env.RESEND_FROM
  if (from) return from
  if (process.env.NODE_ENV === 'production') throw new Error('RESEND_FROM is not set')
  return 'Ecriture Studios <onboarding@resend.dev>'
}

// Names and choices come from customers, so never put them into HTML as they are.
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Resend reports a rejected email in its result instead of throwing. With the same
// idempotency key it sends only once in 24 hours, however often we ask.
async function send(
  email: {
    to: string
    subject: string
    html: string
    attachments?: { filename: string; content: string }[]
  },
  idempotencyKey: string
): Promise<void> {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({ from: sender(), ...email }, { idempotencyKey })
  if (error) throw new Error(`Resend rejected the email: ${error.name}: ${error.message}`)
}

/** One email for the whole order. `pdfBase64` is null if the PDF couldn't be made. */
export async function sendTicketEmail(order: {
  orderId: string
  to: string
  name: string
  tickets: Ticket[]
  pdfBase64: string | null
}): Promise<void> {
  const { tickets, pdfBase64 } = order
  const many = tickets.length > 1
  const events = new Set(tickets.map((t) => t.eventName))

  const row = (label: string, value?: string) =>
    value ? `<br><strong>${label}:</strong> ${escapeHtml(value).replace(/\n/g, '<br>')}` : ''
  const list = tickets
    .map(
      (t) => `
      <p style="margin:0 0 16px;padding:12px 16px;border:1px solid #D8CBBA">
        <strong style="font-size:17px">${escapeHtml(t.eventName)}</strong>
        ${row('When', t.when)}${row('Where', t.venue)}${row('Timeslot', t.timeslot)}
        ${row('Choices', t.choices.join('; '))}${row('Ticket code', t.code)}
      </p>`
    )
    .join('')

  const ticketWord = many ? 'tickets' : 'ticket'
  const html = `
    <div style="font-family:Helvetica,Arial,sans-serif;color:#032542;line-height:1.5">
      <p>Hi ${escapeHtml(order.name)}, your ${many ? `${tickets.length} tickets are` : 'ticket is'} confirmed.</p>
      ${list}
      <p>${
        pdfBase64
          ? `Your ${ticketWord} ${many ? 'are' : 'is'} attached as a PDF${many ? ', one page per guest' : ''}. Please show the QR code at the door.`
          : `Please show ${many ? 'these ticket codes' : 'this ticket code'} at the door.`
      }</p>
    </div>`

  await send(
    {
      to: order.to,
      subject:
        events.size === 1
          ? `Your ${ticketWord} for ${tickets[0].eventName}`
          : 'Your Ecriture Studios tickets',
      html,
      ...(pdfBase64 && { attachments: [{ filename: `${ticketWord}.pdf`, content: pdfBase64 }] }),
    },
    `tickets-${order.orderId}`
  )
}

/** Tell the owner an order needs a look. Does nothing unless OWNER_ALERT_EMAIL is set. */
export async function sendOwnerAlert(orderId: string, problems: string[]): Promise<void> {
  const to = process.env.OWNER_ALERT_EMAIL
  if (!to) return
  await send(
    {
      to,
      subject: 'A ticket order needs your attention',
      html: `<p>Order <strong>${escapeHtml(orderId)}</strong> (search for this in Stripe):</p>
        <ul>${problems.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`,
    },
    `alert-${orderId}`
  )
}
