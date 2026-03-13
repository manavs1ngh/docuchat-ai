import { Skeleton } from "@/components/ui/skeleton";

export default function ChatLoading() {
  return (
    <div className="flex h-full flex-col space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="flex-1 rounded-xl" />
      <Skeleton className="h-20 rounded-xl" />
    </div>
  );
}
