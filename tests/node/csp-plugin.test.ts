// @vitest-environment node
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildPolicy, hashInlineScripts } from '../../csp-plugin.js';

describe('csp-plugin', () => {
  it('computes exact sha256 base64 hash for inline scripts and ignores attributed scripts', () => {
    const inlineCode = 'console.log(1);';
    const expectedDigest = createHash('sha256')
      .update(inlineCode)
      .digest('base64');
    const html = `
      <head>
        <script type="application/ld+json">{"@type":"VideoGame"}</script>
        <script>${inlineCode}</script>
        <script type="module" src="/src/main.ts"></script>
      </head>
    `;

    expect(hashInlineScripts(html)).toEqual([`'sha256-${expectedDigest}'`]);
  });

  it('returns empty array when page has no inline executable scripts', () => {
    const html =
      '<head><script type="module" src="/src/main.ts"></script></head>';
    expect(hashInlineScripts(html)).toEqual([]);
  });

  it('builds strict CSP policy with all 9 directives, hashes, apiOrigin, and no unsafe keywords', () => {
    const hash = "'sha256-abc123='";
    const policy = buildPolicy([hash], 'http://localhost:3000');

    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain(`script-src 'self' ${hash}`);
    expect(policy).toContain("style-src 'self'");
    expect(policy).toContain("img-src 'self' data:");
    expect(policy).toContain("font-src 'self'");
    expect(policy).toContain("connect-src 'self' http://localhost:3000");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).not.toContain('unsafe-inline');
    expect(policy).not.toContain('unsafe-eval');
  });
});
