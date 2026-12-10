export function debounce(callback, delayMs = 250) {
    let timerId;
    function debounced(...args) {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            timerId = undefined;
            callback(...args);
        }, delayMs);
    }
    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = undefined;
    };
    return debounced;
}
//# sourceMappingURL=debounce.js.map