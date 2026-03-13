"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function UserMenu() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const initial = email ? email.charAt(0).toUpperCase() : "?";
  const displayName = email?.split("@")[0] || "User";

  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-8 shrink-0 bg-[#0D0D0D] flex items-center justify-center">
          <span className="text-white text-xs font-medium">{initial}</span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#0D0D0D] truncate">
            {displayName}
          </p>
          <p className="text-xs text-[#7A7A7A] truncate">{email ?? ""}</p>
        </div>
      </div>
      <button
        onClick={handleLogout}
        className="shrink-0 p-1 text-[#7A7A7A] hover:text-[#0D0D0D] transition-colors"
        aria-label="Log out"
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );
}
