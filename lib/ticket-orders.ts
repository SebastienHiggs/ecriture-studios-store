import type Stripe from 'stripe'
import { writeClient } from '@/sanity/lib/write-client'
import { getOrderedEventsQuery, ticketDateParams } from '@/sanity/lib/queries'
import { sydneyTimestamp } from '@/lib/events'
import { appendBookingRows, orderAlreadyLogged, resolveTab, type BookingRow } from '@/lib/sheets'
import { buildTicketPdf, ticketCode, type Ticket } from '@/lib/ticket'
import { sendOwnerAlert, sendTicketEmail } from '@/lib/email'

// Fallback event name, only used if a line item somehow has no product name.
const EVENT_NAME = process.env.EVENT_NAME || 'Ecriture Studios Event'

interface TicketLine {
  sanityId?: string
  slotKey?: string
  timeslot?: string
  sheetTab?: string
  quantity: number
  seatPrice: string
  tickets: Ticket[] // one per seat
}

interface OrderedEvent {
  _id: string
  onSale: boolean
  timeslots: { _key: string; label: string; capacity: number | null; booked: number | null }[] | null
}

// What has been done for an order, kept in Sanity so that a repeat delivery picks
// up where the last one stopped. The dot in the ID keeps the document private,
// although the dataset is public.
interface OrderRecord {
  emailedAt?: string
  loggedAt?: string
}
const recordId = (session: Stripe.Checkout.Session) => `ticketOrder.${session.id}`

// Turn slugged option metadata keys back into readable labels, e.g.
// "hot_drinks" -> "Hot Drinks".
const deslug = (key: string) =>
  key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

/** The ticket lines of an order; products are left out. Metadata is set at checkout. */
export function ticketLines(orderId: string, items: Stripe.LineItem[]): TicketLine[] {
  return items.flatMap((item) => {
    const product = item.price?.product as Stripe.Product | undefined
    const meta = product?.metadata ?? {}
    // Orders started before `_type` existed are recognised by their timeslot.
    if (meta._type !== 'ticket' && !meta.timeslot) return []

    const quantity = item.quantity ?? 1
    const choices = Object.entries(meta)
      .filter(([key]) => !key.startsWith('_') && key !== 'sanity_id' && key !== 'timeslot')
      .map(([key, value]) => `${deslug(key)}: ${value}`)
    return [
      {
        sanityId: meta.sanity_id,
        slotKey: meta._slot_key,
        timeslot: meta.timeslot,
        sheetTab: meta._sheet_tab,
        quantity,
        seatPrice: ((item.amount_total ?? 0) / quantity / 100).toFixed(2),
        tickets: Array.from({ length: quantity }, (_, seat) => ({
          code: ticketCode(orderId, item.id, seat),
          eventName: product?.name || EVENT_NAME,
          when: meta._when,
          venue: meta._venue,
          timeslot: meta.timeslot,
          choices,
        })),
      },
    ]
  })
}

/**
 * Count the seats, once per order. Creating the record and raising the counts is
 * one transaction, so a repeat delivery can't count them again. Returns anything
 * the owner should know about.
 */
async function countSeats(session: Stripe.Checkout.Session, lines: TicketLine[]): Promise<string[]> {
  const events = await writeClient.fetch<OrderedEvent[]>(
    getOrderedEventsQuery,
    { ids: lines.map((line) => line.sanityId ?? ''), ...ticketDateParams() },
    { cache: 'no-store' }
  )
  const warnings = new Set<string>()
  const seats = new Map<string, { eventId: string; path: string; count: number; left: number; name: string }>()

  for (const line of lines) {
    const name = `${line.tickets[0].eventName}${line.timeslot ? ` (${line.timeslot})` : ''}`
    const event = events.find((e) => e._id === line.sanityId)
    if (!event) {
      warnings.add(`${name} was paid for, but the event is no longer in Sanity.`)
      continue
    }
    if (!event.onSale) warnings.add(`${name} was paid for after the event finished or was hidden.`)
    if (!line.timeslot) continue // no timeslots, so nothing to count

    const slot =
      event.timeslots?.find((s) => s._key === line.slotKey) ??
      event.timeslots?.find((s) => s.label === line.timeslot)
    if (!slot) {
      warnings.add(`${name}: this timeslot no longer exists, so ${line.quantity} booked place(s) were not counted.`)
      continue
    }
    const key = `${event._id}/${slot._key}`
    const seat = seats.get(key) ?? {
      eventId: event._id,
      path: `timeslots[_key == "${slot._key}"].booked`,
      count: 0,
      left: (slot.capacity ?? 20) - (slot.booked ?? 0),
      name,
    }
    seat.count += line.quantity
    seats.set(key, seat)
  }

  const transaction = writeClient
    .transaction()
    .create({ _id: recordId(session), _type: 'ticketOrder', createdAt: new Date().toISOString() })
  for (const { eventId, path, count, left, name } of seats.values()) {
    transaction.patch(eventId, (patch) => patch.setIfMissing({ [path]: 0 }).inc({ [path]: count }))
    if (count > left) warnings.add(`${name} is now overbooked by ${count - Math.max(0, left)}.`)
  }

  try {
    await transaction.commit()
  } catch (err) {
    // The record already exists: another delivery has just counted these seats.
    if ((err as { statusCode?: number }).statusCode === 409) return []
    throw err
  }
  return [...warnings]
}

