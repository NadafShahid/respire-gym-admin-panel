import { ArrowUpRight } from 'lucide-react';
import {
  ADDITIONAL_TRACKS,
  TRAINING_PROGRAMS,
  WHY_RESPIRE_PILLARS,
} from '../data/studioData';

interface DisciplinesSectionProps {
  onSelectGoal: (goalLabel: string) => void;
}

export default function DisciplinesSection({ onSelectGoal }: DisciplinesSectionProps) {
  return (
    <section
      id="programs"
      aria-labelledby="why-respire-heading"
      className="scroll-mt-20 border-t border-[#E2ECE5] bg-[#F5FAF6] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Part 1: Why Respire Architectural 6-Pillar Ledger */}
        <div className="flex flex-col gap-6 border-b border-[#DCE9E0] pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                Why Respire · Since 2012
              </p>
            </div>
            <h2
              id="why-respire-heading"
              className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-5xl"
            >
              A gym built around{' '}
              <span className="font-serif font-medium italic text-[#16A34A]">your results.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#466151]">
            No crowded floors, no guesswork. Just a disciplined, light-filled environment engineered
            to help you stay consistent and see lasting physical progress.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_RESPIRE_PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE8DF] bg-white p-6 sm:p-7"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[#16A34A]">
                  {pillar.index}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#071A10]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#466151]">{pillar.description}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Part 2: Pick Your Discipline (4 Structured Training Programs) */}
        <div className="mt-24 border-t border-[#DCE9E0] pt-20">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                  Training Programs
                </p>
              </div>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-5xl">
                Pick your{' '}
                <span className="font-serif font-medium italic text-[#16A34A]">discipline.</span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-[#466151]">
              Whether you want to build strength, drop body fat, improve mobility, or train 1-on-1
              with a dedicated coach, start with a clear track.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {TRAINING_PROGRAMS.map((program) => (
              <article
                key={program.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE8DF] bg-white p-7 transition-all hover:border-[#16A34A] hover:shadow-[0_14px_38px_rgba(22,163,74,0.08)] sm:p-9"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 font-mono text-xs text-[#526D5D]">
                    <span className="font-semibold text-[#15803D]">{program.index}</span>
                    <span>
                      {program.level} · {program.duration}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#071A10] sm:text-3xl">
                    {program.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#466151]">{program.summary}</p>
                </div>

                <div className="mt-7 border-t border-[#E6EFE9] pt-5">
                  <button
                    type="button"
                    onClick={() => onSelectGoal(program.goalLabel)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 text-xs font-semibold text-[#15803D] transition-colors hover:text-[#071A10] whitespace-nowrap"
                  >
                    <span>Join {program.title}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Unboxed Additional Tracks Ledger */}
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#DCE9E0] py-5 text-xs text-[#466151]">
            <span className="font-mono font-semibold text-[#15803D]">Also Included</span>
            {ADDITIONAL_TRACKS.map((track, idx) => (
              <span key={track} className="inline-flex items-center gap-4">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#16A34A]">
                    ·
                  </span>
                )}
                <span className="font-medium text-[#183325]">{track}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
