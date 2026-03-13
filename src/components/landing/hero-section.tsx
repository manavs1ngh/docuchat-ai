import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  LayoutDashboard,
  FileText,
  MessageSquare,
  Settings,
  Send,
} from "lucide-react";

export function HeroSection() {
  return (
    <>
      {/* Hero */}
      <section className="flex flex-col items-center px-8 py-20 lg:px-[120px] lg:py-20">
        <div className="flex flex-col items-center gap-12">
          {/* Badge */}
          <div className="flex items-center gap-2 border border-dc-border px-4 py-1.5">
            <Sparkles className="h-4 w-4 text-dc-red" />
            <span className="text-[13px] font-medium text-dc-text-secondary">
              Powered by RAG Technology
            </span>
          </div>

          {/* Headline */}
          <h1 className="max-w-[800px] text-center font-heading text-4xl font-medium tracking-tight text-dc-text md:text-[56px] md:leading-[1.1] md:tracking-[-1px]">
            Chat with your documents using AI
          </h1>

          {/* Subline */}
          <p className="max-w-[640px] text-center text-lg leading-[1.5] text-dc-text-secondary">
            Upload PDFs, Word docs, text files, and images. Ask questions and get
            instant, accurate answers powered by advanced RAG technology.
          </p>

          {/* CTA Row */}
          <div className="flex items-center gap-4">
            <Link
              href="/signup"
              className="flex items-center gap-2 bg-dc-red px-7 py-3.5 font-heading text-[15px] font-medium text-white transition-colors hover:bg-dc-red-hover"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#demo"
              className="border border-dc-border px-7 py-3.5 font-heading text-[15px] font-medium text-dc-text transition-colors hover:bg-dc-surface"
            >
              View Demo
            </a>
          </div>

          {/* Demo Chat UI */}
          <div className="w-full max-w-[960px] border border-dc-border shadow-lg">
            {/* macOS Window Chrome */}
            <div className="flex items-center gap-2 border-b border-dc-border bg-dc-surface px-4 py-3">
              <div className="h-3 w-3 rounded-full bg-[#FF5F56]" />
              <div className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
              <div className="h-3 w-3 rounded-full bg-[#27C93F]" />
              <span className="ml-3 text-xs text-dc-text-secondary">
                DocuChat AI
              </span>
            </div>

            {/* App Body */}
            <div className="flex h-[480px] md:h-[540px]">
              {/* Left Sidebar */}
              <div className="hidden w-[200px] shrink-0 border-r border-dc-border bg-dc-surface p-4 md:block">
                {/* Sidebar Logo */}
                <div className="mb-6 flex items-center gap-2">
                  <div className="h-5 w-5 bg-dc-red" />
                  <span className="font-heading text-sm font-semibold text-dc-text">
                    DocuChat
                  </span>
                </div>

                {/* Nav Items */}
                <nav className="flex flex-col gap-1">
                  <div className="flex items-center gap-2.5 px-3 py-2 text-sm text-dc-text-secondary">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 text-sm text-dc-text-secondary">
                    <FileText className="h-4 w-4" />
                    Documents
                  </div>
                  <div className="flex items-center gap-2.5 bg-dc-red/10 px-3 py-2 text-sm font-medium text-dc-red">
                    <MessageSquare className="h-4 w-4" />
                    Chat
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 text-sm text-dc-text-secondary">
                    <Settings className="h-4 w-4" />
                    Settings
                  </div>
                </nav>
              </div>

              {/* Chat Area */}
              <div className="flex flex-1 flex-col">
                {/* Chat Header */}
                <div className="flex items-center gap-3 border-b border-dc-border px-5 py-3">
                  <FileText className="h-4 w-4 text-dc-text-secondary" />
                  <span className="text-sm font-medium text-dc-text">
                    Q4 Financial Report.pdf
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    Gemini 2.0 Flash
                  </span>
                </div>

                {/* Messages */}
                <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="max-w-[380px] bg-dc-red px-4 py-3 text-sm leading-relaxed text-white">
                      What were the key revenue highlights and growth metrics
                      from Q4?
                    </div>
                  </div>

                  {/* AI Response */}
                  <div className="flex justify-start">
                    <div className="max-w-[440px] space-y-3 border border-dc-border bg-dc-surface px-4 py-3 text-sm leading-relaxed text-dc-text">
                      <p>
                        Based on the Q4 Financial Report, here are the key
                        highlights:
                      </p>
                      <ol className="list-inside list-decimal space-y-1.5 text-dc-text-secondary">
                        <li>
                          Total revenue reached $4.2M, up 23% year-over-year
                        </li>
                        <li>
                          Recurring revenue grew to 78% of total revenue
                        </li>
                        <li>
                          Customer acquisition cost decreased by 15%
                        </li>
                      </ol>
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                          <FileText className="h-3 w-3" />
                          Source: Pages 4-7
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Input Bar */}
                <div className="border-t border-dc-border p-4">
                  <div className="flex items-center gap-3 border border-dc-border bg-white px-4 py-3">
                    <span className="flex-1 text-sm text-dc-text-placeholder">
                      Ask a question about your document...
                    </span>
                    <button className="flex h-8 w-8 items-center justify-center bg-dc-red text-white">
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Logos */}
      <section className="flex flex-col items-center gap-6 px-8 py-10 lg:px-[120px]">
        <span className="font-heading text-xs font-medium uppercase tracking-[2px] text-dc-text-muted">
          Trusted by teams at
        </span>
        <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16">
          {["Acme Corp", "TechFlow", "Nimbus", "Quantum", "Horizon AI"].map(
            (name) => (
              <span
                key={name}
                className="font-heading text-base font-semibold text-dc-text-muted"
              >
                {name}
              </span>
            )
          )}
        </div>
      </section>
    </>
  );
}
