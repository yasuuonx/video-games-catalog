import { API_BASE_URL } from './config.js';
import { GAMES } from './data.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS } from './reviews-data.js';
export function createService(source, search = '') {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(GAMES, REVIEWS, readMockOptions(search));
        default: {
            const unreachable = source;
            throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=create-service.js.map