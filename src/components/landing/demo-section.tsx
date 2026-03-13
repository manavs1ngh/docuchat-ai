import { Check } from "lucide-react";

const tiers = [
  {
    name: "Starter",
    price: "$0",
    period: "/month",
    description: "Perfect for trying out DocuChat with personal projects.",
    features: [
      "5 document uploads",
      "50 questions per month",
      "Gemini Flash model",
      "Basic source citations",
      "Community support",
    ],
    cta: "Get Started Free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "For professionals who need more power and flexibility.",
    badge: "POPULAR",
    features: [
      "Unlimited documents",
      "Unlimited questions",
      "All LLM providers",
      "Advanced RAG pipeline",
      "Priority support",
      "API access",
    ],
    cta: "Start Pro Trial",
    href: "/signup",
    highlighted: true,
  },
  {
    name: "Custom",
    price: "Let's talk",
    period: "",
    description: "For teams with specific needs and enterprise requirements.",
    features: [
      "Everything in Pro",
      "Custom integrations",
      "Dedicated support",
      "SLA guarantee",
      "On-premise option",
      "Custom model training",
    ],
    cta: "Contact Sales",
    href: "/about",
    highlighted: false,
  },
] as const;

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
          Simple, transparent pricing
        </h2>
        <p className="text-center text-base text-dc-text-secondary">
          Start free and scale as you grow. No hidden fees.
        </p>
      </div>

      <div className="grid w-full max-w-[960px] grid-cols-1 gap-6 md:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`flex flex-col gap-6 p-7 ${
              tier.highlighted
                ? "bg-dc-dark text-white"
                : "border border-dc-border"
            }`}
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span
                  className={`font-heading text-sm font-semibold ${
                    tier.highlighted ? "text-white" : "text-dc-text"
                  }`}
                >
                  {tier.name}
                </span>
                {tier.highlighted && (
                  <span className="bg-dc-red px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    POPULAR
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span
                  className={`font-heading text-4xl font-semibold ${
                    tier.highlighted ? "text-white" : "text-dc-text"
                  }`}
                >
                  {tier.price}
                </span>
                {tier.period && (
                  <span
                    className={`text-sm ${
                      tier.highlighted
                        ? "text-dc-text-secondary"
                        : "text-dc-text-secondary"
                    }`}
                  >
                    {tier.period}
                  </span>
                )}
              </div>
              <p
                className={`text-sm ${
                  tier.highlighted
                    ? "text-dc-text-secondary"
                    : "text-dc-text-secondary"
                }`}
              >
                {tier.description}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {tier.features.map((feature) => (
                <div key={feature} className="flex items-center gap-2.5">
                  <Check
                    className={`h-4 w-4 shrink-0 ${
                      tier.highlighted ? "text-dc-red" : "text-dc-red"
                    }`}
                  />
                  <span
                    className={`text-sm ${
                      tier.highlighted
                        ? "text-dc-text-secondary"
                        : "text-dc-text-secondary"
                    }`}
                  >
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            <a
              href={tier.href}
              className={`mt-auto block py-3 text-center font-heading text-sm font-medium transition-colors ${
                tier.highlighted
                  ? "bg-dc-red text-white hover:bg-dc-red-hover"
                  : "border border-dc-border text-dc-text hover:bg-dc-surface"
              }`}
            >
              {tier.cta}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
