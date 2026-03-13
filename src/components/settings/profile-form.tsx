"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

interface ProfileFormProps {
  email: string;
  fullName: string;
  userId: string;
}

export function ProfileForm({ email, fullName, userId }: ProfileFormProps) {
  const [name, setName] = useState(fullName);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: name.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (error) throw error;
      toast.success("Profile updated");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-[13px] font-medium text-[#0D0D0D]">
          Email
        </label>
        <input
          id="email"
          value={email}
          disabled
          className="w-full border border-[#E8E8E8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#7A7A7A] cursor-not-allowed"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="full-name" className="text-[13px] font-medium text-[#0D0D0D]">
          Full name
        </label>
        <input
          id="full-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full border border-[#E8E8E8] px-3.5 py-2.5 text-sm text-[#0D0D0D] placeholder:text-[#B0B0B0] focus:outline-none focus:border-[#0D0D0D] transition-colors"
        />
      </div>
      <div>
        <button
          onClick={handleSave}
          disabled={loading || name.trim() === fullName}
          className="inline-flex items-center gap-2 bg-[#E42313] text-white font-heading text-[13px] font-medium px-5 py-2.5 hover:bg-[#C91F10] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Save changes
        </button>
      </div>
    </div>
  );
}
