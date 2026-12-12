"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { login, safeRedirect, useSession } from "@/lib/auth";
import { AuthCard, Field, Alert, SubmitButton } from "../Components/AuthCard";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const session = useSession();
  const [form, setForm] = useState({ email: params.get("email") || "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const justRegistered = params.get("registered") === "1";
  const next = () => safeRedirect(params.get("next"));

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { redirect } = await login(form);
      router.push(safeRedirect(params.get("next") || redirect));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (session) {
    return (
      <AuthCard title={`You're signed in as ${session.username}`}>
        <button
          onClick={() => router.push(next())}
          className="w-full py-2.5 rounded-lg font-medium text-white bg-emerald-700 hover:bg-emerald-800"
        >
          Continue to the store
        </button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to rate products and check out faster."
      footer={
        <>
          Don't have an account?{" "}
          <Link href="/signup" className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {justRegistered && <Alert kind="success">Account created. Log in to continue.</Alert>}
        <Alert>{error}</Alert>
        <Field label="Email" id="email" type="email" autoComplete="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
        <Field label="Password" id="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} placeholder="Your password" required />
        <SubmitButton loading={loading} loadingText="Logging in…">Log in</SubmitButton>
      </form>
    </AuthCard>
  );
}