async function logToSheet(
  session: Stripe.Checkout.Session,
  lines: TicketLine[],
  name: string,
  email: string
): Promise<string[]> {
  const warnings: string[] = []
  const byTab = new Map<string, BookingRow[]>()
  for (const line of lines) {
    const { tab, missing } = await resolveTab(line.sheetTab)
    if (missing) {
      warnings.push(`There is no sheet tab called "${line.sheetTab}", so the booking is in "${tab}" instead.`)
    }
    const rows = byTab.get(tab) ?? []
    for (const ticket of line.tickets) {
      rows.push([
        sydneyTimestamp(new Date(session.created * 1000)), // Timestamp
        ticket.code,               // Ticket Code
        session.id,                // Order ID
        name,                      // Name
        email,                     // Email
        ticket.eventName,          // Event
        ticket.timeslot ?? '',     // Timeslot
        ticket.choices.join('; '), // Choices
        1,                         // Quantity (one row per seat)
        Number(line.seatPrice),    // Amount
        '',                        // Attended (ticked at the door)
      ])
    }
    byTab.set(tab, rows)
  }
  for (const [tab, rows] of byTab) {
    if (!(await orderAlreadyLogged(session.id, tab))) await appendBookingRows(rows, tab)
  }
  return warnings
}

/**
 * Count the seats, email the tickets and log the booking. The steps don't depend
 * on each other, so one failing never stops the rest, and each is safe to repeat.
 * Returns false if something failed and Stripe should send the order again.
 */
export async function issueTickets(
  session: Stripe.Checkout.Session,
  lines: TicketLine[]
): Promise<boolean> {
  const problems: string[] = []
  let ok = true
  const step = async (label: string, run: () => Promise<string[] | void>) => {
    try {
      problems.push(...((await run()) ?? []))
      return true
    } catch (err) {
      ok = false
      console.error(`Ticket order ${session.id}: ${label} failed:`, err)
      problems.push(`${label} failed. Stripe will try again automatically.`)
      return false
    }
  }
  const markDone = (field: keyof OrderRecord) =>
    writeClient.patch(recordId(session)).set({ [field]: new Date().toISOString() }).commit()

  let record: OrderRecord | null | undefined
  await step('Checking what has already been done', async () => {
    record = await writeClient.fetch<OrderRecord | null>(
      '*[_id == $id][0]{ emailedAt, loggedAt }',
      { id: recordId(session) },
      { cache: 'no-store' }
    )
  })
  if (!record) await step('Counting the booked places', () => countSeats(session, lines))

  const name =
    session.customer_details?.individual_name ?? session.customer_details?.name ?? 'Guest'
  const email = session.customer_details?.email
  const tickets = lines.flatMap((line) => line.tickets)

  if (!record?.emailedAt) {
    if (!email) {
      problems.push('The order has no email address, so no ticket was sent.')
    } else {
      const sent = await step('Emailing the tickets', async () => {
        let pdfBase64: string | null = null
        const warnings: string[] = []
        try {
          pdfBase64 = await buildTicketPdf(name, tickets, new Date(session.created * 1000))
        } catch (err) {
          // The codes in the email are enough to get in with.
          console.error(`Ticket order ${session.id}: PDF failed, sending without it:`, err)
          warnings.push('The ticket PDF could not be made, so the email was sent with the codes only.')
        }
        await sendTicketEmail({ orderId: session.id, to: email, name, tickets, pdfBase64 })
        return warnings
      })
      if (sent) await step('Recording that the email was sent', async () => void (await markDone('emailedAt')))
    }
  }

  if (!record?.loggedAt) {
    const logged = await step('Adding the booking to the sheet', () =>
      logToSheet(session, lines, name, email ?? '')
    )
    if (logged) await step('Recording that the sheet was updated', async () => void (await markDone('loggedAt')))
  }

  if (problems.length > 0) {
    console.error(`Ticket order ${session.id} needs attention:`, problems)
    await sendOwnerAlert(session.id, problems).catch((err) =>
      console.error(`Ticket order ${session.id}: could not alert the owner:`, err)
    )
  }
  return ok
}
