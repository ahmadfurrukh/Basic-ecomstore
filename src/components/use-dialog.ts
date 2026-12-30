"use client";

import { useEffect, useRef } from "react";

/** Opens and closes a native dialog, which traps focus and closes with Escape. Clicking outside closes it too. */
export function useDialog(open: boolean, close: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return {
    ref,
    onClose: close,
    onClick: (event: React.MouseEvent) => {
      if (event.target === ref.current) close();
    },
  };
}
