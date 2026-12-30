import Link from "next/link";
import { Check } from "lucide-react";
import { LIMITS } from "@/types";

const { free } = LIMITS;

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "/month",
    description: "Everything DocuChat does today.",
    features: [
      `${free.documents_per_day} uploads a day, ${free.total_documents} documents in total`,
      `${free.messages_per_day} questions a day`,
      "Gemini, Claude and OpenAI",
      "Answers with sources and page numbers",
      "Works with your own API keys",
    ],
    available: true,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "For professionals who need more room.",
    features: ["Unlimited documents", "Unlimited questions", "Priority support", "API access"],
    available: false,
  },
  {
    name: "Custom",
    price: "Let's talk",
    period: "",
    description: "For teams with specific needs.",
    features: ["Everything in Pro", "Custom integrations", "Dedicated support", "On-premise option"],
    available: false,
  },
];

export function DemoSection() {
  return (
    <section
      id="pricing"
      className="flex flex-col items-center gap-12 px-8 py-20 lg:px-[120px]"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="font-heading text-xs font-medium uppercase tracking-[2px] text-dc-red">
          Pricing
        </span>
        <h2 className="text-center font-heading text-3xl font-medium tracking-tight text-dc-text md:text-[40px] md:tracking-[-1px]">
          Free to use today
        </h2>
        <p className="text-center text-base text-dc-text-secondary">
          The free plan is live. The paid plans are ideas we have not built yet.
        </p>
      </div>

      <div className="grid w-full max-w-[960px] grid-cols-1 gap-6 md:grid-cols-3">
        {tiers.map((tier) => (
          <div key={tier.name} className="flex flex-col gap-6 border border-dc-border p-7">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="font-heading text-sm font-semibold text-dc-text">{tier.name}</span>
                {!tier.available && (
                  <span className="bg-dc-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-dc-text-secondary">
                    Planned
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-4xl font-semibold text-dc-text">{tier.price}</span>
                {tier.period && <span className="text-sm text-dc-text-secondary">{tier.period}</span>}
              </div>
              <p className="text-sm text-dc-text-secondary">{tier.description}</p>
            </div>

            <div className="flex flex-col gap-3">
              {tier.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-dc-red" />
                  <span className="text-sm text-dc-text-secondary">{feature}</span>
                </div>
              ))}
            </div>

            {tier.available ? (
              <Link
                href="/signup"
                className="mt-auto block bg-dc-red py-3 text-center font-heading text-sm font-medium text-white transition-colors hover:bg-dc-red-hover"
              >
                Get Started Free
              </Link>
            ) : (
              <span className="mt-auto block border border-dc-border py-3 text-center font-heading text-sm font-medium text-dc-text-secondary">
                Not available yet
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
