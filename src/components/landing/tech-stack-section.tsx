import { Code, Database, Globe, Sparkles, Zap } from "lucide-react";

const techStack = [
  {
    name: "Next.js",
    description: "React framework for production",
    icon: Globe,
  },
  {
    name: "Supabase",
    description: "Open-source backend platform",
    icon: Database,
  },
  {
    name: "pgvector",
    description: "Vector similarity search for Postgres",
    icon: Database,
  },
  {
    name: "Gemini AI",
    description: "Multi-modal large language model",
    icon: Sparkles,
  },
  {
    name: "Jina AI",
    description: "Embedding and reranking models",
    icon: Zap,
  },
  {
    name: "Tailwind CSS",
    description: "Utility-first CSS framework",
    icon: Code,
  },
  {
    name: "Vercel",
    description: "Deployment and edge network",
    icon: Globe,
  },
] as const;

export function TechStackSection() {
  return (
    <section className="border-t border-border bg-muted/30 px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Built With Modern Technology
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            A production-grade stack for reliability and performance
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {techStack.map((tech) => (
            <div
              key={tech.name}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/50"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <tech.icon className="size-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {tech.name}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {tech.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
