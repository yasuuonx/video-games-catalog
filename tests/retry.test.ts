import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
} from '../src/errors.js';
import { backoffDelay, isRetryable, retry } from '../src/retry.js';

describe('retry', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('classifies retryable and non-retryable errors', () => {
    expect(isRetryable(new NetworkError())).toBe(true);
    expect(isRetryable(new HttpError(503, '/games'))).toBe(true);
    expect(isRetryable(new HttpError(429, '/games'))).toBe(true);
    expect(isRetryable(new DOMException('timeout', 'TimeoutError'))).toBe(true);

    expect(isRetryable(new HttpError(404, '/games/x'))).toBe(false);
    expect(isRetryable(new NotFoundError('x'))).toBe(false);
    expect(isRetryable(new ParseError())).toBe(false);

    const aborted = AbortSignal.abort();
    expect(isRetryable(new NetworkError(), aborted)).toBe(false);
  });

  it('computes exponential backoff with jitter', () => {
    expect(backoffDelay(1, 500, () => 0)).toBe(250);
    expect(backoffDelay(1, 500, () => 1)).toBe(500);
    expect(backoffDelay(2, 500, () => 1)).toBe(1000);
  });

  it('retries 503 error and succeeds on second attempt using fake timers', async () => {
    vi.useFakeTimers();
    let calls = 0;

    const promise = retry(
      () => {
        calls += 1;
        if (calls === 1) {
          return Promise.reject(new HttpError(503, '/games'));
        }
        return Promise.resolve('ok');
      },
      { attempts: 3, baseDelayMs: 500, random: () => 0 },
    );

    await vi.advanceTimersByTimeAsync(250);
    await expect(promise).resolves.toBe('ok');
    expect(calls).toBe(2);
  });

  it('does not retry 404 NotFoundError', async () => {
    let calls = 0;
    await expect(
      retry(
        () => {
          calls += 1;
          return Promise.reject(new NotFoundError('missing'));
        },
        { attempts: 3, baseDelayMs: 100 },
      ),
    ).rejects.toThrow(NotFoundError);
    expect(calls).toBe(1);
  });
});
