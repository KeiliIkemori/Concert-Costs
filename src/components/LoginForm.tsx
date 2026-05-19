"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FormRow } from "./FormRow";
import { ThemeSelector } from "./ThemeSelector";

export function LoginForm() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      setLoading(false);
      if (error) {
        setMessage({ type: "err", text: error.message });
        return;
      }
      setMessage({
        type: "ok",
        text: "Account created! Check your email if confirmation is required, then log in.",
      });
      setMode("login");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setMessage({ type: "err", text: error.message });
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <section className="hero min-h-[38vh] bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/30">
        <div className="hero-content text-center py-12">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-3">
              Concert Cost Tracker
            </h1>
            <p className="text-lg opacity-90">
              Remember every show, every dollar, and how much fun you had — all
              in one place.
            </p>
          </div>
        </div>
      </section>

      <div className="flex-1 flex items-start justify-center px-4 -mt-16 pb-12">
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
          <div className="card-body gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="card-title">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h2>
              <ThemeSelector className="max-w-[10rem]" />
            </div>
            <p className="text-sm text-base-content/70">
              {mode === "login"
                ? "Log in to see your concerts and dashboard."
                : "Sign up with email and a password you will remember."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormRow label="Email" htmlFor="email" required>
                <input
                  id="email"
                  type="email"
                  className="input input-bordered w-full"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </FormRow>
              <FormRow label="Password" htmlFor="password" required hint="At least 6 characters">
                <input
                  id="password"
                  type="password"
                  className="input input-bordered w-full"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  minLength={6}
                  required
                />
              </FormRow>

              {message && (
                <div
                  role="alert"
                  className={`alert text-sm ${message.type === "ok" ? "alert-success" : "alert-error"}`}
                >
                  <span>{message.text}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : mode === "login" ? (
                  "Log in"
                ) : (
                  "Sign up"
                )}
              </button>
            </form>

            <p className="text-center text-sm">
              {mode === "login" ? (
                <>
                  New here?{" "}
                  <button
                    type="button"
                    className="link link-primary"
                    onClick={() => {
                      setMode("signup");
                      setMessage(null);
                    }}
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="link link-primary"
                    onClick={() => {
                      setMode("login");
                      setMessage(null);
                    }}
                  >
                    Log in
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
