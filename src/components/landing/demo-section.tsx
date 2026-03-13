import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function DemoSection() {
  return (
    <section id="demo" className="px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            See It In Action
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Upload a document and start chatting in seconds
          </p>
        </div>

        {/* Chat interface mockup */}
        <div className="mx-auto mt-16 max-w-3xl overflow-hidden rounded-xl border border-border bg-card shadow-lg">
          {/* Window chrome */}
          <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-3">
            <div className="size-3 rounded-full bg-red-400/70" />
            <div className="size-3 rounded-full bg-yellow-400/70" />
            <div className="size-3 rounded-full bg-green-400/70" />
            <span className="ml-3 text-xs text-muted-foreground">
              DocuChat AI
            </span>
          </div>

          {/* Chat messages */}
          <div className="space-y-6 p-6">
            {/* Document badge */}
            <div className="flex justify-center">
              <div className="flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
                <FileText className="size-4" />
                quarterly-report-2025.pdf uploaded
              </div>
            </div>

            {/* User message */}
            <div className="flex justify-end">
              <div className="max-w-md rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm text-primary-foreground">
                What are the key findings in this report?
              </div>
            </div>

            {/* Assistant message */}
            <div className="flex justify-start">
              <div className="max-w-md space-y-3 rounded-2xl rounded-bl-md border border-border bg-muted/40 px-4 py-3 text-sm text-foreground">
                <p>
                  Based on the document, the key findings are:
                </p>
                <ol className="list-inside list-decimal space-y-1 text-muted-foreground">
                  <li>Revenue increased 23% year-over-year</li>
                  <li>Customer retention improved to 94%</li>
                  <li>Three new market segments identified</li>
                </ol>
                <div className="flex items-center gap-1.5 pt-1">
                  <Badge variant="secondary" className="text-xs">
                    <FileText className="mr-1 size-3" />
                    Page 4, Section 2.1
                  </Badge>
                </div>
              </div>
            </div>

            {/* Typing indicator */}
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border bg-muted/40 px-4 py-3">
                <div className="size-2 animate-pulse rounded-full bg-muted-foreground/50" />
                <div className="size-2 animate-pulse rounded-full bg-muted-foreground/50 [animation-delay:150ms]" />
                <div className="size-2 animate-pulse rounded-full bg-muted-foreground/50 [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Ask questions in natural language and receive answers grounded in your
          documents with precise source citations.
        </p>
      </div>
    </section>
  );
}
