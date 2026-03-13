"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// -- SVG icons for social buttons --
function GoogleIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  const supabase = createClient();

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.user?.identities?.length && data.session) {
      router.push("/dashboard");
    } else {
      setSuccess(true);
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setError("");
    setGoogleLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  async function handleGitHubSignup() {
    setError("");
    setGithubLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setGithubLoading(false);
    }
  }

  // ── Success state ──
  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="flex w-full max-w-[400px] flex-col items-center gap-6 text-center">
          <div className="flex size-10 items-center justify-center bg-[#E42313]">
            <span className="text-[14px] font-bold text-white">D</span>
          </div>
          <h1 className="font-heading text-[24px] font-medium text-[#0D0D0D]">
            Check your email
          </h1>
          <p className="text-[14px] leading-relaxed text-[#7A7A7A]">
            We sent a confirmation link to <strong className="text-[#0D0D0D]">{email}</strong>.
            Click the link to activate your account.
          </p>
          <p className="text-[13px] text-[#7A7A7A]">
            Already confirmed?{" "}
            <Link href="/login" className="text-[#E42313] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* ── Form Side ── */}
      <div className="flex flex-1 items-center justify-center px-[80px] py-[60px]">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center bg-[#E42313]">
              <span className="text-[10px] font-bold text-white">D</span>
            </div>
            <span className="font-heading text-[18px] font-semibold text-[#0D0D0D]">
              DocuChat
            </span>
          </div>

          {/* Header */}
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-[32px] font-medium leading-tight tracking-[-1px] text-[#0D0D0D]">
              Create your account
            </h1>
            <p className="text-[14px] text-[#7A7A7A]">
              Start chatting with your documents in minutes
            </p>
          </div>

          {/* Social buttons */}
          <div className="flex w-[380px] flex-col gap-3">
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={googleLoading}
              className="flex items-center justify-center gap-3 border border-[#E8E8E8] bg-white px-5 py-3 text-[14px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#FAFAFA] disabled:opacity-50"
            >
              {googleLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </button>
            <button
              type="button"
              onClick={handleGitHubSignup}
              disabled={githubLoading}
              className="flex items-center justify-center gap-3 border border-[#E8E8E8] bg-white px-5 py-3 text-[14px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#FAFAFA] disabled:opacity-50"
            >
              {githubLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <GitHubIcon />
              )}
              Continue with GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="flex w-[380px] items-center gap-4">
            <div className="h-px flex-1 bg-[#E8E8E8]" />
            <span className="text-[12px] text-[#B0B0B0]">or</span>
            <div className="h-px flex-1 bg-[#E8E8E8]" />
          </div>

          {/* Form */}
          <form onSubmit={handleSignup} className="flex w-[380px] flex-col gap-4">
            {error && (
              <div className="bg-red-50 px-4 py-3 text-[13px] text-[#E42313]">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="fullName"
                className="text-[13px] font-medium text-[#0D0D0D]"
              >
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                disabled={loading}
                className="border border-[#E8E8E8] px-4 py-3 text-[14px] text-[#0D0D0D] placeholder:text-[#B0B0B0] focus:border-[#0D0D0D] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="email"
                className="text-[13px] font-medium text-[#0D0D0D]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="border border-[#E8E8E8] px-4 py-3 text-[14px] text-[#0D0D0D] placeholder:text-[#B0B0B0] focus:border-[#0D0D0D] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="text-[13px] font-medium text-[#0D0D0D]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading}
                className="border border-[#E8E8E8] px-4 py-3 text-[14px] text-[#0D0D0D] placeholder:text-[#B0B0B0] focus:border-[#0D0D0D] focus:outline-none disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="font-heading mt-2 flex items-center justify-center gap-2 bg-[#E42313] px-7 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#c91f10] disabled:opacity-50"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              Create Account
            </button>
          </form>

          {/* Footer link */}
          <p className="text-[13px] text-[#7A7A7A]">
            Already have an account?{" "}
            <Link href="/login" className="text-[#E42313] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>

      {/* ── Brand Panel ── */}
      <div className="hidden w-[560px] shrink-0 flex-col justify-between bg-[#0D0D0D] px-12 py-[60px] lg:flex">
        {/* Top section */}
        <div className="flex flex-col gap-6">
          <h2 className="font-heading text-[36px] font-medium leading-[1.2] tracking-[-1px] text-white">
            Turn any document into a conversation
          </h2>
          <p className="text-[16px] leading-[1.5] text-[#7A7A7A]">
            Upload PDFs, docs, and more. Ask questions, get summaries,
            and extract insights instantly with AI-powered chat.
          </p>

          {/* Stats row */}
          <div className="mt-4 flex gap-10">
            <div className="flex flex-col gap-1">
              <span className="font-heading text-[28px] font-semibold text-[#E42313]">
                50K+
              </span>
              <span className="text-[12px] text-[#7A7A7A]">Documents processed</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-heading text-[28px] font-semibold text-[#E42313]">
                99.2%
              </span>
              <span className="text-[12px] text-[#7A7A7A]">Accuracy rate</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-heading text-[28px] font-semibold text-[#E42313]">
                2.1s
              </span>
              <span className="text-[12px] text-[#7A7A7A]">Avg. response time</span>
            </div>
          </div>
        </div>

        {/* Testimonial */}
        <div className="flex flex-col gap-4 border border-[#2A2A2A] p-6">
          <p className="text-[14px] leading-[1.6] text-[#AAAAAA]">
            &ldquo;DocuChat transformed how our team handles documentation.
            We went from spending hours searching through files to getting
            instant answers. It&apos;s like having a research assistant that
            never sleeps.&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-[#2A2A2A] text-[12px] font-medium text-[#AAAAAA]">
              SK
            </div>
            <div>
              <p className="text-[13px] font-medium text-white">Sarah Kim</p>
              <p className="text-[12px] text-[#7A7A7A]">Head of Research, TechCorp</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
