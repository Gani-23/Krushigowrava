"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Leaf } from "lucide-react";

export function AuthCard({ title, subtitle, children, footer, farmer = false }) {
  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src={farmer ? "/images/Association.png" : "/images/Farm.jpg"} alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-950/90 via-leaf-950/40 to-leaf-950/20" />
        <Link href="/" className="absolute left-10 top-10 flex items-center gap-3">
          <Image src="/images/krushi.png" alt="" width={96} height={96} className="h-12 w-12 rounded-full bg-white p-0.5" />
          <span className="font-display text-2xl font-semibold text-white">Krushi Gowrava</span>
        </Link>
        <div className="absolute inset-x-10 bottom-12 text-white">
          <Leaf className="text-turmeric-300" />
          {farmer ? (
            <>
              <p className="mt-4 max-w-md font-display text-4xl leading-tight">Sell your harvest directly to families.</p>
              <p className="mt-3 max-w-md text-white/75">Open a shop, list your produce and manage stock from your phone. No middlemen.</p>
            </>
          ) : (
            <>
              <p className="mt-4 max-w-md font-display text-4xl leading-tight">Harvested by nature, delivered to you.</p>
              <p className="mt-3 max-w-md text-white/75">Cold-pressed oils, raw honey and chemical-free produce, straight from the farm.</p>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Link href="/" className="flex items-center gap-3 lg:hidden">
          <Image src="/images/krushi.png" alt="" width={96} height={96} className="h-10 w-10 rounded-full bg-white p-0.5 shadow-sm" />
          <span className="font-display text-xl font-semibold">Krushi Gowrava</span>
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="m-auto w-full max-w-md py-10"
        >
          <h1 className="text-4xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-3 text-ink/60">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-ink/60">{footer}</div>}
        </motion.div>
        <Link href="/store" className="text-center text-sm text-ink/50 hover:text-ink">← Continue shopping without an account</Link>
      </div>
    </main>
  );
}

export function Field({ label, id, type = "text", ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      <input id={id} name={id} type={type} className="input" {...props} />
    </div>
  );
}

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  const styles = kind === "error" ? "bg-clay-500/10 text-clay-600" : "bg-leaf-100 text-leaf-800";
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${styles}`}>
      {children}
    </p>
  );
}

export function SubmitButton({ loading, children, loadingText }) {
  return (
    <button type="submit" disabled={loading} className="btn btn-primary w-full py-3.5 text-base">
      {loading ? loadingText : children}
    </button>
  );
}
