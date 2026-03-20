"use client";

import { useEffect, useMemo, useState } from "react";

import { formatDuration } from "@/lib/utils";

export function useWorkTimer(startTime: string | null) {
  const [elapsedSeconds, setElapsedSeconds] = useState(() => {
    if (!startTime) {
      return 0;
    }

    return Math.max(0, Math.floor((Date.now() - new Date(startTime).getTime()) / 1000));
  });

  useEffect(() => {
    if (!startTime) {
      setElapsedSeconds(0);
      return;
    }

    const tick = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)));
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [startTime]);

  const formatted = useMemo(() => formatDuration(elapsedSeconds), [elapsedSeconds]);

  return {
    elapsedSeconds,
    formatted
  };
}
