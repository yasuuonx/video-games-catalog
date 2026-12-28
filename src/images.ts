export const IMAGE_WIDTHS = [320, 480, 640, 960] as const;
export const WIDE_IMAGE_WIDTHS = [960, 1440] as const;
export const SQUARE_IMAGE_WIDTHS = [480, 720] as const;

export const CARD_SIZES =
  '(width >= 64rem) 20rem, (width >= 40rem) 50vw, 100vw';

export const DETAILS_WIDE_SIZES = '(width >= 64rem) 50vw, 100vw';
export const DETAILS_SQUARE_SIZES = '100vw';

export type ImageVariant = 'wide' | 'square';

export function buildImagePath(id: string, width: number): string {
  return `images/${encodeURIComponent(id)}-${String(width)}.webp`;
}

export function buildSrcset(id: string, widths: readonly number[]): string {
  return widths
    .map((width) => `${buildImagePath(id, width)} ${String(width)}w`)
    .join(', ');
}

export function buildVariantImagePath(
  id: string,
  variant: ImageVariant,
  width: number,
): string {
  return `images/${encodeURIComponent(id)}-${variant}-${String(width)}.webp`;
}

export function buildVariantSrcset(
  id: string,
  variant: ImageVariant,
  widths: readonly number[],
): string {
  return widths
    .map(
      (width) =>
        `${buildVariantImagePath(id, variant, width)} ${String(width)}w`,
    )
    .join(', ');
}
