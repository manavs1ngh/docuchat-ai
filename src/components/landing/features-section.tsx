import { Upload, Search, Sparkles, FileText } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Upload Documents",
    description:
      "Drag and drop your PDFs, Word documents, text files, or images. We handle the processing and indexing automatically.",
  },
  {
    number: "02",
    title: "Ask Questions",
    description:
      "Type natural language questions about your documents. Our AI understands context and finds relevant information instantly.",
  },
  {
    number: "03",
    title: "Get Cited Answers",
    description:
      "Receive accurate answers with direct citations to the source material, so you can always verify the information.",
  },
] as const;

const features = [
  {
    icon: Upload,
    title: "Multi-Format Upload",
    description:
      "Support for PDF, DOCX, TXT, and images with automatic OCR processing. Drag and drop or browse to upload.",
  },
  {
    icon: Search,
    title: "RAG-Powered Search",
    description:
      "Advanced retrieval-augmented generation finds the most relevant passages across all your documents.",
  },
  {
    icon: Sparkles,
    title: "Multiple LLM Providers",
    description:
      "Choose between Gemini, Claude, or OpenAI models. Switch providers anytime based on your needs.",
  },
  {
    icon: FileText,
    title: "Source Citations",
    description:
      "Answers list the passages they used, with page numbers for PDFs. Open one to read the original text.",
  },
] as const;

export function FeaturesSection() {
  return (
    <>
      {/* How It Works */}
      <section className="flex flex-col items-center gap-12 px-8 py-20 lg:px-[120px]">
        <div className="flex flex-col items-center gap-4">
          <span className="font-heading text-xs font-medium uppercase tracking-[2px] text-dc-red">
            How It Works
          </span>
          <h2 className="text-center font-heading text-3xl font-medium tracking-tight text-dc-text md:text-[40px] md:tracking-[-1px]">
            Three steps to smarter documents
          </h2>
          <p className="text-center text-base text-dc-text-secondary">
            Upload a file, ask a question, check the source
          </p>
        </div>

        <div className="grid w-full max-w-[960px] grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="flex flex-col gap-4 border border-dc-border p-7"
            >
              <span className="font-heading text-4xl font-semibold text-dc-red">
                {step.number}
              </span>
              <h3 className="font-heading text-lg font-semibold text-dc-text">
                {step.title}
              </h3>
              <p className="text-sm leading-[1.5] text-dc-text-secondary">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Features (dark section) */}
      <section
        id="features"
        className="flex flex-col items-center gap-12 bg-dc-dark px-8 py-20 lg:px-[120px]"
      >
        <div className="flex flex-col items-center gap-4">
          <span className="font-heading text-xs font-medium uppercase tracking-[2px] text-dc-red">
            Features
          </span>
          <h2 className="text-center font-heading text-3xl font-medium tracking-tight text-white md:text-[40px] md:tracking-[-1px]">
            Everything you need to work smarter
          </h2>
          <p className="text-center text-base text-dc-text-secondary">
            Powerful document intelligence with a beautifully simple interface
          </p>
        </div>

        <div className="grid w-full max-w-[960px] grid-cols-1 gap-6 md:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col gap-4 border border-dc-dark-border p-7"
            >
              <feature.icon className="h-7 w-7 text-dc-red" />
              <h3 className="font-heading text-lg font-semibold text-white">
                {feature.title}
              </h3>
              <p className="text-sm leading-[1.5] text-dc-text-secondary">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
