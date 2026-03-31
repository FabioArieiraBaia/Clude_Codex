/**
 * Stub for react/compiler-runtime - allows React 19 compiled code to run on React 18.
 */

import React from 'react';

const sentinel = Symbol.for("react.memo_cache_sentinel");

export function c(size: number) {
  const [cache] = React.useState(() => new Array(size).fill(sentinel));
  return cache;
}
