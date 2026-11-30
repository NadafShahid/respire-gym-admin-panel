import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { STUDIO_FAQS } from '../data/studioData';
import { calculateBmi } from '../utils/bookingLogic';

interface WellnessToolsSectionProps {
  onApplyRecommendedGoal: (goal: string) => void;
}

export default function WellnessToolsSection({
  onApplyRecommendedGoal,
}: WellnessToolsSectionProps) {
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(70);
  const [openFaqId, setOpenFaqId] = useState<string>(STUDIO_FAQS[0].id);

  const bmiResult = calculateBmi(heightCm, weightKg);

  return (
    <section
      id="wellness-tools"
      aria-labelledby="bmi-heading"
      className="scroll-mt-20 border-t border-[#E2ECE5] bg-white py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Part 1: Interactive Architectural BMI & Goal Advisor */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                Baseline Assessment Tool
              </p>
            </div>
            <h2
              id="bmi-heading"
              className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-5xl"
            >
              Know your{' '}
              <span className="font-serif font-medium italic text-[#16A34A]">starting point.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#466151]">
              Dial in your height and weight to check your BMI instantly and see which Respire
              training focus best fits your current baseline.
            </p>
            <button
              type="button"
              onClick={() => onApplyRecommendedGoal(bmiResult.recommendedGoal)}
              className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#16A34A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(22,163,74,0.22)] transition-colors hover:bg-[#15803D] whitespace-nowrap"
            >
              <span>Enquire for {bmiResult.recommendedGoal}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            data-testid="bmi-calculator"
            className="rounded-2xl border border-[#DCE8DF] bg-[#F5FAF6] p-7 sm:p-10 lg:col-span-7"
          >
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
              <div>
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="bmi-height-slider"
                    className="font-mono text-xs font-medium text-[#355040]"
                  >
                    Height
                  </label>
                  <span className="font-display text-2xl font-bold text-[#071A10] tabular-nums">
                    {heightCm} <span className="text-xs font-normal text-[#526D5D]">cm</span>
                  </span>
                </div>
                <input
                  id="bmi-height-slider"
                  type="range"
                  min={135}
                  max={215}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-[#16A34A]"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#637C6D] tabular-nums">
                  <span>135 cm</span>
                  <span>215 cm</span>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="bmi-weight-slider"
                    className="font-mono text-xs font-medium text-[#355040]"
                  >
                    Weight
                  </label>
                  <span className="font-display text-2xl font-bold text-[#071A10] tabular-nums">
                    {weightKg} <span className="text-xs font-normal text-[#526D5D]">kg</span>
                  </span>
                </div>
                <input
                  id="bmi-weight-slider"
                  type="range"
                  min={35}
                  max={145}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-[#16A34A]"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#637C6D] tabular-nums">
                  <span>35 kg</span>
                  <span>145 kg</span>
                </div>
              </div>
            </div>

            {/* Live BMI Readout + Scale */}
            <div className="mt-8 rounded-xl border border-[#DCE8DF] bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-[#526D5D]">Your Body Mass Index</p>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span
                      data-testid="bmi-value"
                      className="font-display text-5xl font-bold tracking-[-0.03em] text-[#071A10] tabular-nums"
                    >
                      {bmiResult.formattedBmi}
                    </span>
                    <span
                      data-testid="bmi-category"
                      className="font-mono text-sm font-semibold text-[#15803D]"
                    >
                      {bmiResult.category}
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-mono text-[11px] text-[#526D5D]">Suggested Focus</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#071A10]">
                    {bmiResult.recommendedGoal}
                  </p>
                </div>
              </div>

              {/* Clean Segmented Spectrum Bar */}
              <div className="mt-6">
                <div className="relative">
                  <div className="grid h-2 w-full grid-cols-4 overflow-hidden rounded-full bg-[#E5EFE8]">
                    <div className="bg-[#A7D7B8]" />
                    <div className="bg-[#16A34A]" />
                    <div className="bg-[#64B37E]" />
                    <div className="bg-[#2D5E40]" />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#071A10] shadow-sm transition-all duration-150"
                    style={{ left: `${bmiResult.scalePercent}%` }}
                  />
                </div>
                <div className="mt-2.5 flex justify-between font-mono text-[10px] text-[#5E7668]">
                  <span>Underweight</span>
                  <span>Healthy (18.5–24.9)</span>
                  <span>Overweight</span>
                  <span>Obese</span>
                </div>
              </div>

              <p className="mt-5 border-t border-[#E6EFE9] pt-4 text-xs leading-relaxed text-[#466151]">
                {bmiResult.advice}
              </p>
            </div>
          </div>
        </div>

        {/* Part 2: Official Respire Fitness Sangli FAQ Accordion */}
        <div id="faq" className="scroll-mt-24 mt-24 border-t border-[#E2ECE5] pt-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                  Frequently Asked Questions
                </p>
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-4xl">
                Everything you need{' '}
                <span className="font-serif font-medium italic text-[#16A34A]">before Day 1.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#466151]">
                Direct answers on timings, trial passes, AC hours, and personal training across both
                Sangli locations.
              </p>
              <div className="mt-6 space-y-1.5 border-t border-[#E2ECE5] pt-5 font-mono text-xs text-[#355040] tabular-nums">
                <p>
                  Vishrambag:{' '}
                  <a href="tel:+917798001777" className="font-semibold text-[#071A10] hover:text-[#16A34A]">
                    +91 77980 01777
                  </a>
                </p>
                <p>
                  Vijaynagar:{' '}
                  <a href="tel:+919172848777" className="font-semibold text-[#071A10] hover:text-[#16A34A]">
                    +91 91728 48777
                  </a>
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#E2ECE5] border-y border-[#E2ECE5] lg:col-span-8">
              {STUDIO_FAQS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="py-5">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                        className="flex w-full items-center justify-between gap-4 text-left text-base font-semibold text-[#071A10] transition-colors hover:text-[#15803D]"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#16A34A] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <p
                        id={`faq-panel-${item.id}`}
                        className="mt-3 pr-8 text-sm leading-relaxed text-[#466151]"
                      >
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
