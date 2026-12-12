"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register, isStrongPassword, PASSWORD_RULE } from "@/lib/auth";
import { AuthCard, Field, Alert, SubmitButton } from "../../Components/AuthCard";

export default function FarmerSignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirm: "", shopName: "", shopAddress: "", shopPhone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    if (form.shopName.trim().length < 2) return "Please enter your shop name.";
    if (form.shopAddress.trim().length < 5) return "Please enter your farm or shop address.";
    if (form.shopPhone && !/^\+?[0-9\s-]{7,20}$/.test(form.shopPhone.trim())) return "Please enter a valid phone number.";
    if (form.username.trim().length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(form.username.trim())) return "Username must be 3+ characters: letters, numbers, dots, dashes or underscores.";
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
      const data = await register({
        ...form,
        shop: { name: form.shopName.trim(), address: form.shopAddress.trim(), phone: form.shopPhone.trim() },
      });
      router.push(`/farmer/login?registered=${data?.linked ? "linked" : "1"}&email=${encodeURIComponent(form.email.trim())}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      farmer
      title="Open your farmer shop"
      subtitle="List your produce on Krushi Gowrava and sell directly to customers."
      footer={
        <>
          Already selling with us?{" "}
          <Link href="/farmer/login" className="font-semibold text-leaf-700 hover:underline">Farmer login</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Alert>{error}</Alert>
        <fieldset className="space-y-4 rounded-2xl bg-sand/70 p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-leaf-700">Your shop</legend>
          <Field label="Shop name" id="shopName" value={form.shopName} onChange={onChange} placeholder="e.g. Ravi Natural Farms" required />
          <Field label="Farm / shop address" id="shopAddress" autoComplete="street-address" value={form.shopAddress} onChange={onChange} placeholder="Village, district, state" required />
          <Field label="Phone (optional)" id="shopPhone" type="tel" autoComplete="tel" value={form.shopPhone} onChange={onChange} />
        </fieldset>
        <Field label="Your full name" id="name" autoComplete="name" value={form.name} onChange={onChange} required />
        <Field label="Username" id="username" autoComplete="username" value={form.username} onChange={onChange} required />
        <Field label="Email" id="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required />
        <Field label="Password" id="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} minLength={12} required />
        <p className="-mt-2 text-xs text-ink/55">{PASSWORD_RULE} Already have an account on one of our other apps? Use the same email and password and we&apos;ll link it.</p>
        <Field label="Confirm password" id="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={onChange} required />
        <SubmitButton loading={loading} loadingText="Creating your shop…">Create farmer account</SubmitButton>
      </form>
    </AuthCard>
  );
}
