/**
 * Stub for React - polyfills experimental features while running on stable React 18
 */

import * as React from '../node_modules/react/index.js';

export * from '../node_modules/react/index.js';

// Polyfill for the experimental useEffectEvent hook
export function useEffectEvent(fn: any) {
  return function(...args: any[]) {
    return fn(...args);
  };
}

// Polyfill for the React 19 'use' hook
export function use(usable: any) {
  if (usable !== null && typeof usable === 'object') {
    if (typeof usable.then === 'function') {
      if (usable.status === 'fulfilled') return usable.value;
      if (usable.status === 'rejected') throw usable.reason;
      usable.status = 'pending';
      const p = usable.then(
        (v: any) => { usable.status = 'fulfilled'; usable.value = v; },
        (e: any) => { usable.status = 'rejected'; usable.reason = e; }
      );
      throw usable; // Suspense
    } else if (usable._currentValue !== undefined || usable.$$typeof === Symbol.for('react.context')) {
      return React.useContext(usable);
    }
  }
  return usable;
}

export const experimental_useEffectEvent = useEffectEvent;

export default React;
