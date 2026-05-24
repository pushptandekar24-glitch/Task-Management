import { CheckCircle2, Circle, Clock, Trash2, Pencil, Calendar } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { updateTask, deleteTask, priorityStyles, statusStyles, type Task } from "@/lib/tasks";

interface Props {
  task: Task;
  onEdit: (t: Task) => void;
}

export function TaskCard({ task, onEdit }: Props) {
  const qc = useQueryClient();

  const toggle = useMutation({
    mutationFn: () =>
      updateTask(task.id, {
        status: task.status === "completed" ? "pending" : "completed",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: () => deleteTask(task.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const done = task.status === "completed";

  return (
    <div className="glass group rounded-xl p-4 transition-all hover:bg-white/5">
      <div className="flex items-start gap-3">
        <button
          onClick={() => toggle.mutate()}
          className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-primary"
          aria-label="Toggle complete"
        >
          {done ? (
            <CheckCircle2 className="h-5 w-5 text-success" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-medium ${done ? "text-muted-foreground line-through" : ""}`}>
              {task.title}
            </h3>
            <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={() => onEdit(task)}
                className="rounded p-1.5 hover:bg-white/10"
                aria-label="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => remove.mutate()}
                className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                aria-label="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {task.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-md border px-2 py-0.5 ${priorityStyles[task.priority].cls}`}>
              {priorityStyles[task.priority].label}
            </span>
            <span className={`rounded-md border px-2 py-0.5 ${statusStyles[task.status].cls}`}>
              {statusStyles[task.status].label}
            </span>
            {task.due_date && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {format(new Date(task.due_date), "MMM d, yyyy")}
              </span>
            )}
            <span className="ml-auto flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3 w-3" />
              {format(new Date(task.created_at), "MMM d")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
