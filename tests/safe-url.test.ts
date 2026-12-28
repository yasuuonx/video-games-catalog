import { describe, expect, it } from 'vitest';
import { toSafeStoreUrl, toSafeUrl } from '../src/safe-url.js';

describe('safe-url', () => {
  const base = 'https://yasuuonx.github.io/video-games-catalog/';

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    '  javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'http://[invalid-host',
  ])('rejects unsafe or malformed URL "%s"', (input) => {
    expect(toSafeUrl(input, base)).toBeNull();
  });

  it.each([
    {
      input: 'https://store.steampowered.com/app/2694490/',
      expected: 'https://store.steampowered.com/app/2694490/',
    },
    {
      input: 'http://localhost:3000/games',
      expected: 'http://localhost:3000/games',
    },
    {
      input: './details.html?id=game-poe2',
      expected:
        'https://yasuuonx.github.io/video-games-catalog/details.html?id=game-poe2',
    },
  ])('accepts safe URL "$input"', ({ input, expected }) => {
    expect(toSafeUrl(input, base)).toBe(expected);
  });

  it.each([
    {
      input: 'https://store.steampowered.com/app/2694490/Path_of_Exile_2/',
      expected: 'https://store.steampowered.com/app/2694490/Path_of_Exile_2/',
    },
    {
      input: 'https://www.gog.com/en/game/the_witcher_3_wild_hunt',
      expected: 'https://www.gog.com/en/game/the_witcher_3_wild_hunt',
    },
    {
      input: 'http://store.steampowered.com/app/2694490/',
      expected: null,
    },
    {
      input: 'https://evil.example.com/phishing',
      expected: null,
    },
    {
      input: 'javascript:alert(1)',
      expected: null,
    },
  ])('validates store URL "$input"', ({ input, expected }) => {
    expect(toSafeStoreUrl(input)).toBe(expected);
  });
});
