"use client";

import { useState } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

const providerDetails = [
  { id: "gemini", label: "Gemini API Key", placeholder: "AIza...", mask: "AIza...........r43" },
  { id: "claude", label: "Claude API Key", placeholder: "sk-ant-...", mask: "sk-ant-.......k92" },
  { id: "openai", label: "OpenAI API Key", placeholder: "sk-...", mask: "sk-..........p71" },
];

interface ApiKeyFormProps {
  configuredProviders: string[];
  onUpdate: () => void;
}

export function ApiKeyForm({ configuredProviders, onUpdate }: ApiKeyFormProps) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  async function handleSaveAll() {
    const toSave = Object.entries(keys).filter(([, v]) => v.trim());
    if (toSave.length === 0) {
      toast.error("No keys to save");
      return;
    }

    for (const [provider, key] of toSave) {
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
        toast.success(`${provider} API key saved`);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to save API key"
        );
      } finally {
        setLoading((prev) => ({ ...prev, [provider]: false }));
      }
    }
    onUpdate();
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

  const hasAnyKey = Object.values(keys).some((v) => v.trim());
  const isAnySaving = Object.entries(loading).some(
    ([k, v]) => v && !k.startsWith("del-")
  );

  return (
    <div className="flex flex-col gap-4">
      {providerDetails.map((p) => {
        const isConfigured = configuredProviders.includes(p.id);
        const isDeleting = loading[`del-${p.id}`] ?? false;
        return (
          <div key={p.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`key-${p.id}`}
                className="text-[13px] font-medium text-[#0D0D0D]"
              >
                {p.label}
              </label>
              {isConfigured && (
                <button
                  onClick={() => handleDelete(p.id)}
                  disabled={isDeleting}
                  className="flex items-center gap-1 text-[12px] text-[#7A7A7A] hover:text-[#E42313] transition-colors"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  Remove
                </button>
              )}
            </div>
            <input
              id={`key-${p.id}`}
              type="password"
              placeholder={isConfigured ? p.mask : p.placeholder}
              value={keys[p.id] ?? ""}
              onChange={(e) =>
                setKeys((prev) => ({ ...prev, [p.id]: e.target.value }))
              }
              className="w-full border border-[#E8E8E8] px-3.5 py-2.5 text-sm font-mono text-[#0D0D0D] placeholder:text-[#B0B0B0] focus:outline-none focus:border-[#0D0D0D] transition-colors"
            />
          </div>
        );
      })}

      <div className="pt-2">
        <button
          onClick={handleSaveAll}
          disabled={!hasAnyKey || isAnySaving}
          className="inline-flex items-center gap-2 bg-[#E42313] text-white font-heading text-[13px] font-medium px-5 py-2.5 hover:bg-[#C91F10] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnySaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </button>
      </div>
    </div>
  );
}
