import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Loader2, ListFilter, Inbox } from "lucide-react";
import { fetchTasks, type Task, type Priority, type Status } from "@/lib/tasks";
import { supabase } from "@/integrations/supabase/client";
import { TaskCard } from "@/components/task-card";
import { TaskFormModal } from "@/components/task-form-modal";

export const Route = createFileRoute("/_authenticated/tasks")({
  component: TasksPage,
});

type StatusFilter = "all" | Status;
type PriorityFilter = "all" | Priority;
type SortKey = "created" | "due" | "priority";

function TasksPage() {
  const qc = useQueryClient();
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

  const [editing, setEditing] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [sort, setSort] = useState<SortKey>("created");

  useEffect(() => {
    const channel = supabase
      .channel("tasks-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        qc.invalidateQueries({ queryKey: ["tasks"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  const filtered = useMemo(() => {
    const priorityRank: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
    let list = tasks.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (priority !== "all" && t.priority !== priority) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!t.title.toLowerCase().includes(q) && !(t.description ?? "").toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "priority") return priorityRank[a.priority] - priorityRank[b.priority];
      if (sort === "due") {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return list;
  }, [tasks, status, priority, search, sort]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">All tasks</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} of {tasks.length} task{tasks.length === 1 ? "" : "s"}
          </p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="flex items-center gap-2 rounded-xl gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground glow-hover"
        >
          <Plus className="h-4 w-4" /> New task
        </button>
      </header>

      {/* Filters */}
      <div className="glass rounded-2xl p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks…"
              className="w-full rounded-lg border border-border bg-input/50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/40"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="rounded-lg border border-border bg-input/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="all">All status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as PriorityFilter)}
            className="rounded-lg border border-border bg-input/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="all">All priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-lg border border-border bg-input/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="created">Newest first</option>
            <option value="due">Due date</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-muted">
            {tasks.length === 0 ? (
              <Inbox className="h-7 w-7 text-muted-foreground" />
            ) : (
              <ListFilter className="h-7 w-7 text-muted-foreground" />
            )}
          </div>
          <h3 className="font-display text-lg font-semibold">
            {tasks.length === 0 ? "No tasks yet" : "No matches"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {tasks.length === 0
              ? "Create your first task to get started."
              : "Try adjusting your filters or search."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <TaskCard key={t.id} task={t} onEdit={(task) => { setEditing(task); setModalOpen(true); }} />
          ))}
        </div>
      )}

      <TaskFormModal open={modalOpen} onClose={() => setModalOpen(false)} task={editing} />
    </div>
  );
}
