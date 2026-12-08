'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Menu, X, ArrowRight } from 'lucide-react';
import { WhiteWheelsLogo } from '@/components/brand/WhiteWheelsLogo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAuthStore } from '@/store/auth';

const CabinHeroScene = dynamic(
  () => import('@/components/three/CabinHeroScene').then((m) => m.CabinHeroScene),
  { ssr: false }
);

const FleetShowroom3D = dynamic(
  () => import('@/components/three/FleetShowroom3D').then((m) => m.FleetShowroom3D),
  { ssr: false }
);

const ESCROW_STAGES = [
  {
    id: 'escrow',
    label: 'Funds held in escrow',
    title: 'Payment stays protected before pickup',
    detail:
      'Your full courier fare is captured into escrow when you book. Neither rider nor sender can trigger an unearned payout or refund.',
  },
  {
    id: 'code',
    label: 'Private delivery code',
    title: 'Recipient confirms handoff in person',
    detail:
      'A confidential code is generated at booking and shown only to you. Entering the code at drop-off marks delivery complete and releases rider funds.',
  },
  {
    id: 'evidence',
    label: 'GPS and photo fallback',
    title: 'Verified resolution if a dispute arises',
    detail:
      'If a code is withheld, the rider submits a timestamped drop-off photo and arrival GPS log. Undisputed deliveries auto-release after two hours.',
  },
] as const;

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeEscrowStage, setActiveEscrowStage] = useState<string>('escrow');
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentEscrow =
    ESCROW_STAGES.find((s) => s.id === activeEscrowStage) ?? ESCROW_STAGES[0];

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      {/* Single-line navigation floating cleanly from y = 0 */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
          scrolled
            ? 'border-b border-white/10 bg-[#070709]/90 backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link href="/" className="focus:outline-none">
            <WhiteWheelsLogo
              className="h-9 w-9"
              showWordmark
              wordmarkClassName="text-xl font-bold tracking-tight"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            <a
              href="#fleet"
              className="text-sm font-medium text-white/75 transition-colors duration-200 hover:text-white"
            >
              Fleet showroom
            </a>
            <a
              href="#journeys"
              className="text-sm font-medium text-white/75 transition-colors duration-200 hover:text-white"
            >
              Group rides
            </a>
            <a
              href="#courier"
              className="text-sm font-medium text-white/75 transition-colors duration-200 hover:text-white"
            >
              Escrow courier
            </a>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-[#FAAC18] px-5 py-2.5 text-sm font-semibold text-black transition-colors duration-200 hover:bg-[#ffbe3d]"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-[#FAAC18] px-5 py-2.5 text-sm font-semibold text-black transition-colors duration-200 hover:bg-[#ffbe3d]"
                >
                  Book a ride
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-white/80 transition-colors duration-200 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-white/10 bg-[#0b0c10] px-6 py-6 md:hidden">
            <nav className="flex flex-col gap-5">
              <a
                href="#fleet"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-white/80 hover:text-white"
              >
                Fleet showroom
              </a>
              <a
                href="#journeys"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-white/80 hover:text-white"
              >
                Group rides
              </a>
              <a
                href="#courier"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-white/80 hover:text-white"
              >
                Escrow courier
              </a>
              <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
                <Link
                  href={isAuthenticated ? '/dashboard' : '/signup'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-[#FAAC18] px-5 py-3 text-center text-base font-semibold text-black"
                >
                  {isAuthenticated ? 'Open dashboard' : 'Book a ride'}
                </Link>
                {!isAuthenticated && (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-center text-base font-medium text-white/75"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* =========================================================
          HERO: FULL-BLEED 3D IN-VEHICLE COCKPIT PERSPECTIVE (y = 0)
         ========================================================= */}
      <section className="relative flex min-h-[100dvh] w-full flex-col justify-end overflow-hidden pb-16 pt-28 sm:pb-24">
        {/* Live Three.js 3D Windshield & Cabin Canvas */}
        <CabinHeroScene />

        {/* Subtle legibility gradient strictly at the lower horizon clearing */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#070709] via-[#070709]/65 to-transparent"
          aria-hidden="true"
        />

        {/* Monumental headline & single primary CTA anchored cleanly in the windshield clearing */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
          <div className="max-w-4xl space-y-6">
            <h1 className="font-display text-[clamp(3rem,7.2vw,6.25rem)] font-bold leading-[0.94] tracking-[-0.04em] text-white">
              Step inside. Ride together.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Private company-owned vehicles for group travel and escrow-protected parcel
              delivery across Southwest Nigeria.
            </p>

            <div className="pt-2">
              <Link
                href={isAuthenticated ? '/bookings/new' : '/signup'}
                className="inline-flex items-center gap-3 rounded-xl bg-[#FAAC18] px-7 py-4 text-base font-semibold text-black transition-colors duration-200 hover:bg-[#ffbe3d]"
              >
                <span>Book your vehicle</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 2: INTERACTIVE 3D FLEET SHOWROOM & CABIN VIEWER
         ========================================================= */}
      <section id="fleet" className="border-t border-white/10 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-14 max-w-2xl space-y-4">
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Explore every vehicle in 3D before you depart
            </h2>
            <p className="text-base leading-relaxed text-white/70">
              Rotate the exterior, step inside the cabin, and match your group size directly to
              our company-owned Camry sedans, Hiace buses, Coaster coaches, or courier bikes.
            </p>
          </div>

          <FleetShowroom3D />
        </div>
      </section>

      {/* =========================================================
          SECTION 3: GROUP TRAVEL & PAYMENT ARCHITECTURE
         ========================================================= */}
      <section id="journeys" className="border-t border-white/10 bg-[#0b0c10] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                Built for group organizers, not chaotic ride-hailing
              </h2>
              <p className="text-base leading-relaxed text-white/70">
                One organizer creates the trip, adds passengers up to the vehicle capacity, and
                chooses a one-way drop or a multi-day round trip anywhere in Nigeria from our
                Southwest hubs.
              </p>
            </div>

            <div className="divide-y divide-white/10 lg:col-span-7">
              <div className="pb-8">
                <h3 className="font-display text-xl font-semibold text-white">
                  Dedicated company-owned fleet
                </h3>
                <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-white/70">
                  Every vehicle is maintained and dispatched directly by White Wheels rather
                  than an unvetted driver marketplace. Your vehicle size locks to your exact
                  passenger count.
                </p>
              </div>

              <div className="py-8">
                <h3 className="font-display text-xl font-semibold text-white">
                  Clear one-way and round-trip payment terms
                </h3>
                <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-white/70">
                  One-way trips settle in full before boarding. Multi-day round trips split
                  cleanly into 50% upfront before pickup and 50% after pickup.
                </p>
              </div>

              <div className="pt-8">
                <h3 className="font-display text-xl font-semibold text-white">
                  Redundant Nigerian payment gateways
                </h3>
                <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-white/70">
                  Checkout runs across Flutterwave, Monnify, and Paystack in parallel so bank
                  downtime never delays your departure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 4: ESCROW-PROTECTED COURIER WORKFLOW
         ========================================================= */}
      <section id="courier" className="border-t border-white/10 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                Send parcels with built-in escrow protection
              </h2>
              <p className="text-base leading-relaxed text-white/70">
                Riders meet you at your home or office for both pickup and handoff, with every
                naira protected until confirmed delivery.
              </p>

              <div className="pt-2">
                <Link
                  href={isAuthenticated ? '/courier' : '/signup'}
                  className="inline-flex items-center gap-3 rounded-xl bg-[#FAAC18] px-6 py-3.5 text-base font-semibold text-black transition-colors duration-200 hover:bg-[#ffbe3d]"
                >
                  <span>Schedule a courier pickup</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Interactive Segmented Escrow Explorer (Non-button tabs) */}
            <div className="space-y-8 lg:col-span-7">
              <div
                role="tablist"
                aria-label="Escrow protection stages"
                className="flex flex-wrap border-b border-white/15"
              >
                {ESCROW_STAGES.map((stage) => {
                  const selected = stage.id === activeEscrowStage;
                  return (
                    <button
                      key={stage.id}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => setActiveEscrowStage(stage.id)}
                      className={`-mb-px border-b-2 px-4 py-3.5 text-sm font-medium transition-colors duration-200 ${
                        selected
                          ? 'border-[#FAAC18] text-[#FAAC18]'
                          : 'border-transparent text-white/60 hover:text-white'
                      }`}
                    >
                      {stage.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-4 py-2">
                <h3 className="font-display text-2xl font-semibold text-white">
                  {currentEscrow.title}
                </h3>
                <p className="max-w-[65ch] text-base leading-relaxed text-white/75">
                  {currentEscrow.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CLOSING HORIZON BAND
         ========================================================= */}
      <section className="border-t border-white/10 bg-gradient-to-b from-[#0b0c10] to-[#070709] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                Take your seat across Southwest Nigeria
              </h2>
              <p className="text-base leading-relaxed text-white/70">
                Create an account in under a minute to organize your next group departure or
                protected courier dispatch.
              </p>
            </div>

            <Link
              href={isAuthenticated ? '/bookings/new' : '/signup'}
              className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-[#FAAC18] px-7 py-4 text-base font-semibold text-black transition-colors duration-200 hover:bg-[#ffbe3d]"
            >
              <span>Get started now</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-white/10 bg-[#070709] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
          <WhiteWheelsLogo
            className="h-8 w-8"
            showWordmark
            wordmarkClassName="text-lg font-bold"
          />
          <p className="text-sm text-white/50">
            © 2026 White Wheels (Transports). Southwest Nigeria fleet operations.
          </p>
        </div>
      </footer>
    </div>
  );
}
