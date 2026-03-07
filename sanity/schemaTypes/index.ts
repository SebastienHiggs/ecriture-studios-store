import { type SchemaTypeDefinition } from 'sanity'
import { productType } from './product'
import { categoryType } from './category'
import { ticketType } from './ticket'

export const schemaTypes: SchemaTypeDefinition[] = [
  productType,
  categoryType,
  ticketType,
]
