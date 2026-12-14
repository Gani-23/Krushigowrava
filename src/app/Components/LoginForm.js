"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { login, logout, safeRedirect, useSession, isFarmer } from "@/lib/auth";
import { AuthCard, Field, Alert, SubmitButton } from "./AuthCard";

// Shared by the customer login (/login) and the farmer login (/farmer/login).
export default function LoginPanel(props) {
  return (
    <Suspense fallback={null}>
      <LoginForm {...props} />
    </Suspense>
  );
}

function LoginForm({ farmer = false }) {
  const router = useRouter();
  const params = useSearchParams();
  const session = useSession();
  const [form, setForm] = useState({ email: params.get("email") || "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const justRegistered = params.get("registered") === "1";
  const justLinked = params.get("registered") === "linked";
  const expired = params.get("expired") === "1";
  const fallback = farmer ? "/farmer" : "/store";
  const destination = (s) => safeRedirect(params.get("next"), isFarmer(s) && !params.get("next") ? "/farmer" : fallback);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { session: s } = await login(form);
      if (farmer && !isFarmer(s)) {
        logout();
        setError("This is a customer account. Create a farmer shop to start selling.");
        return;
      }
      router.push(destination(s));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (session) {
    return (
      <AuthCard title={`You're signed in as ${session.username}`}>
        <button onClick={() => router.push(destination(session))} className="btn btn-primary w-full py-3.5 text-base">
          {isFarmer(session) ? "Go to your shop dashboard" : "Continue to the store"}
        </button>
        <button onClick={logout} className="btn btn-outline mt-3 w-full">Log out</button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={farmer ? "Farmer login" : "Welcome back"}
      subtitle={farmer ? "Manage your shop, products and stock." : "Log in to rate products and check out faster."}
      farmer={farmer}
      footer={
        farmer ? (
          <>
            New to Krushi Gowrava?{" "}
            <Link href="/farmer/signup" className="font-semibold text-leaf-700 hover:underline">Open your farmer shop</Link>
            <br />
            Shopping instead? <Link href="/login" className="font-semibold text-leaf-700 hover:underline">Customer login</Link>
          </>
        ) : (
          <>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-leaf-700 hover:underline">Sign up</Link>
            <br />
            Are you a farmer? <Link href="/farmer/login" className="font-semibold text-leaf-700 hover:underline">Farmer login</Link>
          </>
        )
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {justRegistered && <Alert kind="success">{farmer ? "Shop created. Log in to add your products. Customers will see them once Krushi Gowrava approves your shop." : "Account created. Log in to continue."}</Alert>}
        {justLinked && <Alert kind="success">You already had an account from another app, so we added Krushi Gowrava to it. Log in with that email and password.{farmer ? " Customers will see your products once Krushi Gowrava approves your shop." : ""}</Alert>}
        {expired && <Alert>Your session expired. Please log in again.</Alert>}
        <Alert>{error}</Alert>
        <Field label="Email" id="email" type="email" autoComplete="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
        <Field label="Password" id="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} placeholder="Your password" required />
        <SubmitButton loading={loading} loadingText="Logging in…">Log in</SubmitButton>
      </form>
    </AuthCard>
  );
}
