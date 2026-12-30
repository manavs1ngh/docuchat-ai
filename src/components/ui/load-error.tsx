import { Button } from "@/components/ui/button";

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 border border-dashed border-dc-border px-5 py-8 text-center text-sm text-dc-text-secondary"
    >
      <p>Could not load your {what}.</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
