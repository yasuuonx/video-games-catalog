export const API_BASE_URL = 'http://localhost:3000/';
export const REQUEST_TIMEOUT_MS = 5000;

export type DataSource = 'api' | 'mock';

const LOCAL_HOSTS = ['localhost', '127.0.0.1'] as const;

export function readDataSource(url: URL): DataSource {
  const requested = url.searchParams.get('source');
  if (requested === 'api' || requested === 'mock') {
    return requested;
  }
  return LOCAL_HOSTS.some((host) => host === url.hostname) ? 'api' : 'mock';
}
