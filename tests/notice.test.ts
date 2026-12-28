import { describe, expect, it } from 'vitest';
import { isNotice, NOTICES, readNotice } from '../src/notice.js';

describe('notice', () => {
  it('recognizes valid notice keys and rejects arbitrary text', () => {
    expect(isNotice('created')).toBe(true);
    expect(isNotice('updated')).toBe(true);
    expect(isNotice('deleted')).toBe(true);
    expect(isNotice('<script>alert(1)</script>')).toBe(false);
  });

  it('reads allowed notice text from URLSearchParams', () => {
    expect(readNotice(new URLSearchParams('notice=created'))).toBe(
      NOTICES.created,
    );
    expect(readNotice(new URLSearchParams('notice=deleted'))).toBe(
      NOTICES.deleted,
    );
    expect(readNotice(new URLSearchParams('notice=unknown'))).toBeNull();
    expect(readNotice(new URLSearchParams())).toBeNull();
  });
});
