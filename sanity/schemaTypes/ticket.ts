import { defineField, defineType } from 'sanity'

export const ticketType = defineType({
  name: 'ticket',
  title: 'Ticket',
  type: 'document',
  fields: [
    defineField({
      name: 'eventName',
      title: 'Event Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'eventName',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Event Date & Start Time',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'endDate',
      title: 'End Time',
      type: 'datetime',
      description:
        'Optional. When set, the event displays as a time range (e.g. "7:00 PM – 10:00 PM"). Ignored if "All day" is checked.',
      validation: (Rule) =>
        Rule.min(Rule.valueOfField('date')).warning('End time should be after the start time.'),
    }),
    defineField({
      name: 'allDay',
      title: 'All-day event',
      type: 'boolean',
      description: 'When checked, the time is hidden and the event displays as "All day".',
      initialValue: false,
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first. Leave blank to sort by event date.',
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: 'price',
      title: 'Fallback Price (in cents)',
      type: 'number',
      description:
        'Only used when Stripe Price ID below is empty. When a Stripe Price ID is set, the live Stripe price is used everywhere — both for display and for charging — and this value is ignored. In cents (e.g., 5000 = $50.00).',
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: 'stripePriceId',
      title: 'Stripe Price ID',
      type: 'string',
      description:
        'Recommended. Paste the Stripe Price ID (starts with "price_") from your Stripe dashboard. When set, this overrides the fallback price above for both display and checkout.',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'image',
      title: 'Event Image',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: {
      title: 'eventName',
      date: 'date',
      price: 'price',
      media: 'image',
    },
    prepare({ title, date, price, media }) {
      const formattedPrice =
        typeof price === 'number' ? `$${(price / 100).toFixed(2)}` : 'No price'
      const formattedDate = date
        ? new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : 'No date'
      return {
        title: title || 'Untitled event',
        subtitle: `${formattedDate} · ${formattedPrice}`,
        media,
      }
    },
  },
})
