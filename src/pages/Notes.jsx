import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import NoteForm from "@/components/NoteForm";
import NoteItem from "@/components/NoteItem";
import PageHeading from "@/components/PageHeading";
import { useNotes } from "@/hooks/useNotes";
import { MAX_CONTENT_LENGTH, STATUSES, serializeBug } from "@/lib/bugs";

export default function Notes() {
  const { notes, loading, error, addNote, updateNote, removeNote } = useNotes();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const visible = useMemo(
    () => (filter === "all" ? notes : notes.filter((n) => n.bug.status === filter)),
    [notes, filter]
  );

  const tabs = [{ value: "all", label: "All" }, ...STATUSES];

  async function handleAdd(title, content) {
    await addNote(title, content);
    setFeedback({ type: "ok", text: "Bug reported." });
  }

  async function handleUpdate(title, content) {
    await updateNote(editing.id, title, content);
    setEditing(null);
    setFeedback({ type: "ok", text: "Bug updated." });
  }

  async function handleStatusChange(note, status) {
    try {
      await updateNote(note.id, note.title, serializeBug({ ...note.bug, status }));
      setFeedback({ type: "ok", text: "Status updated." });
    } catch {
      setFeedback({ type: "error", text: "The status could not be changed. Try again." });
    }
  }

  async function handleComment(note, text) {
    const content = serializeBug({
      ...note.bug,
      comments: [...note.bug.comments, { text, at: new Date().toISOString() }],
    });
    if (content.length > MAX_CONTENT_LENGTH) {
      setFeedback({ type: "error", text: "This bug has reached its comment limit." });
      return;
    }
    try {
      await updateNote(note.id, note.title, content);
    } catch {
      setFeedback({ type: "error", text: "The comment could not be posted. Try again." });
    }
  }

  async function handleDelete() {
    setDeleteBusy(true);
    try {
      await removeNote(deleting.id);
      setDeleting(null);
      setFeedback({ type: "ok", text: "Bug deleted." });
    } catch {
      setDeleting(null);
      setFeedback({ type: "error", text: "The bug could not be deleted. Try again." });
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div>
      <PageHeading
        title="My Bugs"
        description="Report bugs, set priority, track status and discuss fixes. Only you can see your reports."
      />

      <div aria-live="polite" className="mb-6 grid gap-3 empty:hidden">
        {feedback && (
          <Alert variant={feedback.type === "ok" ? "success" : "destructive"}>
            {feedback.type === "ok" ? <CheckCircle2 /> : <TriangleAlert />}
            <AlertDescription>{feedback.text}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className="self-start">
          <CardHeader>
            <CardTitle>Report a bug</CardTitle>
          </CardHeader>
          <CardContent>
            <NoteForm idPrefix="new" submitLabel="Report bug" onSubmit={handleAdd} />
          </CardContent>
        </Card>

        <section aria-label="Your bugs" className="grid content-start gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {tabs.map((tab) => (
              <Button
                key={tab.value}
                size="sm"
                variant={filter === tab.value ? "default" : "outline"}
                aria-pressed={filter === tab.value}
                onClick={() => setFilter(tab.value)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground" role="status">
              Loading your bugs…
            </p>
          ) : visible.length === 0 ? (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              {notes.length === 0
                ? "No bugs reported yet. Use the form to log your first one."
                : "No bugs with this status."}
            </p>
          ) : (
            visible.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                onEdit={setEditing}
                onDelete={setDeleting}
                onStatusChange={handleStatusChange}
                onComment={handleComment}
              />
            ))
          )}
        </section>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit bug</DialogTitle>
            <DialogDescription>Update the details, then save.</DialogDescription>
          </DialogHeader>
          {editing && (
            <NoteForm
              key={editing.id}
              idPrefix="edit"
              initial={editing}
              submitLabel="Save changes"
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this bug?</DialogTitle>
            <DialogDescription>
              “{deleting?.title}” and its comments will be permanently removed. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep bug
            </Button>
            <Button variant="destructive" disabled={deleteBusy} onClick={handleDelete}>
              {deleteBusy ? "Deleting…" : "Delete bug"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
