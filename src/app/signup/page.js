"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "@/lib/auth";
import { AuthCard, Field, Alert, SubmitButton } from "../Components/AuthCard";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    if (form.username.trim().length < 3) return "Username must be at least 3 characters.";
    if (!/^[a-zA-Z0-9_.-]+$/.test(form.username.trim())) return "Username can only use letters, numbers, dots, dashes and underscores.";
    if (form.password.length < 8) return "Password must be at least 8 characters.";
    if (form.password !== form.confirm) return "Passwords don't match.";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setError("");
    setLoading(true);
    try {
      await register(form);
      router.push(`/login?registered=1&email=${encodeURIComponent(form.email.trim())}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Krushi Gowrava for naturally farmed products."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Alert>{error}</Alert>
        <Field label="Full name" id="name" autoComplete="name" value={form.name} onChange={onChange} required />
        <Field label="Username" id="username" autoComplete="username" value={form.username} onChange={onChange} required />
        <Field label="Email" id="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required />
        <Field label="Password" id="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} minLength={8} required />
        <Field label="Confirm password" id="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={onChange} required />
        <SubmitButton loading={loading} loadingText="Creating account…">Sign up</SubmitButton>
      </form>
    </AuthCard>
  );
}
