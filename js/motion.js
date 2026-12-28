function escapeCssIdentifier(value) {
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
        return CSS.escape(value);
    }
    return value.replace(/[^A-Za-z0-9_-]/g, (char) => `\\${char}`);
}
export function formatTransitionName(id) {
    return `item-${escapeCssIdentifier(id)}`;
}
export function prefersReducedMotion() {
    if (typeof window === 'undefined' ||
        typeof window.matchMedia !== 'function') {
        return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function canUseViewTransitions() {
    return (typeof document !== 'undefined' &&
        typeof document.startViewTransition === 'function' &&
        !prefersReducedMotion());
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(update);
    try {
        await transition.finished;
    }
    catch {
        return;
    }
}
export function setTransitionName(image, id) {
    image.style.viewTransitionName = formatTransitionName(id);
}
//# sourceMappingURL=motion.js.map