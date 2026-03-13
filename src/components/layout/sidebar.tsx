"use client";

import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  MessageSquarePlus,
  MessagesSquare,
  Settings,
  LogOut,
  MessageCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SidebarNavItem } from "@/components/layout/sidebar-nav-item";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useUsage } from "@/hooks/use-usage";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onNavigate?: () => void;
}

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/documents", icon: FileText, label: "Documents" },
  { href: "/dashboard/chat", icon: MessageSquarePlus, label: "New Chat" },
  { href: "/dashboard/conversations", icon: MessagesSquare, label: "Conversations" },
];

const bottomNavItems = [
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

function usageColor(used: number, limit: number) {
  const pct = limit > 0 ? used / limit : 0;
  if (pct >= 1) return "text-red-600 dark:text-red-400";
  if (pct >= 0.8) return "text-yellow-600 dark:text-yellow-400";
  return "";
}

function usageBarColor(used: number, limit: number) {
  const pct = limit > 0 ? used / limit : 0;
  if (pct >= 1) return "bg-red-500";
  if (pct >= 0.8) return "bg-yellow-500";
  return "bg-primary";
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const router = useRouter();
  const { usage, loading } = useUsage();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const msgUsed = usage?.messages.used ?? 0;
  const msgLimit = usage?.messages.limit ?? 50;
  const docUsed = usage?.documentsToday.used ?? 0;
  const docLimit = usage?.documentsToday.limit ?? 5;

  const msgPct = msgLimit > 0 ? Math.min(100, (msgUsed / msgLimit) * 100) : 0;
  const docPct = docLimit > 0 ? Math.min(100, (docUsed / docLimit) * 100) : 0;

  return (
    <div className="flex h-full flex-col bg-card border-r">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5">
        <MessageCircle className="size-6 text-primary" />
        <span className="text-lg font-bold tracking-tight">DocuChat AI</span>
      </div>

      <Separator />

      {/* Main navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <SidebarNavItem key={item.href} {...item} onClick={onNavigate} />
        ))}

        <Separator className="my-3" />

        {bottomNavItems.map((item) => (
          <SidebarNavItem key={item.href} {...item} onClick={onNavigate} />
        ))}
      </nav>

      {/* Usage display */}
      <div className="px-4 py-3 border-t">
        <p className="text-xs font-medium text-muted-foreground mb-1">Usage</p>
        {loading ? (
          <div className="space-y-1">
            <div className="h-3 rounded bg-muted animate-pulse" />
            <div className="h-1.5 rounded-full bg-muted" />
            <div className="h-3 rounded bg-muted animate-pulse" />
            <div className="h-1.5 rounded-full bg-muted" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Messages</span>
              <span className={cn("font-medium", usageColor(msgUsed, msgLimit))}>
                {msgUsed} / {msgLimit}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  usageBarColor(msgUsed, msgLimit)
                )}
                style={{ width: `${msgPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Docs today</span>
              <span className={cn("font-medium", usageColor(docUsed, docLimit))}>
                {docUsed} / {docLimit}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  usageBarColor(docUsed, docLimit)
                )}
                style={{ width: `${docPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="px-3 py-3 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-muted-foreground"
          onClick={handleLogout}
        >
          <LogOut className="size-4" />
          <span className="text-sm">Log out</span>
        </Button>
      </div>
    </div>
  );
}
