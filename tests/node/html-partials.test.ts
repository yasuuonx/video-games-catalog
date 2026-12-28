// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage } from '../../html-partials.js';

describe('html-partials', () => {
  const partials = new Map<string, string>([
    [
      'site-header.html',
      '<header><nav><a class="site-nav__link" href="index.html">Каталог</a><a class="site-nav__link" href="about.html">Про проєкт</a></nav></header>',
    ],
    ['site-footer.html', '<footer>Підвал</footer>'],
  ]);

  const load = (name: string): string => {
    const content = partials.get(name);
    if (content === undefined) {
      throw new Error(`Partial not found: ${name}`);
    }
    return content;
  };

  it('includes partials and sets aria-current="page" only on the current link', () => {
    const template =
      '<!-- include: site-header.html --><main>Контент</main><!-- include: site-footer.html -->';
    const result = includePartials(template, 'about.html', load);

    expect(result).toContain('<footer>Підвал</footer>');
    expect(result).toContain(
      '<a class="site-nav__link" href="about.html" aria-current="page">',
    );
    expect(result).toContain(
      '<a class="site-nav__link" href="index.html">Каталог</a>',
    );
    expect(result).not.toContain('<!-- include:');
  });

  it('throws when a referenced partial does not exist', () => {
    expect(() =>
      includePartials('<!-- include: missing.html -->', 'index.html', load),
    ).toThrow('Partial not found: missing.html');
  });

  it('leaves pages without include directives intact', () => {
    const html = '<main><p>Без директив</p></main>';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });

  it('ignores directives with path traversal segments like ../', () => {
    const html = '<!-- include: ../secret.html -->';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });

  it('does not duplicate aria-current when already present', () => {
    const html =
      '<a class="site-nav__link" href="index.html" aria-current="page">Каталог</a>';
    expect(markCurrentPage(html, 'index.html')).toBe(html);
  });
});
