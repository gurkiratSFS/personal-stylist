"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Instant open/close for toolbars that sync `?new=1` without waiting on
 * Next.js soft navigation.
 */
export function useQueryModal(param = "new", value = "1") {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setOpen(params.get(param) === value);
  }, [param, value]);

  const syncUrl = useCallback(
    (nextOpen: boolean) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (nextOpen) url.searchParams.set(param, value);
      else url.searchParams.delete(param);
      window.history.replaceState(window.history.state, "", url.toString());
    },
    [param, value],
  );

  const openModal = useCallback(() => {
    setOpen(true);
    syncUrl(true);
  }, [syncUrl]);

  const closeModal = useCallback(() => {
    setOpen(false);
    syncUrl(false);
  }, [syncUrl]);

  return { open, openModal, closeModal, setOpen };
}
