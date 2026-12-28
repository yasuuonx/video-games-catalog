function toAbortReason(signal?: AbortSignal): Error {
  if (signal?.reason instanceof Error) {
    return signal.reason;
  }
  return new DOMException('Операцію скасовано', 'AbortError');
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(toAbortReason(signal));
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);

    function handleAbort(): void {
      clearTimeout(timerId);
      reject(toAbortReason(signal));
    }

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
