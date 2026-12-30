"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  History,
  Settings,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SidebarNavItem } from "@/components/layout/sidebar-nav-item";

interface SidebarProps {
  onNavigate?: () => void;
}

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/documents", icon: FileText, label: "Documents" },
  {
    href: "/dashboard/chat",
    icon: MessageSquare,
    label: "Chat",
    activeClassName: "bg-[#E42313] text-white",
  },
  { href: "/dashboard/conversations", icon: History, label: "Conversations" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export function Sidebar({ onNavigate }: SidebarProps) {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
      setFullName(data.user?.user_metadata?.full_name ?? null);
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const displayName = fullName || email?.split("@")[0] || "User";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex h-full w-full flex-col justify-between bg-white border-r border-[#E8E8E8] px-5 py-6">
      {/* Top section */}
      <div className="flex flex-col gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="size-7 bg-[#E42313] flex items-center justify-center">
            <span className="text-white text-xs font-bold">D</span>
          </div>
          <span className="font-heading text-lg font-semibold text-[#0D0D0D]">
            DocuChat
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <SidebarNavItem
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              activeClassName={item.activeClassName}
              onClick={onNavigate}
            />
          ))}
        </nav>
      </div>

      {/* Bottom section - user */}
      <div className="flex flex-col gap-3">
        <div className="h-px bg-[#E8E8E8]" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            {/* Avatar circle */}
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
      </div>
    </div>
  );
}
