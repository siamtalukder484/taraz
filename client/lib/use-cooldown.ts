"use client";

import { useEffect, useState } from "react";

// Counts down from `seconds` after start(); the server lets a code be resent once a minute.
export function useCooldown(seconds: number, startRunning = false) {
  const [left, setLeft] = useState(startRunning ? seconds : 0);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return { left, start: () => setLeft(seconds) };
}
