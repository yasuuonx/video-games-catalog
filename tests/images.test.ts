import { describe, expect, it } from 'vitest';
import {
  buildImagePath,
  buildSrcset,
  buildVariantImagePath,
  buildVariantSrcset,
  IMAGE_WIDTHS,
  WIDE_IMAGE_WIDTHS,
} from '../src/images.js';

describe('images', () => {
  it('builds WebP image paths and srcset descriptors', () => {
    expect(buildImagePath('game-poe2', 640)).toBe('images/game-poe2-640.webp');
    expect(buildSrcset('game-poe2', IMAGE_WIDTHS)).toBe(
      'images/game-poe2-320.webp 320w, images/game-poe2-480.webp 480w, images/game-poe2-640.webp 640w, images/game-poe2-960.webp 960w',
    );
  });

  it('builds art-directed variant paths and srcset', () => {
    expect(buildVariantImagePath('game-skyrim', 'square', 480)).toBe(
      'images/game-skyrim-square-480.webp',
    );
    expect(buildVariantSrcset('game-skyrim', 'wide', WIDE_IMAGE_WIDTHS)).toBe(
      'images/game-skyrim-wide-960.webp 960w, images/game-skyrim-wide-1440.webp 1440w',
    );
  });
});
