"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register, isStrongPassword, PASSWORD_RULE } from "@/lib/auth";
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
    if (!isStrongPassword(form.password)) return `Password: ${PASSWORD_RULE}`;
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
      const data = await register(form);
      router.push(`/login?registered=${data?.linked ? "linked" : "1"}&email=${encodeURIComponent(form.email.trim())}`);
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
          Want to sell your produce?{" "}
          <Link href="/farmer/signup" className="font-semibold text-leaf-700 hover:underline">
            Open a farmer shop
          </Link>
          <br />
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-leaf-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Alert>{error}</Alert>
        <Field label="Full name" id="name" autoComplete="name" value={form.name} onChange={onChange} required />
        <Field label="Username" id="username" autoComplete="username" value={form.username} onChange={onChange} required />
        <Field label="Email" id="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required />
        <Field label="Password" id="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} minLength={12} required aria-describedby="pw-rule" />
        <p id="pw-rule" className="-mt-2 text-xs text-ink/55">{PASSWORD_RULE} Already have an account on one of our other apps? Use the same email and password and we&apos;ll link it.</p>
        <Field label="Confirm password" id="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={onChange} required />
        <SubmitButton loading={loading} loadingText="Creating account…">Sign up</SubmitButton>
      </form>
    </AuthCard>
  );
}
