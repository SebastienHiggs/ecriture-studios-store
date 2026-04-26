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
      title: 'Event Date & Time',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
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
      title: 'Price (in cents)',
      type: 'number',
      description: 'The price in cents (e.g., 5000 = $50.00)',
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: 'stripePriceId',
      title: 'Stripe Price ID',
      type: 'string',
      description:
        'Optional. Paste the Stripe Price ID (starts with "price_") to charge via the Stripe catalog. If empty, Stripe receives the price above inline.',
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
