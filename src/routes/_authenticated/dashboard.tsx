import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  ListTodo, CheckCircle2, Clock, Flame, ArrowRight, Plus, Loader2,
} from "lucide-react";
import { useState } from "react";
import { fetchTasks, type Task } from "@/lib/tasks";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { TaskCard } from "@/components/task-card";
import { TaskFormModal } from "@/components/task-form-modal";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const qc = useQueryClient();
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });
  const [editing, setEditing] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("tasks-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        qc.invalidateQueries({ queryKey: ["tasks"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const pending = tasks.filter((t) => t.status !== "completed").length;
  const highPriority = tasks.filter((t) => t.priority === "high" && t.status !== "completed").length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  const stats = [
    { label: "Total tasks", value: total, icon: ListTodo, gradient: "from-cyan-400 to-blue-500" },
    { label: "Completed", value: completed, icon: CheckCircle2, gradient: "from-emerald-400 to-teal-500" },
    { label: "Pending", value: pending, icon: Clock, gradient: "from-amber-400 to-orange-500" },
    { label: "High priority", value: highPriority, icon: Flame, gradient: "from-rose-400 to-pink-500" },
  ];

  const recent = tasks.slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your task overview at a glance.
          </p>
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="flex items-center gap-2 rounded-xl gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground glow-hover"
        >
          <Plus className="h-4 w-4" /> New task
        </button>
      </header>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5 glow-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </p>
                <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
              </div>
              <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${s.gradient}`}>
                <s.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Progress */}
      <section className="glass rounded-2xl p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Overall progress</h2>
          <span className="text-2xl font-bold gradient-text">{progress}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-secondary/50">
          <div
            className="h-full gradient-primary transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {completed} of {total} tasks completed
        </p>
      </section>

      {/* Recent tasks */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent tasks</h2>
          <Link
            to="/tasks"
            className="flex items-center gap-1 text-sm text-primary hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : recent.length === 0 ? (
          <EmptyState onCreate={() => { setEditing(null); setModalOpen(true); }} />
        ) : (
          <div className="space-y-3">
            {recent.map((t) => (
              <TaskCard key={t.id} task={t} onEdit={(task) => { setEditing(task); setModalOpen(true); }} />
            ))}
          </div>
        )}
      </section>

      <TaskFormModal open={modalOpen} onClose={() => setModalOpen(false)} task={editing} />
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="glass rounded-2xl p-12 text-center">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl gradient-primary">
        <ListTodo className="h-7 w-7 text-primary-foreground" />
      </div>
      <h3 className="font-display text-lg font-semibold">No tasks yet</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Create your first task to get started.
      </p>
      <button
        onClick={onCreate}
        className="mt-4 inline-flex items-center gap-2 rounded-lg gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground glow-hover"
      >
        <Plus className="h-4 w-4" /> Create task
      </button>
    </div>
  );
}
