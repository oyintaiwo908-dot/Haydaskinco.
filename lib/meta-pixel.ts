/**
 * Meta Pixel ID for HAYDA SKINCo. (dataset "HAYDA SKINCo. Website Pixel"). A pixel ID is public:
 * it is visible in every page's source. NEXT_PUBLIC_META_PIXEL_ID overrides it; set that to an
 * empty string to switch the pixel off.
 */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "2360657348118061"

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
  }
}

/** Sends a standard Meta Pixel event. Safe to call anywhere: a no-op when the pixel is not loaded. */
export function trackMetaEvent(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return
  try {
    window.fbq?.("track", event, params)
  } catch {
    // Tracking must never break the shop.
  }
}
