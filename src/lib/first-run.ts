import { router, useIsFocused, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';

/** What the first launch still has to show; `null` while the phone or the server hasn't answered. */
export type FirstRunNeeds = { language: boolean | null; rules: boolean | null; permissions: boolean | null };
export type FirstRunScreen = '/language-intro' | '/rules-intro' | '/permissions-intro';

/**
 * The first-run screen to open now, or `null`. One at a time, in order: the language, the house rules, the permissions.
 * Only while the tabs are in front (`focused`), so a screen never opens over the previous one, and never the same one
 * twice in a row (`last`): the answers arrive one by one, and each of them used to open the language sheet again, one
 * over the other (2026-12-29).
 */
export function nextFirstRunScreen(
  { language, rules, permissions }: FirstRunNeeds,
  { focused, last }: { focused: boolean; last: string | null },
): FirstRunScreen | null {
  let screen: FirstRunScreen | null = null;
  if (language) screen = '/language-intro';
  else if (language === false && rules) screen = '/rules-intro';
  else if (language === false && rules === false && permissions) screen = '/permissions-intro';
  return focused && screen !== last ? screen : null;
}

/** For the tabs layout: opens each first-run screen once the one before it has closed. */
export function useFirstRunScreens({ language, rules, permissions }: FirstRunNeeds) {
  const focused = useIsFocused();
  const last = useRef<FirstRunScreen | null>(null);
  useEffect(() => {
    const next = nextFirstRunScreen({ language, rules, permissions }, { focused, last: last.current });
    if (!next) return;
    last.current = next;
    router.push(next as Href);
  }, [focused, language, rules, permissions]);
}
