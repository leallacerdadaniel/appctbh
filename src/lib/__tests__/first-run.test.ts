import { nextFirstRunScreen, type FirstRunNeeds } from '@/lib/first-run';

/**
 * The first launch as recorded on a simulator (2026-12-29): the three answers arrive one by one (the phone first, then
 * the server for the rules), and each screen closes itself only after it has said it is done. `play` keeps the stack of
 * screens over the tabs, the way the tabs layout and the screens do.
 */
type Step = Partial<FirstRunNeeds> | 'close';

function play(steps: Step[]) {
  const needs: FirstRunNeeds = { language: null, rules: null, permissions: null };
  const stack: string[] = [];
  const opened: string[] = [];
  for (const step of steps) {
    if (step === 'close') stack.pop();
    else Object.assign(needs, step);
    const next = nextFirstRunScreen(needs, { focused: stack.length === 0, last: opened.at(-1) ?? null });
    if (next) {
      stack.push(next);
      opened.push(next);
    }
  }
  return { opened, stack };
}

describe('nextFirstRunScreen', () => {
  it('asks the language once when the answer about the rules arrives after it opened', () => {
    const { opened, stack } = play([
      { language: true, permissions: true },
      { rules: false },
      { language: false },
      'close',
      { permissions: false },
      'close',
    ]);
    expect(opened).toEqual(['/language-intro', '/permissions-intro']);
    expect(stack).toEqual([]);
  });

  it('keeps the "signed" page of the rules in front until the student leaves it', () => {
    const start: Step[] = [{ language: true, permissions: true }, { rules: true }, { language: false }, 'close', { rules: false }];
    expect(play(start).stack).toEqual(['/rules-intro']);
    const { opened, stack } = play([...start, 'close', { permissions: false }, 'close']);
    expect(opened).toEqual(['/language-intro', '/rules-intro', '/permissions-intro']);
    expect(stack).toEqual([]);
  });

  it('waits for the rules before the permissions', () => {
    expect(play([{ language: false, permissions: true }]).opened).toEqual([]);
    expect(play([{ language: false, permissions: true }, { rules: false }]).opened).toEqual(['/permissions-intro']);
  });

  it('opens nothing for a student who has been through it all', () => {
    expect(play([{ language: false }, { permissions: false }, { rules: false }]).opened).toEqual([]);
  });

  it('does not reopen a screen left without an answer (Android back button) until the next launch', () => {
    const { opened, stack } = play([{ language: true, rules: false, permissions: true }, 'close', { permissions: true }]);
    expect(opened).toEqual(['/language-intro']);
    expect(stack).toEqual([]);
  });
});
