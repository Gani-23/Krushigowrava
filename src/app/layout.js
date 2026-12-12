import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz", "SOFT"] });

export const metadata = {
  title: { default: "Krushi Gowrava · Harvested by nature, delivered to you", template: "%s · Krushi Gowrava" },
  description: "Naturally farmed food, cold-pressed oils and pure honey, sourced directly from farmers and delivered to your door.",
};

export const viewport = {
  themeColor: "#2b5325",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} antialiased`}>{children}</body>
    </html>
  );
}
