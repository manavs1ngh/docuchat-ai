import {
  Upload,
  MessageSquare,
  Sparkles,
  FileText,
  BarChart3,
  Shield,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Upload,
    title: "Multi-Format Upload",
    description: "Support for PDF, DOCX, TXT, and images with OCR",
  },
  {
    icon: MessageSquare,
    title: "AI-Powered Q&A",
    description:
      "Ask questions and get accurate answers from your documents",
  },
  {
    icon: Sparkles,
    title: "Multiple LLM Providers",
    description: "Choose between Gemini, Claude, or OpenAI",
  },
  {
    icon: FileText,
    title: "Source Citations",
    description:
      "Every answer includes references to the original document",
  },
  {
    icon: BarChart3,
    title: "Usage Tracking",
    description: "Monitor your usage with built-in analytics",
  },
  {
    icon: Shield,
    title: "Secure Storage",
    description: "Your documents are encrypted and private",
  },
] as const;

export function FeaturesSection() {
  return (
    <section className="px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything You Need
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Powerful features to make document interaction effortless
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="transition-shadow hover:shadow-md"
            >
              <CardContent className="pt-2">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="size-5 text-primary" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
