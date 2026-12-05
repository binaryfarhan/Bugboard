import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Select from "@/components/Select";
import { MAX_CONTENT_LENGTH, PRIORITIES, STATUSES, serializeBug } from "@/lib/bugs";

// Bug report form, used for both reporting (empty) and editing (initial values).
export default function NoteForm({ initial, submitLabel = "Report bug", onSubmit, onCancel, idPrefix = "bug" }) {
  const isEdit = Boolean(initial);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.bug.description ?? "");
  const [status, setStatus] = useState(initial?.bug.status ?? "open");
  const [priority, setPriority] = useState(initial?.bug.priority ?? "medium");
  const [assignee, setAssignee] = useState(initial?.bug.assignee ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return setError("Give the bug a short title.");

    const content = serializeBug({
      status,
      priority,
      assignee,
      description,
      comments: initial?.bug.comments ?? [],
    });
    if (content.length > MAX_CONTENT_LENGTH) {
      return setError("This report is too long. Shorten the description or the comments.");
    }

    setSaving(true);
    setError("");
    try {
      await onSubmit(title, content);
      if (!isEdit) {
        setTitle("");
        setDescription("");
        setAssignee("");
        setStatus("open");
        setPriority("medium");
      }
    } catch {
      setError("The bug could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}-title`}>Title</Label>
        <Input
          id={`${idPrefix}-title`}
          value={title}
          maxLength={120}
          placeholder="e.g. Login button does nothing on Safari"
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}-description`}>Description</Label>
        <Textarea
          id={`${idPrefix}-description`}
          value={description}
          placeholder="Steps to reproduce, expected result, actual result. Paste screenshot links here."
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}-status`}>Status</Label>
          <Select id={`${idPrefix}-status`} value={status} options={STATUSES} onChange={(e) => setStatus(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}-priority`}>Priority</Label>
          <Select id={`${idPrefix}-priority`} value={priority} options={PRIORITIES} onChange={(e) => setPriority(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}-assignee`}>Assigned to</Label>
        <Input
          id={`${idPrefix}-assignee`}
          value={assignee}
          maxLength={60}
          placeholder="Teammate name (optional)"
          onChange={(e) => setAssignee(e.target.value)}
        />
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
