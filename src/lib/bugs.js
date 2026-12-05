// A bug is stored in the single `notes` collection:
//   title   -> the bug title
//   content -> a JSON string holding status, priority, assignee, description and comments
// This keeps the Firestore schema exactly as required: title, content, userId, createdAt.

export const STATUSES = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export const MAX_CONTENT_LENGTH = 5000; // matches the Firestore rule

const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;
export const statusLabel = (value) => labelOf(STATUSES, value);
export const priorityLabel = (value) => labelOf(PRIORITIES, value);

export function parseBug(content) {
  const fallback = { status: "open", priority: "medium", assignee: "", description: "", comments: [] };
  try {
    const data = JSON.parse(content);
    if (data && typeof data === "object") {
      return {
        status: STATUSES.some((s) => s.value === data.status) ? data.status : fallback.status,
        priority: PRIORITIES.some((p) => p.value === data.priority) ? data.priority : fallback.priority,
        assignee: typeof data.assignee === "string" ? data.assignee : "",
        description: typeof data.description === "string" ? data.description : "",
        comments: Array.isArray(data.comments) ? data.comments : [],
      };
    }
  } catch {
    // plain text content from an older note
  }
  return { ...fallback, description: content || "" };
}

export function serializeBug(bug) {
  return JSON.stringify({
    status: bug.status,
    priority: bug.priority,
    assignee: (bug.assignee || "").trim(),
    description: (bug.description || "").trim(),
    comments: bug.comments || [],
  });
}
