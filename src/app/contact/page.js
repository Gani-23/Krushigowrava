"use client";

import { useState } from "react";
import { Mail, Phone, MessageCircle, MapPin, Send, CheckCircle2 } from "lucide-react";
import PageHero from "../Components/PageHero";
import Footer from "../Components/Footer";
import Reveal from "../Components/Reveal";
import { WHATSAPP_NUMBER } from "@/lib/config";

const MAP_SRC = "https://maps.google.com/maps?q=13.3409,77.1010&z=13&output=embed";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Messages go out on WhatsApp, the same channel orders use, so they reach the team.
  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/\S+@\S+\.\S+/.test(form.email) || !form.message.trim()) {
      setError("Please fill in your name, a valid email and a message.");
      return;
    }
    setError("");
    const text = `Hello Krushi Gowrava,\n\n${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setSent(true);
  };

  const channels = [
    { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${WHATSAPP_NUMBER}`, external: true },
    { icon: Phone, label: "Phone", value: "+91 90360 19290", href: "tel:+919036019290" },
    { icon: Mail, label: "Email", value: "support@krushigowrava.com", href: "mailto:support@krushigowrava.com" },
    { icon: MapPin, label: "Visit", value: "See our location", href: "/location" },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd love to hear from you."
        intro="Questions about a product, a bulk order, or partnering with us as a farmer? Send a message and we'll get back to you."
        image="/images/Farm.jpg"
      />

      <section className="bg-paper py-16 sm:py-24">
        <div className="container-x grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Reveal className="card p-6 sm:p-10">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 size={56} className="text-leaf-600" />
                <h2 className="mt-5 text-3xl font-semibold">Almost there!</h2>
                <p className="mt-3 max-w-sm text-ink/65">
                  We opened WhatsApp with your message. Press send there and we&apos;ll reply shortly.
                </p>
                <button onClick={() => { setSent(false); setForm({ name: "", email: "", message: "" }); }} className="btn btn-outline mt-8">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <h2 className="text-3xl font-semibold">Send us a message</h2>
                <p className="mt-2 text-ink/60">We usually reply within a day.</p>
                {error && <p role="alert" className="mt-6 rounded-xl bg-clay-500/10 px-4 py-3 text-sm text-clay-600">{error}</p>}
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-medium">Your name</label>
                    <input id="name" name="name" autoComplete="name" value={form.name} onChange={onChange} className="input" />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label>
                    <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} className="input" />
                  </div>
                </div>
                <div className="mt-5">
                  <label htmlFor="message" className="mb-2 block text-sm font-medium">Message</label>
                  <textarea id="message" name="message" rows={6} value={form.message} onChange={onChange} className="input" placeholder="How can we help?" />
                </div>
                <button type="submit" className="btn btn-primary mt-6 w-full sm:w-auto">
                  <Send size={16} /> Send on WhatsApp
                </button>
              </form>
            )}
          </Reveal>

          <div className="space-y-4">
            {channels.map(({ icon: Icon, label, value, href, external }, i) => (
              <Reveal key={label} delay={i * 0.06}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="card flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700"><Icon size={22} /></span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.15em] text-ink/45">{label}</span>
                    <span className="font-medium">{value}</span>
                  </span>
                </a>
              </Reveal>
            ))}
            <Reveal delay={0.3} className="card overflow-hidden">
              <iframe src={MAP_SRC} title="Krushi Gowrava on Google Maps" className="h-56 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </Reveal>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
