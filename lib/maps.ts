/**
 * Google Maps URLs, built in one place so every link and embed encodes its
 * search text the same way. No API key is needed for either form.
 */

/** Link that opens a Google Maps search, in the app on a phone. */
export function mapsSearchUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Iframe URL for a map of `query`. Pass `near` ("lat,lng") when the name is a
 * common one, so the search stays on the right place.
 */
export function mapsEmbedUrl(query: string, near?: string) {
  const center = near ? `&ll=${near}` : '';
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}${center}&z=17&output=embed`;
}
