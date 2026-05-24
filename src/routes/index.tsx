import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { CheckCircle2, Sparkles, Zap, LayoutGrid } from "lucide-react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen" />;
  if (user) return <Navigate to="/dashboard" />;

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="container mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg gradient-primary">
            <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold">FlowTask</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Sign in
          </Link>
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="rounded-lg gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground glow-hover"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-6 pt-16 pb-24 text-center">
        <div className="glass mx-auto mb-8 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span className="text-muted-foreground">Built for focused work</span>
        </div>
        <h1 className="font-display text-5xl font-bold tracking-tight md:text-7xl">
          Tasks that flow,<br />
          <span className="gradient-text">not pile up.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          A modern task manager with real-time sync, smart filters, and a glassmorphic interface
          that actually feels good to use.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="rounded-xl gradient-primary px-7 py-3.5 font-medium text-primary-foreground glow-hover"
          >
            Start free
          </Link>
          <Link
            to="/auth"
            className="glass rounded-xl px-7 py-3.5 font-medium glow-hover"
          >
            Sign in
          </Link>
        </div>

        {/* Feature cards */}
        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {[
            { icon: Zap, title: "Real-time sync", desc: "Changes appear instantly across all your devices." },
            { icon: LayoutGrid, title: "Smart organization", desc: "Filter by priority, status, due date — find anything fast." },
            { icon: Sparkles, title: "Beautiful by default", desc: "Glassmorphic design with smooth animations everywhere." },
          ].map((f) => (
            <div key={f.title} className="glass rounded-2xl p-6 text-left glow-hover">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg gradient-primary">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
