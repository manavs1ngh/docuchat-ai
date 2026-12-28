"use client";

import { useCallback, useEffect, useState } from "react";
import { ProviderSelect } from "@/components/settings/provider-select";
import { ApiKeyForm } from "@/components/settings/api-key-form";

interface Profile {
  id: string;
  email: string;
  full_name: string;
  preferred_provider: string;
}

interface SettingsData {
  profile: Profile;
  configuredProviders: string[];
  sharedProviders: string[];
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed to load settings");
      const json = await res.json();
      setData(json);
    } catch {
      // Silently handle — page will show skeleton then empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  if (loading) {
    return (
      <div className="px-6 py-8 md:px-10">
        <div className="flex flex-col gap-8 max-w-[560px]">
          <div className="flex flex-col gap-2">
            <div className="h-8 w-48 bg-[#FAFAFA] animate-pulse" />
            <div className="h-4 w-72 bg-[#FAFAFA] animate-pulse" />
          </div>
          <div className="h-48 w-full bg-[#FAFAFA] animate-pulse" />
          <div className="h-64 w-full bg-[#FAFAFA] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data?.profile) {
    return (
      <div className="px-6 py-8 md:px-10">
        <h1 className="font-heading text-[28px] font-medium text-[#0D0D0D] tracking-[-1px]">
          Settings
        </h1>
        <p className="text-sm text-[#7A7A7A] mt-1">
          Unable to load settings. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-[28px] font-medium text-[#0D0D0D] tracking-[-1px]">
            Settings
          </h1>
          <p className="text-sm text-[#7A7A7A]">
            Manage your AI providers and API keys
          </p>
        </div>

        {/* Default LLM Provider Section */}
        <div className="flex flex-col gap-3 max-w-[560px]">
          <h2 className="font-heading text-lg font-semibold text-[#0D0D0D]">
            Default LLM Provider
          </h2>
          <ProviderSelect
            currentProvider={data.profile.preferred_provider ?? "gemini"}
            availableProviders={[...data.configuredProviders, ...data.sharedProviders]}
            onProviderChange={(provider) =>
              setData((prev) =>
                prev
                  ? {
                      ...prev,
                      profile: { ...prev.profile, preferred_provider: provider },
                    }
                  : prev
              )
            }
          />
        </div>

        {/* API Keys Section */}
        <div className="flex flex-col gap-3 max-w-[560px]">
          <h2 className="font-heading text-lg font-semibold text-[#0D0D0D]">
            API Keys
          </h2>
          <p className="text-sm text-[#7A7A7A] leading-relaxed">
            Optional. Your key is stored encrypted, and is used instead of the shared one for
            your chats. Daily limits still apply.
          </p>
          <ApiKeyForm
            configuredProviders={data.configuredProviders}
            onUpdate={fetchSettings}
          />
        </div>
      </div>
    </div>
  );
}
