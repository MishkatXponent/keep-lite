"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNotes } from "@/hooks/useNotes";
import { cn } from "@/lib/utils";

export interface TrashBannerProps {
  trashedCount?: number;
  onEmptyTrash?: () => void;
  className?: string;
}

export function TrashBanner({
  trashedCount,
  onEmptyTrash,
  className,
}: TrashBannerProps) {
  const { notes, actions } = useNotes();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const count =
    trashedCount ?? notes.filter((note) => note.isTrashed).length;
  const isEmpty = count === 0;

  const handleConfirmEmpty = () => {
    if (onEmptyTrash) {
      onEmptyTrash();
    } else {
      actions.emptyTrash();
    }
    setConfirmOpen(false);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Trash notice"
        className={cn(
          "mb-6 flex flex-wrap items-center justify-center gap-3 rounded-lg border border-border/80 bg-muted/50 px-4 py-3 text-sm text-muted-foreground",
          className
        )}
      >
        <div className="flex items-center gap-2 text-center sm:text-left">
          <Trash2 className="size-4 shrink-0" aria-hidden="true" />
          <p>
            Notes in Trash are read-only until restored or permanently deleted.
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isEmpty}
          onClick={() => setConfirmOpen(true)}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
        >
          Empty Trash
        </Button>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Empty Trash?</DialogTitle>
            <DialogDescription>
              {count === 1
                ? "1 note in Trash will be permanently deleted. This action cannot be undone."
                : `All ${count} notes in Trash will be permanently deleted. This action cannot be undone.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmEmpty}
            >
              Empty Trash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
