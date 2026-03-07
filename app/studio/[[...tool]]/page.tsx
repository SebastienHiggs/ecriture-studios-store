import { NextStudio } from 'next-sanity/studio'
import config from '../../../sanity.config'

export const dynamic = 'force-static'

export default function StudioPage() {
  // @ts-expect-error config prop is valid but types might be misaligned between sanity and next-sanity versions
  return <NextStudio config={config} />
}
