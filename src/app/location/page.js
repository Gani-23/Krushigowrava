"use client";

import { Navigation, Clock, Phone, MapPin } from "lucide-react";
import PageHero from "../Components/PageHero";
import Footer from "../Components/Footer";
import Reveal from "../Components/Reveal";

// Keyless Google Maps embed (the old page used a placeholder API key and never loaded).
const LAT = 13.3409;
const LNG = 77.1010;
const MAP_SRC = `https://maps.google.com/maps?q=${LAT},${LNG}&z=15&output=embed`;
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`;

export default function Location() {
  return (
    <>
      <PageHero
        eyebrow="Visit us"
        title="Come and see where it all grows."
        intro="Find us at the location below. We look forward to seeing you!"
        image="/images/NaturalFarming.webp"
      >
        <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
          <Navigation size={16} /> Get directions
        </a>
      </PageHero>

      <section className="bg-paper py-16 sm:py-24">
        <div className="container-x grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Reveal className="card overflow-hidden">
            <iframe
              src={MAP_SRC}
              title="Krushi Gowrava location map"
              className="h-[26rem] w-full border-0 sm:h-[32rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </Reveal>
          <Reveal delay={0.1} className="card flex flex-col gap-6 p-7">
            <div className="flex gap-4">
              <MapPin className="mt-1 shrink-0 text-leaf-600" size={22} />
              <div>
                <h2 className="text-xl font-semibold">Krushi Gowrava</h2>
                <p className="text-ink/65">Tumakuru, Karnataka, India</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="mt-1 shrink-0 text-leaf-600" size={22} />
              <div>
                <h3 className="font-sans font-semibold">Visits</h3>
                <p className="text-ink/65">Please call ahead so we can welcome you.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Phone className="mt-1 shrink-0 text-leaf-600" size={22} />
              <div>
                <h3 className="font-sans font-semibold">Call us</h3>
                <a href="tel:+919036019290" className="text-leaf-700 hover:underline">+91 90360 19290</a>
              </div>
            </div>
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-auto">
              <Navigation size={16} /> Open in Google Maps
            </a>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  );
}
