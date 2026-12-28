import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Plugin } from 'vite';

const INCLUDE_PATTERN = /<!--\s*include:\s*([\w-]+\.html)\s*-->/g;

export function readPartial(directory: string, name: string): string {
  return readFileSync(join(directory, name), 'utf8');
}

export function markCurrentPage(html: string, page: string): string {
  const escaped = page.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const navLinkPattern = new RegExp(
    `(<a\\b[^>]*class="site-nav__link"[^>]*\\bhref="(?:[^"]*/)?${escaped}")(?![^>]*\\baria-current=)`,
  );
  return html.replace(navLinkPattern, '$1 aria-current="page"');
}

export function includePartials(
  html: string,
  page: string,
  load: (name: string) => string,
): string {
  const replaced = html.replace(
    INCLUDE_PATTERN,
    (_match: string, name: string) => load(name),
  );
  return markCurrentPage(replaced, page);
}

export function htmlPartials(directory: string): Plugin {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const page = basename(context.filename);
        return includePartials(html, page, (name) =>
          readPartial(directory, name),
        );
      },
    },
    configureServer(server) {
      server.watcher.add(directory);
      const reloadOnPartialChange = (changedPath: string): void => {
        if (changedPath.startsWith(directory)) {
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('change', reloadOnPartialChange);
      server.watcher.on('add', reloadOnPartialChange);
      server.watcher.on('unlink', reloadOnPartialChange);
    },
  };
}
