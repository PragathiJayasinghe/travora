export interface VisitingPlace {
  /** Stable identifier (curated slug or `wiki-<pageid>`). */
  id: string;
  /** ISO 3166-1 alpha-3 country code (e.g. "JPN", "LKA"). */
  countryCode: string;
  /** Display name of the parent country. */
  countryName: string;
  /** Place or landmark name. */
  name: string;
  /** Concise 1–2 sentence travel description. */
  description: string;
  /** Remote thumbnail URL (e.g. from Wikipedia / Wikimedia Commons). */
  imageUrl?: string;
  /** Optional key into local curated destination imagery as a guaranteed fallback. */
  fallbackCountryImageCode?: string;
  /** ISO timestamp recorded when saved to the wishlist. */
  savedAt?: string;
}

export interface PlacesQueryParams {
  cca3: string;
  countryName: string;
  capital?: string;
}
