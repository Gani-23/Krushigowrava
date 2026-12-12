import Image from "next/image";
import Navbar from "./Navbar";

// Shared page header: photo background, eyebrow, serif title and intro.
export default function PageHero({ eyebrow, title, intro, image, children }) {
  return (
    <>
      <Navbar overlay />
      <section className="relative isolate overflow-hidden bg-leaf-950 pt-36 pb-20 sm:pt-44 sm:pb-28">
        {image && (
          <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-leaf-950/70 via-leaf-950/40 to-leaf-950/90" />
        <div className="container-x">
          <p className="eyebrow text-turmeric-300">{eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] text-white sm:text-6xl">{title}</h1>
          {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{intro}</p>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      </section>
    </>
  );
}
