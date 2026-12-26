"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

// Runs `callback` when the page is left. Next.js keeps visited pages mounted but
// hidden (React <Activity>), so state like a "Saved" notice would otherwise still
// be there on the next visit. Layout effect cleanups run when the page is hidden.
export function useOnHide(callback: () => void) {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });
  useLayoutEffect(() => () => callbackRef.current(), []);
}
