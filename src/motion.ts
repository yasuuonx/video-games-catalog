function escapeCssIdentifier(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value);
  }
  return value.replace(/[^A-Za-z0-9_-]/g, (char) => `\\${char}`);
}

export function formatTransitionName(id: string): string {
  return `item-${escapeCssIdentifier(id)}`;
}

export function prefersReducedMotion(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canUseViewTransitions(): boolean {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !prefersReducedMotion()
  );
}

export async function updateWithTransition(
  update: () => void,
): Promise<void> {
  if (!canUseViewTransitions()) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  try {
    await transition.finished;
  } catch {
    return;
  }
}

export function setTransitionName(image: HTMLImageElement, id: string): void {
  image.style.viewTransitionName = formatTransitionName(id);
}
