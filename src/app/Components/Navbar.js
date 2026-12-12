"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, User } from "lucide-react";
import { useSession, logout } from "@/lib/auth";

const LINKS = [
  { href: "/store", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();

  const onLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  const linkClass = (href) =>
    `relative text-base transition-colors ${
      pathname?.startsWith(href) ? "text-white" : "text-gray-300 hover:text-white"
    } after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:bg-emerald-400 after:transition-all ${
      pathname?.startsWith(href) ? "after:w-full" : "after:w-0 hover:after:w-full"
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full bg-black/90 backdrop-blur shadow-lg z-50">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        <Link href="/" aria-label="Krushi Gowrava home" className="shrink-0">
          <Image src="/images/krushi.png" alt="Krushi Gowrava" width={160} height={160} priority className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16" />
        </Link>

        <div className="hidden md:flex items-center gap-7">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
          {session ? (
            <div className="flex items-center gap-3 pl-4 border-l border-white/20">
              <span className="flex items-center gap-1.5 text-sm text-gray-200">
                <User size={16} /> {session.username}
              </span>
              <button onClick={onLogout} className="text-sm text-gray-300 hover:text-white flex items-center gap-1" aria-label="Log out">
                <LogOut size={16} /> Log out
              </button>
            </div>
          ) : (
            <Link href="/login" className="ml-2 px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium">
              Log in
            </Link>
          )}
        </div>

        <button className="md:hidden text-white p-2" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-black px-6 pb-6 space-y-4">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="block text-lg text-white" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          {session ? (
            <button onClick={onLogout} className="block text-lg text-gray-300">
              Log out ({session.username})
            </button>
          ) : (
            <Link href="/login" className="block text-lg text-emerald-400" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

// source code belongs to sole developer of the project
// Saiganesh Angadi

export default Navbar;
