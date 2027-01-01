// Ask Sanity's image CDN for a copy no wider than needed, in a modern format.
// The originals are full-size camera files of several megabytes each.
export const sizedImage = (url: string, width: number) =>
  `${url}?w=${width}&fit=max&auto=format&q=75`

export const imageSrcSet = (url: string, widths: number[]) =>
  widths.map((width) => `${sizedImage(url, width)} ${width}w`).join(', ')
