"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Key, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

const providerDetails = [
  { id: "gemini", label: "Google Gemini", placeholder: "AIza..." },
  { id: "claude", label: "Anthropic Claude", placeholder: "sk-ant-..." },
  { id: "openai", label: "OpenAI", placeholder: "sk-..." },
];

interface ApiKeyFormProps {
  configuredProviders: string[];
  onUpdate: () => void;
}

export function ApiKeyForm({ configuredProviders, onUpdate }: ApiKeyFormProps) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  async function handleSave(provider: string) {
    const key = keys[provider]?.trim();
    if (!key) {
      toast.error("Please enter an API key");
      return;
    }
    setLoading((prev) => ({ ...prev, [provider]: true }));
    try {
      const res = await fetch("/api/settings/api-key", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, key }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save key");
      }
      setKeys((prev) => ({ ...prev, [provider]: "" }));
      onUpdate();
      toast.success(`${provider} API key saved`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save API key"
      );
    } finally {
      setLoading((prev) => ({ ...prev, [provider]: false }));
    }
  }

  async function handleDelete(provider: string) {
    setLoading((prev) => ({ ...prev, [`del-${provider}`]: true }));
    try {
      const res = await fetch("/api/settings/api-key", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete key");
      }
      onUpdate();
      toast.success(`${provider} API key removed`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete API key"
      );
    } finally {
      setLoading((prev) => ({ ...prev, [`del-${provider}`]: false }));
    }
  }

  return (
    <div className="space-y-4">
      {providerDetails.map((p) => {
        const isConfigured = configuredProviders.includes(p.id);
        const isSaving = loading[p.id] ?? false;
        const isDeleting = loading[`del-${p.id}`] ?? false;
        return (
          <div
            key={p.id}
            className="rounded-lg border p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-sm">{p.label}</span>
              </div>
              <Badge
                variant={isConfigured ? "default" : "secondary"}
                className={
                  isConfigured
                    ? "bg-green-100 text-green-700 border-0 dark:bg-green-900/30 dark:text-green-400"
                    : ""
                }
              >
                {isConfigured ? "Key configured" : "No key"}
              </Badge>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor={`key-${p.id}`} className="sr-only">
                  {p.label} API Key
                </Label>
                <Input
                  id={`key-${p.id}`}
                  type="password"
                  placeholder={p.placeholder}
                  value={keys[p.id] ?? ""}
                  onChange={(e) =>
                    setKeys((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                />
              </div>
              <Button
                onClick={() => handleSave(p.id)}
                disabled={isSaving || !keys[p.id]?.trim()}
                size="default"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save"
                )}
              </Button>
              {isConfigured && (
                <Button
                  variant="destructive"
                  size="default"
                  onClick={() => handleDelete(p.id)}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
