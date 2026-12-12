import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="bg-leaf-950 text-white/80">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <Image src="/images/krushi.png" alt="" width={96} height={96} className="h-12 w-12 rounded-full bg-white p-0.5" />
            <span className="font-display text-2xl font-semibold text-white">Krushi Gowrava</span>
          </div>
          <p className="mt-5 max-w-sm leading-relaxed text-white/65">
            Harvested by nature, delivered to you. Naturally farmed food, cold-pressed oils and pure honey,
            sourced directly from the farmers who grow them.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-accent mt-6"
          >
            <MessageCircle size={16} /> Chat on WhatsApp
          </a>
        </div>

        <div className="md:col-span-3">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Explore</h3>
          <ul className="mt-4 space-y-3">
            {[
              ["/store", "Shop"],
              ["/about", "Our story"],
              ["/services", "What we do"],
              ["/location", "Visit us"],
              ["/contact", "Contact"],
              ["/farmer/signup", "Sell with us (farmers)"],
              ["/farmer/login", "Farmer login"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-white">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Get in touch</h3>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-turmeric-300" /><a href="mailto:support@krushigowrava.com" className="hover:text-white">support@krushigowrava.com</a></li>
            <li className="flex items-start gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-turmeric-300" /><a href="tel:+919036019290" className="hover:text-white">+91 90360 19290</a></li>
            <li className="flex items-start gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-turmeric-300" /><span>Tumakuru, Karnataka, India</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-sm text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Krushi Gowrava. All rights reserved.</p>
          <p>Grown with care in Tumakuru, Karnataka.</p>
        </div>
      </div>
    </footer>
  );
}
