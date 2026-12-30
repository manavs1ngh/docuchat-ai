import Link from "next/link";
import { Footer } from "@/components/landing/footer";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-dc-border bg-white">
        <nav className="flex h-auto items-center justify-between px-6 py-4 md:px-12">
          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-7 w-7 bg-dc-red" />
            <span className="font-heading text-lg font-semibold text-dc-text">
              DocuChat
            </span>
          </Link>

          {/* Right: Nav + Auth */}
          <div className="flex items-center gap-8">
            {/* Nav Links */}
            <div className="hidden items-center gap-8 md:flex">
              <Link
                href="/#features"
                className="text-sm text-dc-text-secondary transition-colors hover:text-dc-text"
              >
                Features
              </Link>
              <Link
                href="/#pricing"
                className="text-sm text-dc-text-secondary transition-colors hover:text-dc-text"
              >
                Pricing
              </Link>
              <Link
                href="/about"
                className="text-sm text-dc-text-secondary transition-colors hover:text-dc-text"
              >
                About
              </Link>
            </div>

            {/* Auth */}
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="font-heading text-[13px] font-medium text-dc-text transition-colors hover:text-dc-text-secondary"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="bg-dc-red px-5 py-2.5 font-heading text-[13px] font-medium text-white transition-colors hover:bg-dc-red-hover"
              >
                Get Started
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Page content */}
      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  );
}
