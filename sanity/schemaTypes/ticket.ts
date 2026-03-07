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
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'eventName',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'date',
      title: 'Event Date & Time',
      type: 'datetime',
    }),
    defineField({
      name: 'price',
      title: 'Price (in cents)',
      type: 'number',
      description: 'The price in cents (e.g., 5000 = $50.00)',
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
})
