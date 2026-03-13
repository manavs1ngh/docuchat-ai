"use client";

import Link from "next/link";
import { Upload } from "lucide-react";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { RecentDocuments } from "@/components/dashboard/recent-documents";
import { RecentConversations } from "@/components/dashboard/recent-conversations";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8 px-6 py-8 md:px-10 md:py-8">
      {/* Top bar */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[28px] font-medium text-[#0D0D0D]" style={{ letterSpacing: "-1px" }}>
            Dashboard
          </h1>
          <p className="text-sm text-[#7A7A7A] mt-1">
            Overview of your documents and conversations
          </p>
        </div>
        <Link
          href="/dashboard/documents"
          className="inline-flex items-center gap-2 bg-[#E42313] text-white px-4 py-2.5 text-sm font-medium hover:bg-[#C91F10] transition-colors shrink-0"
        >
          <Upload className="size-4" />
          Upload Document
        </Link>
      </div>

      {/* Stats */}
      <StatsCards />

      {/* Tables */}
      <div className="flex flex-col gap-8">
        <RecentDocuments />
        <RecentConversations />
      </div>
    </div>
  );
}
