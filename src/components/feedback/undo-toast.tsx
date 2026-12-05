"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNotes } from "@/hooks/useNotes";

export function UndoToast() {
  const { undoAction } = useNotes();
  const toastIdRef = useRef<string | number | null>(null);

  useEffect(() => {
    if (!undoAction) {
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
      return;
    }

    const remainingMs = Math.max(0, undoAction.expiresAt - Date.now());
    if (remainingMs === 0) return;

    const toastId = toast(undoAction.label, {
      duration: remainingMs,
      action: {
        label: "Undo",
        onClick: () => {
          undoAction.undo();
        },
      },
    });
    toastIdRef.current = toastId;

    return () => {
      toast.dismiss(toastId);
      if (toastIdRef.current === toastId) {
        toastIdRef.current = null;
      }
    };
  }, [undoAction]);

  return null;
}
