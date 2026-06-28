import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// The verified sender, e.g. "Ecriture Studios <tickets@yourdomain.com>".
// For first tests you can use "onboarding@resend.dev".
const from = process.env.RESEND_FROM || 'Ecriture Studios <onboarding@resend.dev>'

interface TicketEmail {
  to: string
  eventName: string
  name: string
  timeslot: string
  choices: string
  code: string
  pdfBase64: string
}

export async function sendTicketEmail(t: TicketEmail): Promise<void> {
  const html = `
    <div style="font-family:Helvetica,Arial,sans-serif;color:#032542;line-height:1.5">
      <h2 style="margin:0 0 8px">${t.eventName}</h2>
      <p>Hi ${t.name}, your ticket is confirmed.</p>
      <p><strong>Timeslot:</strong> ${t.timeslot}</p>
      ${t.choices ? `<p><strong>Your choices:</strong> ${t.choices}</p>` : ''}
      <p><strong>Ticket code:</strong> ${t.code}</p>
      <p>Your ticket (with QR code) is attached as a PDF — show it at the door.</p>
    </div>`

  await resend.emails.send({
    from,
    to: t.to,
    subject: `${t.eventName} — ${t.timeslot}`,
    html,
    attachments: [{ filename: `ticket-${t.code}.pdf`, content: t.pdfBase64 }],
  })
}
