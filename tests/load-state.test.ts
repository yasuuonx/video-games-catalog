import { describe, expect, it } from 'vitest';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
} from '../src/errors.js';
import { describeError, toListState } from '../src/load-state.js';

interface ErrorCase {
  error: unknown;
  canRetry: boolean;
}

const ERROR_CASES: readonly ErrorCase[] = [
  { error: new NotFoundError('x'), canRetry: false },
  { error: new NetworkError(), canRetry: true },
  { error: new DOMException('timeout', 'TimeoutError'), canRetry: true },
  { error: new HttpError(503, '/games'), canRetry: true },
  { error: new HttpError(429, '/games'), canRetry: true },
  { error: new ParseError(), canRetry: false },
  { error: new Error('other'), canRetry: true },
];

describe('load-state', () => {
  it.each(ERROR_CASES)(
    'describes error retryability ($canRetry)',
    ({ error, canRetry }) => {
      const info = describeError(error);
      expect(info.canRetry).toBe(canRetry);
      expect(info.message.length).toBeGreaterThan(0);
    },
  );

  it('converts lists to empty or success LoadState', () => {
    expect(toListState([])).toEqual({ status: 'empty' });
    expect(toListState([1, 2])).toEqual({ status: 'success', data: [1, 2] });
  });
});
