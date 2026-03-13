import Link from "next/link";
import {
  Target,
  Shield,
  Sparkles,
  ArrowRight,
  Hexagon,
  Database,
  Search,
  Paintbrush,
  Brain,
  Triangle,
} from "lucide-react";

export default function AboutPage() {
  return (
    <>
      {/* Hero (dark) */}
      <section className="flex flex-col items-center gap-6 bg-dc-dark px-8 py-20 lg:px-[120px] lg:py-20">
        <span className="font-heading text-xs font-medium uppercase tracking-[2px] text-dc-red">
          ABOUT DOCUCHAT
        </span>
        <h1 className="max-w-[800px] text-center font-heading text-4xl font-medium leading-[1.15] tracking-[-1px] text-white md:text-[44px]">
          Making document intelligence accessible to everyone
        </h1>
        <p className="max-w-[640px] text-center text-lg leading-[1.5] text-dc-text-secondary">
          We believe that the knowledge locked inside your documents should be
          instantly accessible through natural conversation.
        </p>
      </section>

      {/* Mission */}
      <section className="flex flex-col gap-12 px-8 py-20 lg:px-[120px]">
        <div className="flex flex-col gap-3">
          <span className="font-heading text-xs font-medium uppercase tracking-[2px] text-dc-red">
            OUR MISSION
          </span>
          <h2 className="font-heading text-[32px] font-medium tracking-[-1px] text-dc-text">
            Built for the way you actually work
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Accuracy First */}
          <div className="flex flex-col gap-3">
            <Target className="h-7 w-7 text-dc-red" />
            <h3 className="font-heading text-lg font-semibold text-dc-text">
              Accuracy First
            </h3>
            <p className="text-sm leading-[1.5] text-dc-text-secondary">
              Every answer is grounded in your actual documents with source
              citations for transparency, no guessing.
            </p>
          </div>

          {/* Privacy by Design */}
          <div className="flex flex-col gap-3">
            <Shield className="h-7 w-7 text-dc-red" />
            <h3 className="font-heading text-lg font-semibold text-dc-text">
              Privacy by Design
            </h3>
            <p className="text-sm leading-[1.5] text-dc-text-secondary">
              Your documents never leave your control. Enterprise-level
              security, encrypted storage, and no training on your data.
            </p>
          </div>

          {/* Provider Freedom */}
          <div className="flex flex-col gap-3">
            <Sparkles className="h-7 w-7 text-dc-red" />
            <h3 className="font-heading text-lg font-semibold text-dc-text">
              Provider Freedom
            </h3>
            <p className="text-sm leading-[1.5] text-dc-text-secondary">
              Choose between Gemini, Claude, and OpenAI. Bring your own API keys
              for unlimited usage on your terms.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="flex flex-col items-center gap-6 bg-dc-surface px-8 py-[60px] lg:px-[120px]">
        <h2 className="font-heading text-2xl font-medium tracking-[-1px] text-dc-text">
          Built with modern technology
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-8">
          {[
            { icon: Hexagon, name: "Next.js" },
            { icon: Database, name: "Supabase" },
            { icon: Search, name: "pgvector" },
            { icon: Sparkles, name: "Jina AI" },
            { icon: Paintbrush, name: "Tailwind CSS" },
            { icon: Brain, name: "Gemini AI" },
            { icon: Triangle, name: "Vercel" },
          ].map(({ icon: Icon, name }) => (
            <div key={name} className="flex items-center gap-2">
              <Icon className="h-5 w-5 text-dc-text-muted" />
              <span className="font-heading text-[15px] font-semibold text-dc-text-muted">
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="flex flex-col items-center gap-6 px-8 py-20 lg:px-[120px]">
        <h2 className="max-w-[600px] text-center font-heading text-[32px] font-medium tracking-[-1px] text-dc-text">
          Ready to transform how you work with documents?
        </h2>
        <Link
          href="/signup"
          className="flex items-center gap-2 bg-dc-red px-7 py-3.5 font-heading text-[15px] font-medium text-white transition-colors hover:bg-dc-red-hover"
        >
          Get Started Free
          <ArrowRight className="h-4 w-4" />
        </Link>
        <span className="text-[13px] text-dc-text-muted">
          No credit card required
        </span>
      </section>

      {/* Footer (dark) */}
      <footer className="flex flex-col items-center justify-between gap-4 bg-dc-dark px-8 py-6 sm:flex-row lg:px-[120px]">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 bg-dc-red" />
          <span className="text-xs text-dc-text-secondary">
            2026 DocuChat. All rights reserved.
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/privacy"
            className="text-xs text-dc-text-secondary transition-colors hover:text-white"
          >
            Privacy
          </Link>
          <a
            href="#"
            className="text-xs text-dc-text-secondary transition-colors hover:text-white"
          >
            Terms
          </a>
          <a
            href="#"
            className="text-xs text-dc-text-secondary transition-colors hover:text-white"
          >
            Contact
          </a>
        </div>
      </footer>
    </>
  );
}
