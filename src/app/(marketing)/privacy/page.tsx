import Link from "next/link";

const sections = [
  {
    title: "1. Information We Collect",
    body: "We collect information you provide directly to us, including your name, email address, and documents you upload to the platform. When you use DocuChat, we process your documents to create vector embeddings for our RAG pipeline. These embeddings are stored securely in our database and are only accessible to you.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use the information we collect to provide, maintain, and improve our services. Your documents are processed solely to enable the AI chat functionality. We do not use your document content to train AI models or share it with third parties. API keys you provide are encrypted at rest using AES-256 encryption.",
  },
  {
    title: "3. Data Security",
    body: "We implement industry-standard security measures including Supabase Row Level Security (RLS), encrypted API key storage, and secure file handling. All data is transmitted over HTTPS. Documents are stored in isolated Supabase Storage buckets with per-user access controls.",
  },
  {
    title: "4. Data Retention & Deletion",
    body: "You can delete your documents and account at any time. When you delete a document, all associated data including text chunks and vector embeddings are permanently removed from our systems within 30 days. Account deletion removes all personal data, documents, and chat history.",
  },
  {
    title: "5. Third-Party Services",
    body: "DocuChat integrates with third-party AI providers (Google Gemini, Anthropic Claude, OpenAI) to process your queries. When you send a message, relevant document chunks are sent to your selected provider to generate a response. We recommend reviewing each provider\u2019s privacy policy. No document data is shared by these providers beyond the scope of individual API requests.",
  },
  {
    title: "6. Contact Us",
    body: "If you have any questions about this Privacy Policy, please contact us at privacy@docuchat.ai.",
  },
] as const;

export default function PrivacyPage() {
  return (
    <>
      {/* Title Area */}
      <section className="flex flex-col items-center gap-2 px-8 pb-10 pt-[60px] lg:px-[120px]">
        <h1 className="font-heading text-[40px] font-medium tracking-[-1px] text-dc-text">
          Privacy Policy
        </h1>
        <p className="text-sm text-dc-text-secondary">
          Last updated: March 1, 2026
        </p>
      </section>

      {/* Content */}
      <section className="mx-auto flex max-w-[720px] flex-col gap-8 px-8 pb-20 lg:px-[120px]">
        {sections.map(({ title, body }) => (
          <div key={title} className="flex flex-col gap-3">
            <h2 className="font-heading text-lg font-semibold text-dc-text">
              {title}
            </h2>
            <p className="text-sm leading-[1.6] text-dc-text-secondary">
              {body}
            </p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="flex flex-col items-center justify-between gap-4 border-t border-dc-border bg-dc-surface px-8 py-6 sm:flex-row lg:px-[120px]">
        <span className="text-xs text-dc-text-muted">
          2026 DocuChat. All rights reserved.
        </span>
        <div className="flex items-center gap-6">
          <Link
            href="/privacy"
            className="text-xs font-medium text-dc-red"
          >
            Privacy
          </Link>
          <a
            href="#"
            className="text-xs text-dc-text-secondary transition-colors hover:text-dc-text"
          >
            Terms
          </a>
          <a
            href="#"
            className="text-xs text-dc-text-secondary transition-colors hover:text-dc-text"
          >
            Contact
          </a>
        </div>
      </footer>
    </>
  );
}
