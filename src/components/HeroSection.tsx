import { ArrowUpRight, Navigation, Phone } from 'lucide-react';
import { HERO_IMAGE_URL, STUDIO_BRANCHES } from '../data/studioData';
import SafeImage from './SafeImage';

interface HeroSectionProps {
  onJoinClick: () => void;
}

const KEY_METRICS = [
  { value: '02', label: 'Branches in Sangli', detail: 'Vishrambag & Vijaynagar' },
  { value: '14+', label: 'Years Since 2012', detail: 'A Mahabal Group Venture' },
  { value: '5:30 AM', label: 'Opens Daily', detail: 'Open till 10:00 PM' },
  { value: '₹200/-', label: '1-Day Pass From', detail: 'Memberships from ₹2,000/-' },
];

export default function HeroSection({ onJoinClick }: HeroSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="bg-white pt-[104px] pb-16 sm:pt-[118px] sm:pb-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Asymmetric 12-Column Luxury Editorial Hero Split (Zero 3D) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left Editorial Statement & Direct Sangli Actions */}
          <div className="flex flex-col justify-between lg:col-span-6 lg:pr-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                  A Mahabal Group Venture · Since 2012 · Sangli
                </p>
              </div>

              <h1
                id="hero-heading"
                className="mt-5 font-display text-[clamp(2.65rem,4.9vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-[#071A10] text-balance"
              >
                Train Hard,{' '}
                <span className="font-serif font-medium italic text-[#16A34A]">Breathe Easy.</span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#3F594A] sm:text-base">
                Spacious, sunlit strength floors, an indoor green sprint track, panoramic cardio
                decks, and structured 1-on-1 personal training across Vishrambag and Vijaynagar.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onJoinClick}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#16A34A] px-7 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(22,163,74,0.24)] transition-colors hover:bg-[#15803D] whitespace-nowrap shrink-0"
                >
                  <span>Join Now</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#pricing"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#C6DCCD] bg-white px-6 py-2.5 text-sm font-semibold text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#15803D] whitespace-nowrap shrink-0"
                >
                  View Plans · from ₹2,000/-
                </a>
              </div>
            </div>

            {/* Clean Architectural Sangli Branch Quick Access */}
            <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[#E2ECE5] pt-6 sm:grid-cols-2">
              {STUDIO_BRANCHES.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DCE8DF] bg-[#F7FBF8] px-4 py-3.5"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[#15803D]">
                      {branch.shortName} · {branch.floorTag.split('·')[1]?.trim() ?? branch.floorTag}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#071A10] tabular-nums">
                      {branch.phoneDisplay}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-xs font-semibold">
                    <a
                      href={`tel:+91${branch.phoneRaw}`}
                      aria-label={`Call Respire ${branch.shortName}`}
                      className="inline-flex items-center gap-1.5 text-[#15803D] transition-colors hover:text-[#071A10]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Directions to Respire ${branch.shortName}`}
                      className="inline-flex items-center gap-1.5 text-[#3F594A] transition-colors hover:text-[#16A34A]"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Directions</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Full-Height Luxury Architectural Gym Photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl border border-[#DCE8DF] bg-[#F4FAF6] sm:min-h-[440px]">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Respire Fitness Sangli sunlit main strength floor and green sprint track"
                fallbackTitle="Respire Fitness Main Floor"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Architectural Metrics Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E2ECE5] pt-8 lg:grid-cols-4">
          {KEY_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-[#E4EFE7] bg-[#F8FBF9] px-5 py-4"
            >
              <p className="font-display text-3xl font-bold tracking-[-0.03em] text-[#071A10] tabular-nums sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#15803D]">{metric.label}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#526D5D]">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
