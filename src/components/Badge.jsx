import { cn } from "@/lib/utils";

const tones = {
  open: "bg-secondary text-secondary-foreground",
  in_progress: "bg-accent text-accent-foreground",
  resolved: "bg-primary/10 text-primary",
  closed: "bg-muted text-muted-foreground",
  low: "bg-muted text-muted-foreground",
  medium: "bg-secondary text-secondary-foreground",
  high: "bg-accent text-accent-foreground",
  critical: "bg-destructive/10 text-destructive",
};

export default function Badge({ tone, children, className }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}
