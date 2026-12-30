import { CONTACT_EMAIL } from "@/components/landing/footer";

const sections = [
  {
    title: "1. What We Store",
    body: "Your name and email address, the files you upload, the text taken from them, your questions and the answers, and how many files and questions you use each day. If you add your own AI API keys, they are encrypted with AES-256 before they are saved.",
  },
  {
    title: "2. Who Can See It",
    body: "Your files, chats and keys are tied to your account. Database rules (Supabase Row Level Security) stop other users from reading them. The person who runs DocuChat can access the database to keep it working.",
  },
  {
    title: "3. AI Services We Send Text To",
    body: "Jina AI receives the text of your documents and your questions, to make them searchable. The AI provider you choose (Google Gemini, Anthropic Claude or OpenAI) receives your question, the recent messages in that chat and the passages that match it. Images you upload are sent to Google Gemini, which reads the text in them. Each provider handles that text under its own privacy policy. On the free Gemini plan, Google may use it to improve its products, so please do not upload confidential documents.",
  },
  {
    title: "4. Deleting Your Data",
    body: "When you delete a document, the file and its searchable text are removed straight away. Chats you had about it, including the passages they quote, stay until you delete them. To delete your whole account, write to us.",
  },
  {
    title: "5. Contact Us",
    body: `Questions about this policy? Write to ${CONTACT_EMAIL}.`,
  },
];

export default function PrivacyPage() {
  return (
    <>
      {/* Title Area */}
      <section className="flex flex-col items-center gap-2 px-8 pb-10 pt-[60px] lg:px-[120px]">
        <h1 className="font-heading text-[40px] font-medium tracking-[-1px] text-dc-text">
          Privacy Policy
        </h1>
        <p className="text-sm text-dc-text-secondary">
          Last updated: December 28, 2026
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
    </>
  );
}
