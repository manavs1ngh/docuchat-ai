import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const providerConfig: Record<string, { label: string; className: string }> = {
  gemini: {
    label: "Gemini",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  claude: {
    label: "Claude",
    className: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  },
  openai: {
    label: "OpenAI",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
};

interface ProviderBadgeProps {
  provider: string;
}

export function ProviderBadge({ provider }: ProviderBadgeProps) {
  const config = providerConfig[provider] ?? {
    label: provider,
    className: "bg-muted text-muted-foreground",
  };

  return (
    <Badge
      variant="secondary"
      className={cn("text-[10px] font-medium border-0", config.className)}
    >
      {config.label}
    </Badge>
  );
}
