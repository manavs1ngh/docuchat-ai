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

export function Sidebar({ onNavigate }: SidebarProps) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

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
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Messages</span>
            <span className="font-medium">0 / 50</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div className="h-full w-0 rounded-full bg-primary transition-all" />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Docs today</span>
            <span className="font-medium">0 / 5</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div className="h-full w-0 rounded-full bg-primary transition-all" />
          </div>
        </div>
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
