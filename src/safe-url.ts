export const ALLOWED_PROTOCOLS = ['https:', 'http:'] as const;

export const ALLOWED_STORE_HOSTS = [
  'store.steampowered.com',
  'www.gog.com',
  'gog.com',
  'store.epicgames.com',
  'store.playstation.com',
  'www.xbox.com',
  'www.nintendo.com',
  'www.pathofexile.com',
  'pathofexile2.com',
] as const;

export function toSafeUrl(value: string, base: string): string | null {
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return null;
  }
  return ALLOWED_PROTOCOLS.some((protocol) => protocol === url.protocol)
    ? url.href
    : null;
}

export function toSafeStoreUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') {
    return null;
  }
  const host = url.hostname.toLowerCase();
  return ALLOWED_STORE_HOSTS.some((allowed) => allowed === host)
    ? url.href
    : null;
}
