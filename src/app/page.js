"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, ShieldCheck, Droplets, Truck, Sprout, Factory, Package, HeartHandshake, Quote } from "lucide-react";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import Reveal from "./Components/Reveal";

const PROMISES = [
  { icon: HeartHandshake, title: "Direct from farmers", text: "We buy straight from the families who grow it, so they earn fairly." },
  { icon: ShieldCheck, title: "Chemical-free", text: "No synthetic pesticides, preservatives or artificial colours. Ever." },
  { icon: Droplets, title: "Cold-pressed & raw", text: "Slow, traditional methods keep the nutrients and real flavour in." },
  { icon: Truck, title: "To your doorstep", text: "Packed fresh and delivered with care. Order in minutes on WhatsApp." },
];

const COLLECTIONS = [
  { title: "Cold-pressed oils", text: "Wood-pressed at low heat", img: "/images/Coldpress.png" },
  { title: "Raw honey", text: "From ethical local beekeepers", img: "/images/puddle.png" },
  { title: "Farm produce", text: "Grown the natural way", img: "/images/NonToxic.png" },
  { title: "Traditional extracts", text: "Old recipes, pure ingredients", img: "/images/Extracts.png" },
];

const STEPS = [
  { icon: Sprout, title: "Grown naturally", text: "Partner farms use natural farming: healthy soil, no chemicals." },
  { icon: Factory, title: "Made the old way", text: "Oils are cold-pressed and honey is gently extracted to keep it raw." },
  { icon: Package, title: "Packed fresh", text: "Hygienic, eco-friendly packaging that protects every batch." },
  { icon: Truck, title: "Delivered to you", text: "Order online, confirm on WhatsApp, and we bring it to your door." },
];

export default function Home() {
  return (
    <>
      <Navbar overlay />

      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-leaf-950 pb-16 sm:items-center sm:pb-0">
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/Farm.jpg"
        >
          <source src="/Videos/revamp18.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-leaf-950 via-leaf-950/55 to-leaf-950/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-leaf-950/70 to-transparent" />

        <div className="container-x pt-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="eyebrow text-turmeric-300">
              <Leaf size={14} /> Naturally farmed in Karnataka
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.02] text-white sm:text-7xl">
              Harvested by nature,
              <span className="block italic text-turmeric-300">delivered to you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
              Cold-pressed oils, raw honey and chemical-free produce, sourced directly from the farmers who grow them.
              Eat healthy, stay healthy.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/store" className="btn btn-accent px-7 py-3.5 text-base">
                Shop the harvest <ArrowRight size={18} />
              </Link>
              <Link href="/about" className="btn btn-ghost-light px-7 py-3.5 text-base">
                Our story
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Promises */}
      <section className="relative z-10 -mt-px bg-paper">
        <div className="container-x grid gap-px overflow-hidden py-0 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="flex gap-4 border-b border-ink/10 px-2 py-8 lg:border-b-0 lg:border-r lg:last:border-r-0 lg:px-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
                <Icon size={22} />
              </span>
              <div>
                <h3 className="font-sans text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/65">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Mission split */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image src="/images/Farm.jpg" alt="Farmers tending crops on a natural farm" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="card absolute -bottom-6 right-4 max-w-[15rem] p-5 sm:right-8">
              <p className="font-display text-4xl font-semibold text-leaf-700">Zero</p>
              <p className="mt-1 text-sm text-ink/70">harmful chemicals. Just food the way nature makes it.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">Our mission</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
              Good food starts with <em className="text-leaf-600">good soil</em> and honest hands.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              We bring you the best quality food to help you stay healthy, made the way it used to be. Natural farming
              nourishes the earth while producing wholesome, nutrient-rich food, and our commitment to quality means
              every product is free from harmful chemicals.
            </p>
            <ul className="mt-8 space-y-4">
              {["Sustainable practices that protect the planet", "Fair prices for the farmers we work with", "Safe, delicious food you can trust"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-turmeric-100 text-turmeric-600">
                    <Leaf size={14} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/about" className="btn btn-outline mt-10">
              Read our story <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Collections */}
      <section className="bg-sand py-20 sm:py-28">
        <div className="container-x">
          <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">From our farms</p>
              <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">Shop by collection</h2>
            </div>
            <Link href="/store" className="btn btn-primary self-start sm:self-auto">
              View all products <ArrowRight size={16} />
            </Link>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {COLLECTIONS.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.08}>
                <Link href="/store" className="group relative block aspect-[3/4] overflow-hidden rounded-3xl">
                  <Image src={c.img} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-leaf-950/85 via-leaf-950/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <h3 className="text-2xl font-semibold">{c.title}</h3>
                    <p className="mt-1 text-sm text-white/75">{c.text}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-turmeric-300">
                      Shop now <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">From the field to your kitchen</h2>
          </Reveal>
          <ol className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 0.08} className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-leaf-700 text-white">
                    <Icon size={24} />
                  </span>
                  <span className="font-display text-5xl font-semibold text-ink/10">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink/65">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Quote + CTA */}
      <section className="bg-paper pb-20 sm:pb-28">
        <div className="container-x">
          <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-leaf-800 px-6 py-14 sm:px-14 sm:py-20">
            <Image src="/images/NaturalFarming.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
            <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <Quote size={36} className="text-turmeric-300" />
                <p className="mt-4 font-display text-3xl leading-snug text-white sm:text-4xl">
                  Discover the essence of tradition with pure honey and cold-pressed oils. Quality you can taste.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
                <Link href="/store" className="btn btn-accent px-7 py-3.5 text-base">
                  Start shopping <ArrowRight size={18} />
                </Link>
                <Link href="/contact" className="btn btn-ghost-light px-7 py-3.5 text-base">
                  Talk to us
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  );
}
