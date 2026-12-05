"use client";

import * as React from "react";
import { useLabels } from "@/hooks/useLabels";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface EditLabelsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditLabelsModal({ open, onOpenChange }: EditLabelsModalProps) {
  const { labels, hydrated, actions } = useLabels();
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState("");
  const inputId = React.useId();
  const errorId = React.useId();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setName("");
      setError("");
    }
    onOpenChange(nextOpen);
  };

  const handleAddLabel = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setError("Enter a label name.");
      return;
    }

    if (labels.some((label) => label.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) {
      setError("A label with this name already exists.");
      return;
    }

    if (!actions.addLabel(trimmed)) {
      setError("Could not create this label. Try another name.");
      return;
    }

    setName("");
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit labels</DialogTitle>
          <DialogDescription>Create a label to organize your notes.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAddLabel} className="space-y-2">
          <label htmlFor={inputId} className="text-sm font-medium">
            New label name
          </label>
          <div className="flex gap-2">
            <Input
              id={inputId}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              placeholder="Enter a label"
              autoComplete="off"
            />
            <Button type="submit" disabled={!hydrated}>
              Add
            </Button>
          </div>
          {error && (
            <p id={errorId} role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </form>

        <div className="space-y-2">
          <h3 className="text-sm font-medium">Your labels</h3>
          {!hydrated ? (
            <p className="text-sm text-muted-foreground">Loading labels…</p>
          ) : labels.length === 0 ? (
            <p className="text-sm text-muted-foreground">No labels yet.</p>
          ) : (
            <ul className="max-h-64 space-y-1 overflow-y-auto" aria-label="Your labels">
              {labels.map((label) => (
                <li key={label.id} className="rounded-lg px-2 py-1.5 text-sm">
                  {label.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
