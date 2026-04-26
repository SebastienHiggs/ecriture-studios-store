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
      title: 'Fallback Price (in cents)',
      type: 'number',
      description:
        'Only used when Stripe Price ID below is empty. When a Stripe Price ID is set, the live Stripe price is used everywhere — both for display and for charging — and this value is ignored. In cents (e.g., 2000 = $20.00).',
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
      description: 'Details about shipping and returns. Leaves empty to use defaults.',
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
