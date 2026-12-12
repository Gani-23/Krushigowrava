"use client";

import { motion } from "framer-motion";
import Navbar from "./Navbar";

export function AuthCard({ title, subtitle, children, footer }) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white dark:from-gray-950 dark:to-black px-4 pt-28 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl ring-1 ring-black/5 dark:ring-white/10 p-8"
        >
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white text-center">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-center text-gray-500 dark:text-gray-400">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-sm text-center text-gray-600 dark:text-gray-400">{footer}</div>}
        </motion.div>
      </main>
    </>
  );
}

export function Field({ label, id, type = "text", ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        className="block w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
        {...props}
      />
    </div>
  );
}

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  const styles =
    kind === "error"
      ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300";
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-lg px-4 py-2.5 text-sm ${styles}`}>
      {children}
    </p>
  );
}

export function SubmitButton({ loading, children, loadingText }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full py-2.5 rounded-lg font-medium text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
    >
      {loading ? loadingText : children}
    </button>
  );
}
