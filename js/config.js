export const API_BASE_URL = 'http://localhost:3000/';
export const REQUEST_TIMEOUT_MS = 5000;
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];
export function readDataSource(url) {
    const requested = url.searchParams.get('source');
    if (requested === 'api' || requested === 'mock') {
        return requested;
    }
    return LOCAL_HOSTS.some((host) => host === url.hostname) ? 'api' : 'mock';
}
//# sourceMappingURL=config.js.map