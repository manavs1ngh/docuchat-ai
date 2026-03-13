"use client";

import { MobileSidebar } from "@/components/layout/mobile-sidebar";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center border-b border-[#E8E8E8] bg-white px-4 md:hidden">
      <MobileSidebar />
    </header>
  );
}
