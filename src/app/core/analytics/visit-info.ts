/**
 * What a visit tells us, and nothing more: the name of the site that sent the visitor (never the address, which can
 * hold a search or a private page name), a device class from the screen width, and the chosen language.
 */

const SITE_NAME = /^[a-z0-9.-]{1,100}$/;

/** "linkedin.com" for a visitor who clicked a link there. Nothing for a visitor from this site or one who typed the address. */
export function referrerSite(referrer: string, ownHost: string): string | undefined {
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '');
    return host !== ownHost.toLowerCase().replace(/^www\./, '') && SITE_NAME.test(host) ? host : undefined;
  } catch {
    return undefined;
  }
}

/** A link we post ourselves can say where it was posted: `?utm_source=linkedin` or `?ref=linkedin`. It wins over the referrer, which apps often hide. */
export function campaignSource(search: string): string | undefined {
  const params = new URLSearchParams(search);
  const raw = (params.get('utm_source') ?? params.get('ref') ?? '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 50);
  return raw || undefined;
}

export type DeviceClass = 'mobile' | 'tablet' | 'desktop';

export function deviceClass(width: number): DeviceClass {
  return width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';
}
