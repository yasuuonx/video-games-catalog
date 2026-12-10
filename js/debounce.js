export function debounce(callback, delayMs = 250) {
    let timerId = null;
    function debounced(...args) {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            timerId = null;
            callback(...args);
        }, delayMs);
    }
    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = null;
    };
    return debounced;
}
//# sourceMappingURL=debounce.js.map