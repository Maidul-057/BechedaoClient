"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=75`;

/** Goods hanging from the stall, each on its own string. */
const HANGING = [
  { label: "Cameras", search: "camera", photo: unsplash("1526170375885-4d8ecf77b99f"), string: "h-10 sm:h-14", tilt: -2.5, className: "" },
  { label: "Armchairs", search: "armchair", photo: unsplash("1586023492125-27b2c045efd7"), string: "h-24 sm:h-36", tilt: 2, className: "" },
  { label: "Bicycles", search: "bicycle", photo: unsplash("1485965120184-e220f721d03e"), string: "h-14 sm:h-20", tilt: -1.5, className: "hidden sm:block" },
];

export function Hero() {
  return (
    <section className="overflow-hidden bg-base-100">
      <div className="awning" aria-hidden />
      <div className="shell grid items-start gap-8 pb-14 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:pb-20">
        <motion.div
          className="pt-10 lg:pt-24"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <p lang="bn" className="font-display text-3xl font-bold text-accent">
            বেচে দাও!
          </p>
          <h1 className="mt-2 text-5xl leading-[1.02] sm:text-6xl xl:text-7xl">Good things deserve a second owner.</h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Sell what you no longer use and buy pre-owned goods from verified people across Bangladesh. Every listing is reviewed, and
            every payment is secure.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/become-seller" className="btn btn-primary btn-lg">
              Start Selling
            </Link>
            <Link href="/listings" className="btn btn-outline btn-primary btn-lg">
              Explore Listings
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5">
          {HANGING.map((item, i) => (
            <motion.div
              key={item.label}
              className={`origin-top ${item.className}`}
              initial={{ rotate: item.tilt * 3, y: -24, opacity: 0 }}
              animate={{ rotate: item.tilt, y: 0, opacity: 1 }}
              whileHover={{ rotate: 0 }}
              transition={{ type: "spring", stiffness: 60, damping: 9, delay: 0.1 * i }}
            >
              <span className={`mx-auto block w-px bg-base-content/35 ${item.string}`} aria-hidden />
              <Link href={`/listings?search=${item.search}`} className="block rounded-box border border-base-300 bg-base-100 p-2 pb-3 shadow-card">
                <span className="relative block aspect-3/4 overflow-hidden rounded-field bg-base-300">
                  <Photo src={item.photo} alt="" sizes="(min-width: 1024px) 18vw, 45vw" priority />
                </span>
                <span className="price-tag relative -mt-4 ml-1">{item.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
