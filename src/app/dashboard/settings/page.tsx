"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Sparkles, Shield } from "lucide-react";
import { ProfileForm } from "@/components/settings/profile-form";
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
      <div className="space-y-6 max-w-2xl">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data?.profile) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Unable to load settings. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and preferences
        </p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Profile</CardTitle>
          </div>
          <CardDescription>Your personal information</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            email={data.profile.email}
            fullName={data.profile.full_name ?? ""}
            userId={data.profile.id}
          />
        </CardContent>
      </Card>

      <Separator />

      {/* LLM Provider Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-muted-foreground" />
            <CardTitle>LLM Provider</CardTitle>
          </div>
          <CardDescription>
            Choose your default AI provider for conversations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProviderSelect
            currentProvider={data.profile.preferred_provider ?? "gemini"}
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
        </CardContent>
      </Card>

      <Separator />

      {/* API Keys Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <CardTitle>API Keys</CardTitle>
          </div>
          <CardDescription>
            Manage your API keys for each provider. Keys are encrypted at rest.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ApiKeyForm
            configuredProviders={data.configuredProviders}
            onUpdate={fetchSettings}
          />
        </CardContent>
      </Card>
    </div>
  );
}
