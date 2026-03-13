import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function TechStackSection() {
  return (
    <section className="flex flex-col items-center gap-6 bg-dc-surface px-8 py-20 lg:px-[120px]">
      <h2 className="max-w-[700px] text-center font-heading text-3xl font-medium tracking-tight text-dc-text md:text-[40px] md:leading-[1.2] md:tracking-[-1px]">
        Ready to chat with your documents?
      </h2>
      <p className="max-w-[560px] text-center text-base text-dc-text-secondary">
        Join thousands of professionals who save hours every week by letting AI
        read their documents for them.
      </p>
      <Link
        href="/signup"
        className="mt-2 flex items-center gap-2 bg-dc-red px-7 py-3.5 font-heading text-[15px] font-medium text-white transition-colors hover:bg-dc-red-hover"
      >
        Get Started Free
        <ArrowRight className="h-4 w-4" />
      </Link>
      <p className="text-sm text-dc-text-muted">
        No credit card required. Free plan available.
      </p>
    </section>
  );
}
