import { useState } from "react";
import { MessageSquare, Pencil, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Badge from "@/components/Badge";
import Select from "@/components/Select";
import { STATUSES, priorityLabel, statusLabel } from "@/lib/bugs";
import { formatDate } from "@/lib/format";

// One bug report with quick status change and a comment thread.
export default function NoteItem({ note, onEdit, onDelete, onStatusChange, onComment }) {
  const { bug } = note;
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submitComment(event) {
    event.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    try {
      await onComment(note, comment.trim());
      setComment("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle className="break-words font-serif text-xl">{note.title}</CardTitle>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone={bug.status}>{statusLabel(bug.status)}</Badge>
            <Badge tone={bug.priority}>{priorityLabel(bug.priority)} priority</Badge>
            {bug.assignee && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <UserRound className="size-3.5" aria-hidden="true" /> {bug.assignee}
              </span>
            )}
            <span className="text-xs text-muted-foreground">Reported {formatDate(note.createdAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(note)} aria-label={`Edit ${note.title}`}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(note)} aria-label={`Delete ${note.title}`}>
            <Trash2 />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid gap-4">
        {bug.description && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{bug.description}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Move to</span>
            <Select
              className="h-8 w-auto text-xs"
              aria-label={`Change status of ${note.title}`}
              value={bug.status}
              options={STATUSES}
              onChange={(e) => onStatusChange(note, e.target.value)}
            />
          </label>
          <Button variant="ghost" size="sm" onClick={() => setShowComments((v) => !v)} aria-expanded={showComments}>
            <MessageSquare /> Comments ({bug.comments.length})
          </Button>
        </div>

        {showComments && (
          <div className="grid gap-3 border-t pt-4">
            {bug.comments.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
            <ul className="grid gap-2">
              {bug.comments.map((c, i) => (
                <li key={`${c.at}-${i}`} className="rounded-md bg-muted px-3 py-2 text-sm">
                  <p className="whitespace-pre-wrap break-words">{c.text}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(c.at).toLocaleString()}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={submitComment} className="flex gap-2">
              <Input
                value={comment}
                maxLength={300}
                placeholder="Add a comment"
                aria-label={`Add a comment to ${note.title}`}
                onChange={(e) => setComment(e.target.value)}
              />
              <Button type="submit" variant="secondary" disabled={busy || !comment.trim()}>
                Post
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
