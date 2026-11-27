'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Car, Users, Package, Shield, Clock, MapPin, ChevronRight, Menu, X } from 'lucide-react';
import { FLEET } from '@/types/booking';
import { ROUTES } from '@/lib/constants';

/* ─── Logo SVG ─────────────────────────────────────────────── */
function WhiteWheelsLogo({ className = '', size = 32 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Left bar */}
      <rect x="8" y="25" width="18" height="58" rx="3" fill="white" transform="rotate(-8 8 25)" />
      {/* Right bar */}
      <rect x="74" y="25" width="18" height="58" rx="3" fill="white" transform="rotate(8 74 25)" />
      {/* Top chevron */}
      <path d="M28 20 L50 10 L72 20 L66 28 L50 20 L34 28 Z" fill="#FFAA00" />
      {/* Mid chevron */}
      <path d="M28 38 L50 28 L72 38 L66 46 L50 38 L34 46 Z" fill="#FFAA00" />
      {/* Bottom chevron */}
      <path d="M34 56 L50 46 L66 56 L62 64 L50 56 L38 64 Z" fill="#FFAA00" />
    </svg>
  );
}

/* ─── Road Lines ────────────────────────────────────────────── */
function RoadLines() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Road surface */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-full"
        style={{ background: 'linear-gradient(to top, rgba(255,170,0,0.03), transparent)' }} />
      {/* Dashed centre line */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 -translate-x-1/2 w-1 rounded-full"
          style={{ height: 80, background: '#FFAA00', top: -80 + i * 160 }}
          animate={{ y: ['0vh', '110vh'] }}
          transition={{ duration: 2.4, delay: i * 0.4, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      {/* Side lines */}
      {[-160, 160].map((x) => (
        [0, 1, 2].map((i) => (
          <motion.div
            key={`${x}-${i}`}
            className="absolute w-px rounded-full opacity-20"
            style={{ height: 120, background: '#FFAA00', left: `calc(50% + ${x}px)`, top: -120 + i * 220 }}
            animate={{ y: ['0vh', '110vh'] }}
            transition={{ duration: 3.2, delay: i * 0.7, repeat: Infinity, ease: 'linear' }}
          />
        ))
      ))}
    </div>
  );
}

/* ─── Navbar ────────────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{ background: scrolled ? 'rgba(10,10,10,0.95)' : 'transparent',
               backdropFilter: scrolled ? 'blur(12px)' : 'none',
               borderBottom: scrolled ? '1px solid #1E1E1E' : 'none' }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <WhiteWheelsLogo size={36} />
          <span className="text-white font-bold text-xl tracking-tight">White Wheels</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {['Fleet', 'How It Works', 'Contact'].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-gray-400 hover:text-white transition-colors text-sm font-medium">
              {item}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href={ROUTES.LOGIN}
            className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors font-medium">
            Login
          </Link>
          <Link href={ROUTES.SIGNUP}
            className="px-5 py-2 bg-gold text-black text-sm font-semibold rounded-lg hover:bg-yellow-400 transition-colors">
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-white" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-surface border-t border-border px-6 py-4 flex flex-col gap-4">
          {['Fleet', 'How It Works', 'Contact'].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
              {item}
            </a>
          ))}
          <Link href={ROUTES.LOGIN} className="text-gray-300 py-2" onClick={() => setMenuOpen(false)}>Login</Link>
          <Link href={ROUTES.SIGNUP}
            className="bg-gold text-black py-3 rounded-lg font-semibold text-center" onClick={() => setMenuOpen(false)}>
            Get Started
          </Link>
        </motion.div>
      )}
    </motion.nav>
  );
}

/* ─── Hero ──────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-surface-dark">
      <RoadLines />
      {/* Radial glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 60%, rgba(255,170,0,0.08) 0%, transparent 70%)' }} />

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 bg-surface border border-gold/30 rounded-full px-4 py-1.5 mb-8">
          <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
          <span className="text-gold text-sm font-medium">Now operating in Southwest Nigeria</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-white leading-none mb-6">
          Move Together.
          <br />
          <span className="text-gold">Arrive Premium.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
          className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Book a vehicle for your group or send a parcel anywhere in Nigeria.
          Vetted fleet, secure payments, real-time tracking.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href={ROUTES.SIGNUP}
            className="inline-flex items-center justify-center gap-2 bg-gold text-black px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-400 transition-all glow-gold">
            Book a Ride <ChevronRight size={20} />
          </Link>
          <Link href={ROUTES.SIGNUP}
            className="inline-flex items-center justify-center gap-2 border border-gold/50 text-gold px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gold/10 transition-all">
            Send a Parcel <Package size={20} />
          </Link>
        </motion.div>

        {/* Stat strip */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-16 flex flex-wrap justify-center gap-8 md:gap-16">
          {[
            { label: 'Vehicle Types', value: '4' },
            { label: 'Max Group Size', value: '30' },
            { label: 'Payment Gateways', value: '3' },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-black text-gold">{value}</div>
              <div className="text-gray-500 text-sm mt-1">{label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
        <div className="w-6 h-10 border-2 border-gold/40 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-gold rounded-full" />
        </div>
      </motion.div>
    </section>
  );
}

/* ─── Fleet Section ─────────────────────────────────────────── */
function FleetSection() {
  return (
    <section id="fleet" className="py-24 px-6 bg-surface-dark">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-gold text-sm font-semibold uppercase tracking-widest">Our Fleet</span>
          <h2 className="text-4xl md:text-5xl font-black text-white mt-3">The Right Vehicle<br />For Every Trip</h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FLEET.filter(v => v.type !== 'bike').concat(FLEET.filter(v => v.type === 'bike')).map((v, i) => (
            <motion.div key={v.type}
              initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -4, boxShadow: '0 0 24px rgba(255,170,0,0.2)' }}
              className="bg-surface border border-border rounded-2xl p-6 cursor-pointer transition-all">
              <div className="text-5xl mb-4">{v.icon}</div>
              <h3 className="text-white font-bold text-lg mb-1">{v.name}</h3>
              <p className="text-gray-400 text-sm mb-4 leading-relaxed">{v.description}</p>
              <div className="flex items-center gap-2">
                <Users size={14} className="text-gold" />
                <span className="text-gold text-sm font-semibold">Up to {v.maxCapacity} {v.type === 'bike' ? 'parcel' : 'passengers'}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── How It Works ──────────────────────────────────────────── */
function HowItWorks() {
  const steps = [
    { n: '01', title: 'Choose Your Vehicle', desc: 'Select a vehicle based on your group size. We match you to the right fleet automatically.' },
    { n: '02', title: 'Set Your Route', desc: 'Enter your pickup and drop-off locations. Round trips and multi-day journeys supported.' },
    { n: '03', title: 'Pay & Ride', desc: 'Pay securely through Flutterwave, Paystack, or Monnify. One-way trips paid upfront; round trips split 50/50.' },
  ];

  return (
    <section id="how-it-works" className="py-24 px-6 bg-surface">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <span className="text-gold text-sm font-semibold uppercase tracking-widest">Simple Process</span>
          <h2 className="text-4xl md:text-5xl font-black text-white mt-3">From Booking<br />to Boarding</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-10 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" style={{ top: '2.5rem' }} />

          {steps.map((step, i) => (
            <motion.div key={step.n}
              initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.15 }}
              className="text-center">
              <div className="w-16 h-16 rounded-full border-2 border-gold bg-gold/10 flex items-center justify-center text-gold text-xl font-black mx-auto mb-6">
                {step.n}
              </div>
              <h3 className="text-white font-bold text-xl mb-3">{step.title}</h3>
              <p className="text-gray-400 leading-relaxed text-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Why White Wheels ──────────────────────────────────────── */
function WhyUs() {
  const reasons = [
    { icon: Shield,  title: 'Company Fleet',       desc: 'No marketplace guesswork — every vehicle is owned, vetted, and operated by White Wheels.' },
    { icon: Users,   title: 'Built for Groups',     desc: 'From 1 person to 30, we have the right vehicle. One organizer, everyone rides.' },
    { icon: Package, title: 'Courier with Escrow',  desc: 'Funds held safely until delivery is confirmed with a unique code — protecting both sender and rider.' },
    { icon: Clock,   title: 'On Your Schedule',     desc: 'One-way, round-trip, or multi-day journeys. Plan ahead or book on the go.' },
    { icon: MapPin,  title: 'Anywhere in Nigeria',  desc: 'Operations launch in Southwest Nigeria. Vehicles travel nationwide for your booked trip.' },
    { icon: Car,     title: 'Premium Experience',   desc: 'Meticulously maintained vehicles and professional drivers for every trip.' },
  ];

  return (
    <section className="py-24 px-6 bg-surface-dark">
      <div className="max-w-6xl mx-auto">
        <motion.div className="text-center mb-16"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="text-gold text-sm font-semibold uppercase tracking-widest">Why Choose Us</span>
          <h2 className="text-4xl md:text-5xl font-black text-white mt-3">The White Wheels<br />Difference</h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="bg-surface border border-border rounded-2xl p-6 hover:border-gold/30 transition-colors group">
              <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center mb-5 group-hover:bg-gold/20 transition-colors">
                <Icon size={22} className="text-gold" />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA Banner ────────────────────────────────────────────── */
function CtaBanner() {
  return (
    <section className="py-24 px-6 bg-surface relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,170,0,0.07) 0%, transparent 70%)' }} />
      <div className="relative max-w-3xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6">Ready to Roll?</h2>
          <p className="text-gray-400 text-lg mb-10">Join thousands of groups and businesses that trust White Wheels for premium transport.</p>
          <Link href={ROUTES.SIGNUP}
            className="inline-flex items-center gap-2 bg-gold text-black px-10 py-5 rounded-xl font-bold text-xl hover:bg-yellow-400 transition-all glow-gold">
            Start Booking <ChevronRight size={22} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer id="contact" className="bg-surface-dark border-t border-border py-12 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <WhiteWheelsLogo size={28} />
          <span className="text-white font-bold">White Wheels</span>
        </div>
        <p className="text-gray-500 text-sm">© 2026 White Wheels (Transports). All rights reserved.</p>
        <div className="flex gap-6">
          {['About', 'Privacy', 'Terms', 'Contact'].map((l) => (
            <a key={l} href="#" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">{l}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* ─── Page ──────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <FleetSection />
      <HowItWorks />
      <WhyUs />
      <CtaBanner />
      <Footer />
    </main>
  );
}
