import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false, // Pages use ISR (`export const revalidate`), so prefer fresh reads over the CDN's ~60s cache
})
