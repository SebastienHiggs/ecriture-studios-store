import { defineField, defineType } from 'sanity'

export const productType = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first. Leave blank to sort by date created.',
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [{ type: 'block' }],
      description: 'A short description of the product',
    }),
    defineField({
      name: 'price',
      title: 'Price (in cents)',
      type: 'number',
      description: 'In cents (e.g., 2000 = $20.00). This is passed to Stripe at checkout.',
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: 'fulfilment',
      title: 'Fulfilment',
      type: 'string',
      description:
        'Shipped products add flat-rate shipping to the order. Pick-up only products ask the customer to choose a pick-up location at checkout.',
      options: {
        list: [
          { title: 'Shipped', value: 'shipping' },
          { title: 'Pick-up only', value: 'pickup' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'primaryImage',
      title: 'Preview Image — Primary',
      type: 'image',
      options: { hotspot: true },
      description: 'Main image shown in the product listing grid',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'secondaryImage',
      title: 'Preview Image — Secondary (hover)',
      type: 'image',
      options: { hotspot: true },
      description: 'Swaps in on hover in the product listing grid',
    }),
    defineField({
      name: 'gallery',
      title: 'Product Gallery',
      type: 'array',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            {
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              description: 'Describe the image for screen readers and search engines',
            },
          ],
        },
      ],
      description: 'Additional images shown inside the individual product page',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'category' }],
    }),
    defineField({
      name: 'shippingReturns',
      title: 'Shipping & Returns',
      type: 'text',
      description: 'Returns and any extra details, shown after the shipping or pick-up line (which is added automatically). Leave empty to use defaults.',
    }),
    defineField({
      name: 'careInstructions',
      title: 'Care Instructions',
      type: 'text',
      description: 'Instructions on how to care for the product. Leave empty to use defaults.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      price: 'price',
      media: 'primaryImage',
      category: 'category.title',
    },
    prepare({ title, price, media, category }) {
      const formattedPrice =
        typeof price === 'number' ? `$${(price / 100).toFixed(2)}` : 'No price'
      return {
        title: title || 'Untitled product',
        subtitle: category ? `${category} · ${formattedPrice}` : formattedPrice,
        media,
      }
    },
  },
})
