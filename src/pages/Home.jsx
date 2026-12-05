import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const points = [
  {
    title: "Status you can scan",
    text: "Move every bug through Open, In progress, Resolved and Closed, and filter the list by status in one click.",
  },
  {
    title: "Priority and ownership",
    text: "Mark how urgent a bug is and note who is fixing it, so nothing important waits for a reminder.",
  },
  {
    title: "Discussion on the bug",
    text: "Keep comments and screenshot links on the report itself instead of buried in a group chat.",
  },
];

export default function Home() {
  const { isAllowed } = useAuth();

  return (
    <div>
      <section className="max-w-2xl py-6 sm:py-12">
        <h1 className="text-4xl font-semibold sm:text-5xl">Track bugs without the overhead.</h1>
        <p className="mt-5 text-lg text-muted-foreground">
          Project groups and small dev teams lose bugs in chat threads and shared docs. BugBoard is a
          lightweight tracker for verified students at Bangladeshi academic institutions: report a bug,
          set its priority and status, and keep the discussion in one place.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {isAllowed ? (
            <Button asChild size="lg">
              <Link to="/notes">Open my bugs</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg">
                <Link to="/register">Create your account</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/login">Sign in</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      <section className="mt-12 grid gap-8 border-t pt-8 md:grid-cols-3">
        {points.map((point) => (
          <div key={point.title}>
            <h2 className="text-xl font-semibold">{point.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{point.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
