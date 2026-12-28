/**
 * Agency details. Empty values are simply not shown on the site,
 * so fill in only what is real.
 */
export const site = {
  email: '',
  phone: '',
  /** Marker on the globe in the contact section (Belgrade). */
  location: { lat: 44.8, lon: 20.46 },
  /**
   * Where finished questionnaires are POSTed as JSON (Formspree, Web3Forms, own API...).
   * Set VITE_BRIEF_ENDPOINT in .env. Without it the client downloads the file instead.
   */
  briefEndpoint: (import.meta.env.VITE_BRIEF_ENDPOINT as string | undefined) ?? '',
}
