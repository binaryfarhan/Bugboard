import { Link } from "react-router-dom";
import { Bug, CircleAlert, Loader, CircleCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Badge from "@/components/Badge";
import PageHeading from "@/components/PageHeading";
import SummaryCard from "@/components/SummaryCard";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/hooks/useNotes";
import { formatDate } from "@/lib/format";
import { priorityLabel, statusLabel } from "@/lib/bugs";

export default function Dashboard() {
  const { user } = useAuth();
  const { notes, loading, error } = useNotes();

  const count = (status) => notes.filter((n) => n.bug.status === status).length;
  const show = (value) => (loading ? "…" : value);
  const urgent = notes
    .filter((n) => ["open", "in_progress"].includes(n.bug.status) && ["critical", "high"].includes(n.bug.priority))
    .slice(0, 5);
  const name = user.email.split("@")[0];

  return (
    <div>
      <PageHeading title={`Welcome, ${name}`} description="Here is where your bugs stand.">
        <Button asChild>
          <Link to="/notes">Go to My Bugs</Link>
        </Button>
      </PageHeading>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total bugs" value={show(notes.length)} icon={Bug} />
        <SummaryCard label="Open" value={show(count("open"))} icon={CircleAlert} />
        <SummaryCard label="In progress" value={show(count("in_progress"))} icon={Loader} />
        <SummaryCard label="Resolved or closed" value={show(count("resolved") + count("closed"))} icon={CircleCheck} />
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Needs attention</CardTitle>
        </CardHeader>
        <CardContent>
          {!loading && urgent.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No high-priority bugs are waiting. <Link to="/notes" className="font-medium text-primary hover:underline">Report a bug</Link> when you find one.
            </p>
          ) : (
            <ul className="divide-y">
              {urgent.map((note) => (
                <li key={note.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="min-w-0 flex-1 truncate font-medium">{note.title}</span>
                  <span className="flex items-center gap-2">
                    <Badge tone={note.bug.priority}>{priorityLabel(note.bug.priority)}</Badge>
                    <Badge tone={note.bug.status}>{statusLabel(note.bug.status)}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(note.createdAt)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
