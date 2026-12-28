import Link from "next/link";

export const CONTACT_EMAIL = "hello@manavsingh.in";

const links = [
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "About", href: "/about" },
  { label: "Privacy", href: "/privacy" },
  { label: "Source code", href: "https://github.com/manavs1ngh/docuchat-ai" },
  { label: "Contact", href: `mailto:${CONTACT_EMAIL}` },
];

export function Footer() {
  return (
    <footer className="bg-dc-dark px-8 py-12 lg:px-[120px]">
      <div className="mx-auto flex max-w-[960px] flex-col gap-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="h-5 w-5 bg-dc-red" />
              <span className="font-heading text-sm font-semibold text-white">
                DocuChat
              </span>
            </div>
            <p className="max-w-[280px] text-sm leading-relaxed text-dc-text-muted">
              Ask questions about your documents and see where every answer
              comes from.
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-8 gap-y-3 md:max-w-[360px] md:justify-end">
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-dc-text-muted transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="border-t border-dc-dark-border pt-8 text-sm text-dc-text-muted">
          &copy; {new Date().getFullYear()} DocuChat
        </p>
      </div>
    </footer>
  );
}
