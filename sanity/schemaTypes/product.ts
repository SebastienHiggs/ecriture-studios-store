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
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'A short description of the product',
    }),
    defineField({
      name: 'price',
      title: 'Price (in cents)',
      type: 'number',
      description: 'The price in cents (e.g., 2000 = $20.00)',
    }),
    defineField({
      name: 'primaryImage',
      title: 'Preview Image — Primary',
      type: 'image',
      options: { hotspot: true },
      description: 'Main image shown in the product listing grid',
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
      of: [{ type: 'image', options: { hotspot: true } }],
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
})
