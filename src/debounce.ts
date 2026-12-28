export type DebouncedFunction<Args extends unknown[]> = ((
  ...args: Args
) => void) & {
  cancel: () => void;
};

export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs = 250,
): DebouncedFunction<Args> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  function debounced(...args: Args): void {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = undefined;
      callback(...args);
    }, delayMs);
  }

  debounced.cancel = (): void => {
    clearTimeout(timerId);
    timerId = undefined;
  };

  return debounced;
}
