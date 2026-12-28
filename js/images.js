export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const WIDE_IMAGE_WIDTHS = [960, 1440];
export const SQUARE_IMAGE_WIDTHS = [480, 720];
export const CARD_SIZES = '(width >= 64rem) 20rem, (width >= 40rem) 50vw, 100vw';
export const DETAILS_WIDE_SIZES = '(width >= 64rem) 50vw, 100vw';
export const DETAILS_SQUARE_SIZES = '100vw';
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths) {
    return widths
        .map((width) => `${buildImagePath(id, width)} ${width}w`)
        .join(', ');
}
export function buildVariantImagePath(id, variant, width) {
    return `images/${encodeURIComponent(id)}-${variant}-${width}.webp`;
}
export function buildVariantSrcset(id, variant, widths) {
    return widths
        .map((width) => `${buildVariantImagePath(id, variant, width)} ${width}w`)
        .join(', ');
}
//# sourceMappingURL=images.js.map