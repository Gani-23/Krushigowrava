"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import PageHero from "../Components/PageHero";
import Footer from "../Components/Footer";
import Reveal from "../Components/Reveal";

const FEATURES = [
  { title: "Direct association", text: "We work directly with farmers to ensure the best quality products.", img: "/images/Association.png" },
  { title: "Bio-friendly", text: "Eco-friendly practices that protect the environment and our customers.", img: "/images/NaturalFarming.webp" },
  { title: "Careful packaging", text: "Every product is packed carefully to keep it fresh.", img: "/images/Packaging.png" },
  { title: "Doorstep delivery", text: "We deliver to your doorstep with care and efficiency.", img: "/images/Delivery.png" },
];

const EXPERTISE = [
  {
    title: "Honey extraction",
    img: "/images/puddle.png",
    alt: "Harvesting a wild honeycomb",
    text: "We carefully harvest honeycombs and use a gentle cold extraction method that preserves natural enzymes and antioxidants. We partner with local beekeepers who practise ethical methods, supporting both bee health and product quality.",
    points: ["Cold extraction keeps enzymes intact", "Ethical, local beekeepers", "Rich, natural flavour"],
  },
  {
    title: "Cold-pressed oils",
    img: "/images/Coldpress.png",
    alt: "Bottles of cold-pressed oil with seeds and nuts",
    text: "Seeds and nuts are pressed at low temperatures, so every drop keeps its essential fatty acids, vitamins and antioxidants. No artificial enhancements, just the pure flavour of the source.",
    points: ["Pressed at low temperature", "Nothing artificial added", "Great for everyday cooking"],
  },
  {
    title: "Hygienic food handling",
    img: "/images/Packaging.png",
    alt: "Eco-friendly product packaging",
    text: "Our team works together at every step, from collection to packing, with strict hygiene so the food that reaches you is safe, clean and fresh.",
    points: ["Clean, careful processing", "Fresh, sealed packaging", "Checked before it ships"],
  },
];

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="What we do"
        title="Traditional methods, done with modern care."
        intro="From the farm to the press to your door, here is how we make sure everything we sell is pure, fresh and fair."
        image="/images/Coldpress.png"
      >
        <Link href="/store" className="btn btn-accent">Shop products <ArrowRight size={16} /></Link>
        <Link href="/contact" className="btn btn-ghost-light">Get in touch</Link>
      </PageHero>

      {/* Why choose us */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Why choose us</p>
            <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">Quality at every step</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08} className="card overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <Image src={f.img} alt="" fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" className="object-cover" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/65">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Expertise */}
      <section className="bg-sand py-20 sm:py-28">
        <div className="container-x space-y-20 sm:space-y-28">
          {EXPERTISE.map((e, i) => (
            <div key={e.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <Reveal className={`relative aspect-[4/3] overflow-hidden rounded-[2rem] ${i % 2 ? "lg:order-2" : ""}`}>
                <Image src={e.img} alt={e.alt} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
              </Reveal>
              <Reveal delay={0.1}>
                <p className="eyebrow">Our expertise · 0{i + 1}</p>
                <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">{e.title}</h2>
                <p className="mt-6 text-lg leading-relaxed text-ink/70">{e.text}</p>
                <ul className="mt-8 space-y-3">
                  {e.points.map((p) => (
                    <li key={p} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-leaf-700 text-white"><Check size={14} /></span>
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <Reveal className="rounded-[2rem] bg-leaf-800 px-6 py-14 text-center sm:px-14 sm:py-20">
            <h2 className="mx-auto max-w-2xl text-4xl font-semibold text-white sm:text-5xl">Ready to taste the difference?</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">Browse the shop and order in a few taps. We confirm every order personally on WhatsApp.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/store" className="btn btn-accent px-7 py-3.5 text-base">Shop now <ArrowRight size={18} /></Link>
              <Link href="/contact" className="btn btn-ghost-light px-7 py-3.5 text-base">Contact us</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  );
}
