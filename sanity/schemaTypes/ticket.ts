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
        'Optional. When set, the event displays as a time range (e.g. "7:00 PM – 10:00 PM"). For all-day events only the day is used, so set it if the event runs over several days.',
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
      name: 'venue',
      title: 'Venue',
      type: 'text',
      rows: 2,
      description:
        'The venue name, the full address, or both. Shown publicly on the event, and on the guest’s ticket and email.',
      validation: (Rule) => Rule.required().max(400),
    }),
    defineField({
      name: 'hidden',
      title: 'Hide from store',
      type: 'boolean',
      description:
        'When checked, this event is hidden from the public store (nav link and section) even if it is upcoming. Past events are always hidden automatically.',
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
      name: 'sheetTab',
      title: 'Bookings Sheet Tab',
      type: 'string',
      description:
        'Which tab in the Google Sheet this event’s bookings are logged to. Must match the tab name EXACTLY (e.g. "Sheet1", "Sheet2"). Leave blank to use the default tab.',
    }),
    defineField({
      name: 'price',
      title: 'Price (in cents)',
      type: 'number',
      description: 'In cents (e.g., 5000 = $50.00). This is passed to Stripe at checkout.',
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: 'timeslots',
      title: 'Timeslots',
      type: 'array',
      description: 'Add available timeslots for this event. Booked count is updated automatically when a ticket is purchased.',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'e.g. 11am – 1pm',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'capacity',
              title: 'Capacity',
              type: 'number',
              initialValue: 20,
            },
            {
              name: 'booked',
              title: 'Booked',
              type: 'number',
              initialValue: 0,
              description: 'Updated automatically — do not edit manually.',
            },
          ],
          preview: {
            select: { label: 'label', capacity: 'capacity', booked: 'booked' },
            prepare({ label, capacity, booked }) {
              return {
                title: label,
                subtitle: `${booked ?? 0} / ${capacity ?? 20} booked`,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'optionGroups',
      title: 'Food & Drink Options',
      type: 'array',
      description:
        'Add option categories customers choose from at checkout (e.g. Hot Drinks, Sweet Snacks). Add as many categories as you like — each becomes its own dropdown on the event.',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'title',
              title: 'Category Name',
              type: 'string',
              description: 'e.g. Hot Drinks, Cold Drinks, Sweet Snacks',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'required',
              title: 'Required?',
              type: 'boolean',
              description:
                'When on, the customer must choose one option from this category before they can purchase.',
              initialValue: true,
            },
            {
              name: 'options',
              title: 'Options',
              type: 'array',
              of: [{ type: 'string' }],
              description: 'e.g. Earl Grey, Chai, Espresso',
            },
          ],
          preview: {
            select: { title: 'title', options: 'options', required: 'required' },
            prepare({ title, options, required }) {
              const count = options?.length ?? 0
              return {
                title: title || 'Untitled category',
                subtitle: `${count} option${count === 1 ? '' : 's'} · ${required ? 'required' : 'optional'}`,
              }
            },
          },
        },
      ],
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
      hidden: 'hidden',
    },
    prepare({ title, date, price, media, hidden }) {
      const formattedPrice =
        typeof price === 'number' ? `$${(price / 100).toFixed(2)}` : 'No price'
      const formattedDate = date
        ? new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'Australia/Sydney',
          })
        : 'No date'
      return {
        title: `${hidden ? '🚫 ' : ''}${title || 'Untitled event'}`,
        subtitle: `${formattedDate} · ${formattedPrice}${hidden ? ' · Hidden' : ''}`,
        media,
      }
    },
  },
})
