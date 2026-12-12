'use client';
import { motion } from 'framer-motion';
import Navbar from '../Components/Navbar';

// Keyless Google Maps embed. The old page loaded the JS API with a
// placeholder key ("YOUR_API_KEY"), so the map never rendered.
const LAT = 14.7;
const LNG = 76.8667;
const MAP_SRC = `https://maps.google.com/maps?q=${LAT},${LNG}&z=15&output=embed`;
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`;

const Location = () => (
  <section className="relative bg-black text-white min-h-screen">
    <Navbar />
    <div className="container mx-auto px-6 pt-32 pb-20 flex flex-col items-center">
      <motion.div
        className="text-center mb-10"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Our Location</h1>
        <p className="text-lg md:text-xl max-w-2xl mx-auto text-gray-300">
          Find us at the location below. We look forward to seeing you!
        </p>
      </motion.div>

      <iframe
        src={MAP_SRC}
        title="Krushi Gowrava location map"
        className="w-full max-w-4xl h-[28rem] rounded-xl shadow-lg border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={DIRECTIONS}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 font-medium"
      >
        Get directions
      </a>
    </div>
  </section>
);

export default Location;
