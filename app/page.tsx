"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import MusicPlayer from "@/components/MusicPlayer";
import Loader from "@/components/Loader";

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <Loader />;

  return (
    <main className="relative min-h-screen text-white overflow-x-hidden">

      {/* 🎧 MUSIC */}
      <MusicPlayer />

      {/* 🔥 GLOW BACKGROUND */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute w-[500px] h-[500px] bg-green-500/20 rounded-full blur-[140px] top-[-150px] left-[-150px]" />
        <div className="absolute w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-[140px] bottom-[-150px] right-[-150px]" />
      </div>

      {/* HERO */}
      <div className="flex items-center justify-center px-4 min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl text-center space-y-8"
        >

          {/* HEADLINE */}
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
            Join <span className="text-green-400">Alex Storm</span>
            <br /> Membership 
          </h1>

          {/* SUBTEXT */}
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
            Step into a world of exclusive access — private events, VIP meet & greets,
            and direct connection with Alex Storm.
          </p>

          {/* BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">

            <Link
              href="/form"
              className="relative group px-8 py-3 rounded-lg font-semibold text-lg overflow-hidden"
            >
              <span className="absolute inset-0 bg-green-500 blur-lg opacity-30 group-hover:opacity-60 transition" />
              <span className="relative bg-green-500 hover:bg-green-600 px-8 py-3 rounded-lg block transition">
                Join Now
              </span>
            </Link>

            <Link
              href="/about"
              className="border border-white/20 hover:bg-white/10 px-8 py-3 rounded-lg font-semibold text-lg transition"
            >
              Learn More
            </Link>

          </div>

          {/* BENEFITS CARD */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-10 bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 max-w-2xl mx-auto shadow-xl"
          >
            <h3 className="text-xl font-semibold mb-3">
              🎟️ Membership Benefits
            </h3>

            <ul className="text-gray-300 space-y-2 text-sm md:text-base">
              <li>✔ VIP Meet & Greet Access</li>
              <li>✔ Private Events & Invitations</li>
              <li>✔ Exclusive Content Drops</li>
              <li>✔ Direct Artist Interaction</li>
            </ul>
          </motion.div>

        </motion.div>
      </div>

      {/* 🌊 SCROLL SECTION */}
      <section className="py-24 px-6 text-center max-w-3xl mx-auto space-y-6">
        <h2 className="text-3xl font-bold">About Alex Storm</h2>
        <p className="text-gray-300">
          A global artist redefining connection with fans through exclusive access,
          real interaction, and unforgettable experiences.
        </p>
      </section>

      {/* FINAL CTA */}
      <section className="pb-24 text-center">
        <Link
          href="/form"
          className="bg-green-500 hover:bg-green-600 px-10 py-4 rounded-lg text-lg font-semibold transition shadow-lg shadow-green-500/30"
        >
          Become a Member
        </Link>
      </section>

    </main>
  );
}