"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, LogOut, ShoppingBag, User, Tractor } from "lucide-react";
import { useSession, logout, isFarmer } from "@/lib/auth";

const LINKS = [
  { href: "/store", label: "Shop" },
  { href: "/about", label: "Our story" },
  { href: "/services", label: "What we do" },
  { href: "/location", label: "Visit" },
  { href: "/contact", label: "Contact" },
];

// `overlay` makes the bar transparent with light text until the page scrolls,
// for pages that open with a full-bleed photo or video.
const Navbar = ({ overlay = false }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const light = overlay && !scrolled && !open;

  const onLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        light ? "bg-transparent" : "bg-paper/85 backdrop-blur-md shadow-[0_1px_0_rgba(29,42,31,0.08)]"
      }`}
    >
      <nav className="container-x flex h-18 items-center justify-between py-3" aria-label="Main">
        <Link href="/" className="flex items-center gap-3" aria-label="Krushi Gowrava home">
          <Image src="/images/krushi.png" alt="" width={96} height={96} priority className="h-11 w-11 rounded-full bg-white p-0.5 shadow-sm" />
          <span className={`font-display text-xl font-semibold leading-none max-[440px]:hidden ${light ? "text-white" : "text-ink"}`}>
            Krushi Gowrava
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const active = pathname?.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  light
                    ? active ? "bg-white/15 text-white" : "text-white/85 hover:text-white hover:bg-white/10"
                    : active ? "bg-leaf-100 text-leaf-800" : "text-ink/70 hover:text-ink hover:bg-ink/5"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {session && isFarmer(session) && (
            <Link href="/farmer" className={`flex items-center gap-1.5 text-sm font-medium ${light ? "text-white/90 hover:text-white" : "text-leaf-700 hover:text-leaf-800"}`}>
              <Tractor size={16} /> My shop
            </Link>
          )}
          {session ? (
            <>
              <span className={`flex items-center gap-2 text-sm ${light ? "text-white/90" : "text-ink/70"}`}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-turmeric-400 text-sm font-semibold text-ink">
                  {session.username.charAt(0).toUpperCase()}
                </span>
                {session.username}
              </span>
              <button onClick={onLogout} className={`rounded-full p-2 ${light ? "text-white/80 hover:bg-white/10" : "text-ink/60 hover:bg-ink/5"}`} aria-label="Log out" title="Log out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link href="/login" className={`text-sm font-medium ${light ? "text-white/90 hover:text-white" : "text-ink/70 hover:text-ink"}`}>
              Log in
            </Link>
          )}
          <Link href="/store" className={`btn px-5 py-2.5 ${light ? "btn-accent" : "btn-primary"}`}>
            <ShoppingBag size={16} /> Shop now
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          {session ? (
            <Link
              href={isFarmer(session) ? "/farmer" : "/store"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-turmeric-400 text-sm font-semibold text-ink"
              aria-label={`Signed in as ${session.username}`}
            >
              {session.username.charAt(0).toUpperCase()}
            </Link>
          ) : (
            <Link
              href="/login"
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                light ? "bg-white/15 text-white ring-1 ring-white/40 backdrop-blur" : "bg-leaf-700 text-white"
              }`}
            >
              <User size={16} /> Log in
            </Link>
          )}
        <button
          className={`rounded-full p-2 ${light ? "text-white" : "text-ink"}`}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed inset-x-0 top-[72px] bottom-0 overflow-y-auto bg-paper lg:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-6">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`font-display rounded-2xl px-4 py-3 text-2xl ${pathname?.startsWith(l.href) ? "bg-leaf-100 text-leaf-800" : "text-ink"}`}
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-6 border-t border-ink/10 pt-6">
                {session && isFarmer(session) && (
                  <Link href="/farmer" onClick={() => setOpen(false)} className="btn btn-primary mb-3 w-full">
                    <Tractor size={16} /> My shop dashboard
                  </Link>
                )}
                {session ? (
                  <button onClick={onLogout} className="btn btn-outline w-full">
                    <LogOut size={16} /> Log out ({session.username})
                  </button>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <Link href="/login" onClick={() => setOpen(false)} className="btn btn-outline">Log in</Link>
                      <Link href="/signup" onClick={() => setOpen(false)} className="btn btn-primary">Sign up</Link>
                    </div>
                    <Link href="/farmer/login" onClick={() => setOpen(false)} className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-leaf-50 px-4 py-3 text-sm font-semibold text-leaf-800">
                      <Tractor size={16} /> Are you a farmer? Sell with us
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

// source code belongs to sole developer of the project
// Saiganesh Angadi

export default Navbar;
