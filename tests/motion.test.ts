import { describe, expect, it } from 'vitest';
import {
  canUseViewTransitions,
  formatTransitionName,
  updateWithTransition,
} from '../src/motion.js';

describe('motion', () => {
  it('formats transition names safely', () => {
    expect(formatTransitionName('c1')).toBe('item-c1');
    expect(formatTransitionName('game-poe2')).toBe('item-game-poe2');
    expect(formatTransitionName('game 1')).toBe('item-game\\ 1');
  });

  it('runs update callback immediately when View Transitions API is unavailable', async () => {
    expect(canUseViewTransitions()).toBe(false);
    let called = false;
    await updateWithTransition(() => {
      called = true;
    });
    expect(called).toBe(true);
  });
});
