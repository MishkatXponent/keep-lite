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
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editingName, setEditingName] = React.useState("");
  const [editError, setEditError] = React.useState("");
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const inputId = React.useId();
  const errorId = React.useId();
  const editInputId = React.useId();
  const editErrorId = React.useId();
  const addInputRef = React.useRef<HTMLInputElement>(null);
  const editInputRef = React.useRef<HTMLInputElement>(null);
  const deleteConfirmRef = React.useRef<HTMLButtonElement>(null);
  const editButtonRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const focusAfterAction = React.useRef<string | "new" | null>(null);

  React.useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    } else if (deletingId) {
      deleteConfirmRef.current?.focus();
    } else if (focusAfterAction.current) {
      const target = focusAfterAction.current;
      if (target === "new") {
        addInputRef.current?.focus();
      } else {
        editButtonRefs.current.get(target)?.focus();
      }
      focusAfterAction.current = null;
    }
  }, [editingId, deletingId, labels]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setName("");
      setError("");
      setEditingId(null);
      setEditingName("");
      setEditError("");
      setDeletingId(null);
      focusAfterAction.current = null;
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

  const startEditing = (id: string, currentName: string) => {
    setDeletingId(null);
    setEditingId(id);
    setEditingName(currentName);
    setEditError("");
  };

  const stopEditing = (id: string) => {
    focusAfterAction.current = id;
    setEditingId(null);
    setEditingName("");
    setEditError("");
  };

  const handleRename = (event: React.FormEvent<HTMLFormElement>, id: string, currentName: string) => {
    event.preventDefault();
    const trimmed = editingName.trim();

    if (!trimmed) {
      setEditError("Enter a label name.");
      return;
    }

    if (labels.some((label) => label.id !== id && label.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) {
      setEditError("A label with this name already exists.");
      return;
    }

    if (trimmed !== currentName && !actions.renameLabel(id, trimmed)) {
      setEditError("Could not rename this label. Try another name.");
      return;
    }

    stopEditing(id);
  };

  const startDeleting = (id: string) => {
    setEditingId(null);
    setDeletingId(id);
  };

  const stopDeleting = (id: string) => {
    focusAfterAction.current = id;
    setDeletingId(null);
  };

  const handleDelete = (id: string) => {
    const index = labels.findIndex((label) => label.id === id);
    focusAfterAction.current = labels[index + 1]?.id ?? labels[index - 1]?.id ?? "new";
    actions.deleteLabel(id);
    setDeletingId(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit labels</DialogTitle>
          <DialogDescription>Create, rename, or delete labels for your notes.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAddLabel} className="space-y-2">
          <label htmlFor={inputId} className="text-sm font-medium">
            New label name
          </label>
          <div className="flex gap-2">
            <Input
              ref={addInputRef}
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
                  {editingId === label.id ? (
                    <form
                      onSubmit={(event) => handleRename(event, label.id, label.name)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          event.stopPropagation();
                          stopEditing(label.id);
                        }
                      }}
                      className="space-y-2"
                    >
                      <label htmlFor={editInputId} className="sr-only">
                        Rename {label.name}
                      </label>
                      <Input
                        ref={editInputRef}
                        id={editInputId}
                        value={editingName}
                        onChange={(event) => {
                          setEditingName(event.target.value);
                          if (editError) setEditError("");
                        }}
                        aria-invalid={Boolean(editError)}
                        aria-describedby={editError ? editErrorId : undefined}
                      />
                      {editError && (
                        <p id={editErrorId} role="alert" className="text-sm text-destructive">
                          {editError}
                        </p>
                      )}
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => stopEditing(label.id)}>
                          Cancel
                        </Button>
                        <Button type="submit" size="sm">Save</Button>
                      </div>
                    </form>
                  ) : deletingId === label.id ? (
                    <div
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          event.stopPropagation();
                          stopDeleting(label.id);
                        }
                      }}
                      className="space-y-2"
                    >
                      <p>Delete “{label.name}”? It will be removed from all notes.</p>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => stopDeleting(label.id)}>
                          Cancel
                        </Button>
                        <Button ref={deleteConfirmRef} type="button" variant="destructive" size="sm" onClick={() => handleDelete(label.id)}>
                          Delete label
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <span className="min-w-0 truncate">{label.name}</span>
                      <div className="flex shrink-0 gap-1">
                        <Button
                          ref={(node) => {
                            if (node) editButtonRefs.current.set(label.id, node);
                            else editButtonRefs.current.delete(label.id);
                          }}
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Rename ${label.name}`}
                          onClick={() => startEditing(label.id, label.name)}
                        >
                          Rename
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${label.name}`}
                          onClick={() => startDeleting(label.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
