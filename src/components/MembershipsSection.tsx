import { ArrowUpRight, Check } from 'lucide-react';
import {
  PERSONAL_TRAINING_PLANS,
  STUDIO_BRANCHES,
  type BranchId,
  type TrainingFrequency,
} from '../data/studioData';
import { calculatePersonalTrainingPrice, formatInr } from '../utils/bookingLogic';

interface MembershipsSectionProps {
  selectedBranchId: BranchId;
  onSelectBranch: (branchId: BranchId) => void;
  frequency: TrainingFrequency;
  onChangeFrequency: (freq: TrainingFrequency) => void;
  selectedPlanId: string;
  onSelectPlan: (planId: string, branchId: BranchId, freq?: TrainingFrequency) => void;
}

export default function MembershipsSection({
  selectedBranchId,
  onSelectBranch,
  frequency,
  onChangeFrequency,
  selectedPlanId,
  onSelectPlan,
}: MembershipsSectionProps) {
  const activeBranch =
    STUDIO_BRANCHES.find((b) => b.id === selectedBranchId) ?? STUDIO_BRANCHES[0];
  const activeBranchPtPlans = PERSONAL_TRAINING_PLANS.filter(
    (p) => p.branchId === activeBranch.id,
  );
  const otherBranchPtPlans = PERSONAL_TRAINING_PLANS.filter(
    (p) => p.branchId !== activeBranch.id,
  );
  const otherBranch =
    STUDIO_BRANCHES.find((b) => b.id !== activeBranch.id) ?? STUDIO_BRANCHES[1];

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="scroll-mt-20 border-t border-[#E2ECE5] bg-[#F5FAF6] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Editorial Pricing Header + Interactive Branch Switcher */}
        <div className="flex flex-col gap-8 border-b border-[#DCE9E0] pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                Membership &amp; Personal Training Tariff
              </p>
            </div>
            <h2
              id="pricing-heading"
              className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-5xl"
            >
              Clear, transparent{' '}
              <span className="font-serif font-medium italic text-[#16A34A]">pricing.</span>
            </h2>
            <p className="mt-3 text-sm text-[#466151]">
              Select your preferred Sangli branch to compare gym memberships, 1-day trial passes,
              and monthly personal training charges.
            </p>
          </div>

          {/* Interactive Branch Switcher Tabs */}
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <div
              role="tablist"
              aria-label="Choose Sangli branch pricing"
              className="inline-flex items-center rounded-full border border-[#CCE0D2] bg-white p-1"
            >
              {STUDIO_BRANCHES.map((branch) => {
                const isActive = branch.id === activeBranch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectBranch(branch.id)}
                    className={`min-h-[42px] rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#16A34A] text-white shadow-[0_2px_10px_rgba(22,163,74,0.28)]'
                        : 'text-[#355040] hover:text-[#071A10]'
                    }`}
                  >
                    {branch.shortName}
                  </button>
                );
              })}
            </div>
            <p className="font-mono text-[11px] text-[#526D5D]">
              Showing {activeBranch.name} · {activeBranch.floorTag}
            </p>
          </div>
        </div>

        {/* Part 1: Branch Gym Membership Grid (1M / 3M / 6M / 1Y) */}
        <div
          data-testid="membership-grid"
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {activeBranch.memberships.map((tier) => {
            const isSelected = selectedPlanId === tier.id;
            return (
              <article
                key={tier.id}
                data-testid={`membership-card-${tier.id}`}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border transition-all ${
                  tier.featured
                    ? 'border-[#16A34A] bg-white shadow-[0_18px_46px_rgba(22,163,74,0.10)]'
                    : 'border-[#DCE8DF] bg-white hover:border-[#16A34A]/50'
                }`}
              >
                <div
                  className={`h-1 w-full ${tier.featured ? 'bg-[#16A34A]' : 'bg-[#DCE8DF]'}`}
                  aria-hidden="true"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="font-mono text-[11px] font-medium text-[#15803D]">
                      {tier.savingsLabel}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#071A10]">
                      {tier.duration}
                    </h3>

                    <div className="mt-5 border-y border-[#E6EFE9] py-5">
                      <p className="font-display text-4xl font-bold tracking-[-0.03em] text-[#071A10] tabular-nums">
                        {formatInr(tier.priceInr)}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[#526D5D] tabular-nums">
                        {tier.perMonthNote}
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-xs text-[#355040]">
                      {tier.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                            aria-hidden="true"
                          />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(tier.id, activeBranch.id)}
                    className={`mt-7 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#071A10] text-white hover:bg-[#123321]'
                        : tier.featured
                          ? 'bg-[#16A34A] text-white shadow-[0_4px_14px_rgba(22,163,74,0.24)] hover:bg-[#15803D]'
                          : 'border border-[#16A34A] bg-white text-[#15803D] hover:bg-[#16A34A] hover:text-white'
                    }`}
                  >
                    <span>{isSelected ? `${tier.duration} Selected` : `Choose ${tier.duration}`}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* 1-Day Trial Pass Architectural Strip */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#DCE8DF] bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="font-mono text-[11px] font-medium text-[#15803D]">
              Single-Day Floor Access · {activeBranch.shortName}
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#071A10]">
              1-Day Trial Pass
            </h3>
            <p className="mt-0.5 text-xs text-[#4A6555]">{activeBranch.dayPassNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display text-3xl font-bold text-[#071A10] tabular-nums">
              {formatInr(activeBranch.dayPassPrice)}
            </span>
            <button
              type="button"
              onClick={() => onSelectPlan(`${activeBranch.id}-day-pass`, activeBranch.id)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#16A34A] bg-white px-5 py-2 text-xs font-semibold text-[#15803D] transition-colors hover:bg-[#16A34A] hover:text-white whitespace-nowrap"
            >
              <span>Book 1-Day Pass</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Part 2: Personal Training & Trainer Charges (Active Branch Primary + Quick View of Other Branch) */}
        <div id="personal-training" className="scroll-mt-24 mt-20 border-t border-[#DCE9E0] pt-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                  One-on-One Personal Training · {activeBranch.shortName}
                </p>
              </div>
              <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.025em] text-[#071A10] sm:text-4xl">
                Personal Training{' '}
                <span className="font-serif font-medium italic text-[#16A34A]">Charges</span>
              </h3>
            </div>

            {/* Frequency Segmented Toggle */}
            <div
              role="group"
              aria-label="Personal training frequency"
              className="inline-flex items-center self-start rounded-full border border-[#CCE0D2] bg-white p-1 md:self-auto"
            >
              <button
                type="button"
                onClick={() => onChangeFrequency('alternate')}
                aria-pressed={frequency === 'alternate'}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  frequency === 'alternate'
                    ? 'bg-[#16A34A] text-white'
                    : 'text-[#355040] hover:text-[#071A10]'
                }`}
              >
                Alternate Days
              </button>
              <button
                type="button"
                onClick={() => onChangeFrequency('daily')}
                aria-pressed={frequency === 'daily'}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  frequency === 'daily'
                    ? 'bg-[#16A34A] text-white'
                    : 'text-[#355040] hover:text-[#071A10]'
                }`}
              >
                Daily Personal Training
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2">
            {activeBranchPtPlans.map((plan) => {
              const pricing = calculatePersonalTrainingPrice(plan, frequency);
              const isSelected = selectedPlanId === plan.id;

              return (
                <article
                  key={plan.id}
                  data-testid={`plan-card-${plan.id}`}
                  className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-7 transition-all sm:p-9 ${
                    plan.featured
                      ? 'border-[#16A34A] shadow-[0_18px_46px_rgba(22,163,74,0.09)]'
                      : 'border-[#DCE8DF]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 font-mono text-[11px]">
                      <span className="font-semibold text-[#15803D]">{plan.code}</span>
                      <span className="text-[#526D5D]">{plan.durationLabel}</span>
                    </div>

                    <h4 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-[#071A10] sm:text-3xl">
                      {plan.name}
                    </h4>
                    <p className="mt-1.5 text-sm text-[#4A6555]">{plan.subtitle}</p>

                    <div className="mt-6 border-y border-[#E6EFE9] py-5">
                      <p className="font-mono text-[11px] text-[#526D5D]">
                        {frequency === 'alternate' ? 'Alternate Days Rate' : 'Daily Training Rate'}
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="font-display text-5xl font-bold tracking-[-0.03em] text-[#071A10] tabular-nums">
                          {pricing.formattedPrice}
                        </span>
                        <span className="font-mono text-xs text-[#526D5D]">/ 1 Month</span>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => onSelectPlan(plan.id, plan.branchId, 'alternate')}
                        className={`rounded-xl border p-4 text-left transition-colors ${
                          frequency === 'alternate'
                            ? 'border-[#16A34A] bg-[#F4FBF6]'
                            : 'border-[#E2ECE5] bg-white hover:border-[#16A34A]/50'
                        }`}
                      >
                        <p className="font-mono text-[11px] text-[#526D5D]">Alternate Days</p>
                        <p className="mt-1 font-display text-2xl font-bold text-[#071A10] tabular-nums">
                          {pricing.alternateFormatted}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectPlan(plan.id, plan.branchId, 'daily')}
                        className={`rounded-xl border p-4 text-left transition-colors ${
                          frequency === 'daily'
                            ? 'border-[#16A34A] bg-[#F4FBF6]'
                            : 'border-[#E2ECE5] bg-white hover:border-[#16A34A]/50'
                        }`}
                      >
                        <p className="font-mono text-[11px] text-[#526D5D]">Daily Training</p>
                        <p className="mt-1 font-display text-2xl font-bold text-[#071A10] tabular-nums">
                          {pricing.dailyFormatted}
                        </p>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id, plan.branchId, frequency)}
                    className={`mt-7 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#071A10] text-white hover:bg-[#123321]'
                        : plan.featured
                          ? 'bg-[#16A34A] text-white shadow-[0_6px_18px_rgba(22,163,74,0.22)] hover:bg-[#15803D]'
                          : 'border border-[#16A34A] bg-white text-[#15803D] hover:bg-[#16A34A] hover:text-white'
                    }`}
                  >
                    <span>{isSelected ? `${plan.name} Selected` : `Select ${plan.name}`}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>

          {/* Transparent Secondary Ledger for Other Branch PT Rates so ALL 4 PT Packages Are Always Visible */}
          <div
            id="trainer-charges"
            className="scroll-mt-24 mt-8 rounded-2xl border border-[#DCE8DF] bg-white p-6 sm:p-7"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-[11px] font-medium text-[#15803D]">
                  Also Available at {otherBranch.name}
                </p>
                <p className="mt-0.5 text-xs text-[#4A6555]">
                  {otherBranch.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectBranch(otherBranch.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 self-start text-xs font-semibold text-[#15803D] transition-colors hover:text-[#071A10] sm:self-auto whitespace-nowrap"
              >
                <span>Switch to {otherBranch.shortName} Pricing</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E6EFE9] pt-5 md:grid-cols-2">
              {otherBranchPtPlans.map((plan) => {
                const pricing = calculatePersonalTrainingPrice(plan, frequency);
                return (
                  <div
                    key={plan.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6EFE9] bg-[#F8FBF9] px-5 py-4"
                  >
                    <div>
                      <p className="font-display text-base font-semibold text-[#071A10]">
                        {plan.name}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[#4A6555] tabular-nums">
                        Alternate: {pricing.alternateFormatted} · Daily: {pricing.dailyFormatted}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPlan(plan.id, plan.branchId, frequency)}
                      className="inline-flex min-h-[36px] items-center rounded-full border border-[#CBE0D2] bg-white px-4 py-1 text-xs font-semibold text-[#15803D] transition-colors hover:border-[#16A34A] hover:bg-[#16A34A] hover:text-white whitespace-nowrap"
                    >
                      Select
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transparent Fee Policy */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#526D5D]">
            {activeBranch.terms.map((term, idx) => (
              <span key={term} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#16A34A]">
                    ·
                  </span>
                )}
                <span>{term}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
