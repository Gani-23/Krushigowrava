"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sprout, HeartPulse, Eye, Recycle, Users, Quote } from "lucide-react";
import PageHero from "../Components/PageHero";
import Footer from "../Components/Footer";
import Reveal from "../Components/Reveal";

const VALUES = [
  { icon: Sprout, title: "Sustainability first", text: "Sustainable farming and eco-friendly practices. Products come directly from local farms, which keeps things fair and reduces environmental impact." },
  { icon: HeartPulse, title: "Healthy living", text: "All-natural, free from harmful chemicals and packed with nutrients. We want every delivery to make you healthier." },
  { icon: Eye, title: "Transparency", text: "From the farm to your table, you can follow the journey of every product we deliver." },
  { icon: Recycle, title: "Kind to the planet", text: "Eco-friendly methods in farming and packaging, for a healthier planet for future generations." },
  { icon: Users, title: "Community", text: "We support local farmers and build partnerships that create opportunities and help everyone thrive." },
];

// Customer quotes from the original site.
const TESTIMONIALS = [
  { name: "Arun Kumar", location: "Bangalore", message: "Krushi Gowrava has the freshest produce I have ever had. Their cold-pressed oils are amazing!" },
  { name: "Priya Patel", location: "Chennai", message: "I love how I can get organic food delivered to my door. It's so convenient and healthy." },
];

export default function About() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title="Bringing the most natural products to your doorstep."
        intro="From fresh, naturally farmed food to pure oil extracts, Krushi Gowrava offers sustainable, healthy alternatives, grown and made the traditional way."
        image="/images/Association.png"
      >
        <Link href="/store" className="btn btn-accent">Shop the harvest <ArrowRight size={16} /></Link>
      </PageHero>

      {/* Mission */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow">Our mission</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
              Connecting families with the farmers who feed them.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              We deliver fresh, naturally farmed food and pure, natural oil extracts to your doorstep. By working
              directly with farmers, we make sure you get the highest quality while sustainable practices get the
              support they deserve.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-3xl">
              <Image src="/images/NaturalFarming.webp" alt="Hands holding a seedling in rich soil" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-3xl">
              <Image src="/images/Coldpress.png" alt="Bottles of cold-pressed oil" fill sizes="25vw" className="object-cover" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-3xl">
              <Image src="/images/puddle.png" alt="Honey being harvested from a hive" fill sizes="25vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-sand py-20 sm:py-28">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">What we stand for</p>
            <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">Our values</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06} className="card p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
                  <Icon size={24} />
                </span>
                <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink/65">{text}</p>
              </Reveal>
            ))}
            <Reveal delay={0.3} className="flex flex-col justify-between rounded-3xl bg-leaf-800 p-7 text-white">
              <p className="font-display text-2xl leading-snug">Taste the difference natural farming makes.</p>
              <Link href="/store" className="btn btn-accent mt-6 self-start">Visit the shop <ArrowRight size={16} /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <Reveal className="card grid items-center gap-10 overflow-hidden p-8 sm:p-12 lg:grid-cols-[auto_1fr]">
            <div className="flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-leaf-600 to-leaf-800 font-display text-5xl font-semibold text-white ring-8 ring-leaf-50">
              SA
            </div>
            <div>
              <p className="eyebrow">Meet the founder</p>
              <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Saiganesh Angadi</h2>
              <p className="text-ink/60">Founder &amp; CEO</p>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink/70">
                With a strong background in agriculture and a passion for sustainability, Saiganesh started Krushi
                Gowrava to bridge the gap between local farmers and consumers everywhere. It represents his vision for a
                more sustainable, healthier world where everyone can access the best natural products.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-paper pb-20 sm:pb-28">
        <div className="container-x">
          <Reveal className="text-center">
            <p className="eyebrow">Kind words</p>
            <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">What our customers say</h2>
          </Reveal>
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.1} as="figure" className="card p-8">
                <Quote size={28} className="text-turmeric-500" />
                <blockquote className="mt-4 font-display text-xl leading-relaxed">“{t.message}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-turmeric-100 font-semibold text-turmeric-600">{t.name[0]}</span>
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="text-sm text-ink/55">{t.location}</span>
                  </span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

// source code belongs to sole developer of the project
// Saiganesh Angadi
