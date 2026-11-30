import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import {
  ENQUIRY_GOALS,
  STUDIO_BRANCHES,
  type BranchId,
  type TrainingFrequency,
} from '../data/studioData';
import {
  buildWhatsAppEnquiryUrl,
  generateEnquiryReference,
  getBranchPlanOptions,
  resolveActivePlanOption,
  validateEnquiryForm,
  type EnquiryFormValues,
} from '../utils/bookingLogic';

interface TrialFormSectionProps {
  selectedPlanId: string;
  selectedBranchId: BranchId;
  frequency: TrainingFrequency;
  selectedGoal: string;
  onPlanChange: (planId: string) => void;
  onBranchChange: (branchId: BranchId) => void;
  onFrequencyChange: (freq: TrainingFrequency) => void;
  onGoalChange: (goal: string) => void;
}

export default function TrialFormSection({
  selectedPlanId,
  selectedBranchId,
  frequency,
  selectedGoal,
  onPlanChange,
  onBranchChange,
  onFrequencyChange,
  onGoalChange,
}: TrialFormSectionProps) {
  const [values, setValues] = useState<EnquiryFormValues>({
    fullName: '',
    phone: '',
    branchId: selectedBranchId,
    planId: selectedPlanId,
    frequency,
    goal: selectedGoal,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryFormValues, string>>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const validOptions = getBranchPlanOptions(selectedBranchId, frequency);
    const matchesBranch = validOptions.some((o) => o.id === selectedPlanId);
    const nextPlanId = matchesBranch
      ? selectedPlanId
      : (validOptions[2]?.id ?? validOptions[0].id);

    setValues((prev) => ({
      ...prev,
      branchId: selectedBranchId,
      planId: nextPlanId,
      frequency,
      goal: selectedGoal,
    }));
  }, [selectedBranchId, selectedPlanId, frequency, selectedGoal]);

  const activeBranch =
    STUDIO_BRANCHES.find((b) => b.id === values.branchId) ?? STUDIO_BRANCHES[0];
  const branchOptions = getBranchPlanOptions(values.branchId, values.frequency);
  const activePlan = resolveActivePlanOption(values.branchId, values.planId, values.frequency);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateEnquiryForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmittedRef(
      generateEnquiryReference(values.fullName, activePlan.id, values.branchId),
    );
  };

  const whatsappDirectHref = submittedRef
    ? buildWhatsAppEnquiryUrl(values, activePlan, submittedRef)
    : activeBranch.whatsappUrl;

  return (
    <section
      id="branches"
      aria-labelledby="branches-heading"
      className="scroll-mt-20 border-t border-[#E2ECE5] bg-[#F5FAF6] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Luxury Section Header */}
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
              Sangli Destinations · Make Today Your Day 1
            </p>
          </div>
          <h2
            id="branches-heading"
            className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-5xl"
          >
            Two Signature{' '}
            <span className="font-serif font-medium italic text-[#16A34A]">Branches</span>
          </h2>
        </div>

        {/* Two Architectural Sangli Branch Cards (Exact Addresses, Timings, AC Schedule, Call, WhatsApp, Directions) */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {STUDIO_BRANCHES.map((branch) => {
            const isSelectedBranch = values.branchId === branch.id;

            return (
              <article
                key={branch.id}
                data-testid={`branch-card-${branch.id}`}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-7 transition-all sm:p-9 ${
                  isSelectedBranch
                    ? 'border-[#16A34A] shadow-[0_18px_46px_rgba(22,163,74,0.10)]'
                    : 'border-[#DCE8DF] hover:border-[#16A34A]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#15803D]">
                      Branch {branch.index} · {branch.floorTag}
                    </span>
                    {isSelectedBranch && (
                      <span className="font-mono text-[11px] font-semibold text-[#16A34A]">
                        Selected
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-[#071A10]">
                    {branch.name}
                  </h3>

                  <dl className="mt-6 space-y-4 border-t border-[#E6EFE9] pt-6 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-mono text-[11px] text-[#526D5D]">Address</dt>
                        <dd className="mt-0.5 leading-relaxed text-[#183325]">{branch.address}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-mono text-[11px] text-[#526D5D]">Gym &amp; AC Timings</dt>
                        <dd className="mt-0.5 font-medium text-[#183325] tabular-nums">
                          {branch.gymHours}
                        </dd>
                        <dd className="mt-0.5 text-xs text-[#4A6555]">{branch.acSchedule}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="font-mono text-[11px] text-[#526D5D]">Direct Phone</dt>
                        <dd className="mt-0.5">
                          <a
                            href={`tel:+91${branch.phoneRaw}`}
                            className="font-mono text-base font-semibold text-[#071A10] transition-colors hover:text-[#16A34A] tabular-nums"
                          >
                            {branch.phoneDisplay}
                          </a>
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-[#E6EFE9] pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      onBranchChange(branch.id);
                    }}
                    className={`inline-flex min-h-[42px] items-center justify-center rounded-full px-5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelectedBranch
                        ? 'bg-[#16A34A] text-white'
                        : 'border border-[#16A34A] bg-white text-[#15803D] hover:bg-[#16A34A] hover:text-white'
                    }`}
                  >
                    {isSelectedBranch ? 'Enquiring Here' : 'Select Branch'}
                  </button>

                  <a
                    href={`tel:+91${branch.phoneRaw}`}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#D4E4D9] bg-white px-4 py-2 text-xs font-semibold text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#15803D] whitespace-nowrap"
                  >
                    Call
                  </a>

                  <a
                    href={branch.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D4E4D9] bg-white px-4 py-2 text-xs font-semibold text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#15803D] whitespace-nowrap"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D4E4D9] bg-white px-4 py-2 text-xs font-semibold text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#15803D] whitespace-nowrap"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                    <span>Directions</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bespoke Concierge Enquiry Panel */}
        <div
          id="enquire"
          className="scroll-mt-24 mt-14 overflow-hidden rounded-2xl border border-[#DCE8DF] bg-white shadow-[0_18px_48px_rgba(7,26,16,0.05)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Live Selection Summary */}
            <div className="flex flex-col justify-between border-b border-[#E2ECE5] bg-[#F8FBF9] p-7 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#15803D]">
                  Direct Concierge Enquiry
                </p>
                <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-[#071A10]">
                  Selected Plan{' '}
                  <span className="font-serif font-medium italic text-[#16A34A]">Summary</span>
                </h3>

                <dl className="mt-8 space-y-5 border-t border-[#DCE9E0] pt-6 text-sm">
                  <div>
                    <dt className="font-mono text-[11px] text-[#526D5D]">Selected Branch</dt>
                    <dd className="mt-1 font-semibold text-[#071A10]">{activeBranch.name}</dd>
                    <dd className="mt-0.5 text-xs leading-relaxed text-[#4A6555]">
                      {activeBranch.address}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[11px] text-[#526D5D]">Selected Plan &amp; Goal</dt>
                    <dd className="mt-1 font-semibold text-[#071A10]">{activePlan.summaryTitle}</dd>
                    <dd className="mt-0.5 font-mono text-xs text-[#15803D]">
                      {activePlan.subLabel} · {values.goal}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#CBE4D3] bg-white p-4">
                    <dt className="font-mono text-[11px] text-[#526D5D]">Tariff Amount</dt>
                    <dd className="mt-1 font-display text-4xl font-bold tracking-[-0.03em] text-[#16A34A] tabular-nums">
                      {activePlan.priceDisplay}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 border-t border-[#DCE9E0] pt-5">
                <p className="font-mono text-[11px] text-[#526D5D]">Direct Branch Desk</p>
                <a
                  href={`tel:+91${activeBranch.phoneRaw}`}
                  className="mt-1 inline-block font-mono text-lg font-semibold text-[#071A10] transition-colors hover:text-[#16A34A] tabular-nums"
                >
                  {activeBranch.phoneDisplay}
                </a>
              </div>
            </div>

            {/* Right Minimal Luxury Form / Confirmation */}
            <div className="p-7 sm:p-10 lg:col-span-7">
              {submittedRef ? (
                <div data-testid="trial-confirmation" className="py-4">
                  <div className="flex items-center gap-2.5 text-[#16A34A]">
                    <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold tracking-[0.12em]">
                      Enquiry Reference · {submittedRef}
                    </span>
                  </div>

                  <h4 className="mt-4 font-display text-3xl font-semibold text-[#071A10]">
                    Thank you, {values.fullName.trim()}.
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6555]">
                    Your enquiry for{' '}
                    <span className="font-semibold text-[#071A10]">{activePlan.summaryTitle}</span>{' '}
                    ({activePlan.priceDisplay}) at{' '}
                    <span className="font-semibold text-[#071A10]">{activeBranch.name}</span> is
                    ready.
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#E2ECE5] py-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-mono text-[11px] text-[#526D5D]">Branch</dt>
                      <dd className="mt-1 font-semibold text-[#071A10]">{activeBranch.name}</dd>
                      <dd className="mt-0.5 text-xs text-[#4A6555]">{activeBranch.address}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] text-[#526D5D]">Plan &amp; Goal</dt>
                      <dd className="mt-1 font-semibold text-[#071A10]">
                        {activePlan.summaryTitle} ({activePlan.priceDisplay})
                      </dd>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-[#15803D]">
                        {values.goal} · {activePlan.subLabel}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={whatsappDirectHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <a
                      href={`tel:+91${activeBranch.phoneRaw}`}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#16A34A] px-5 py-2.5 text-sm font-semibold text-[#15803D] transition-colors hover:bg-[#16A34A] hover:text-white"
                    >
                      Call {activeBranch.shortName} ({activeBranch.phoneRaw})
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#D4E4D9] px-5 py-2.5 text-sm font-semibold text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#15803D]"
                    >
                      Edit Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enq-full-name"
                        className="block text-xs font-semibold tracking-wide text-[#183325]"
                      >
                        Full Name
                      </label>
                      <input
                        id="enq-full-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={values.fullName}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, fullName: e.target.value }))
                        }
                        placeholder="Enter your full name"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'err-full-name' : undefined}
                        className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C9DDD0] bg-white px-4 py-2.5 text-sm text-[#071A10] placeholder:text-[#869B8E] focus:border-[#16A34A] focus:outline-none"
                      />
                      {errors.fullName && (
                        <p
                          id="err-full-name"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#DC2626]"
                        >
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enq-phone"
                        className="block text-xs font-semibold tracking-wide text-[#183325]"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="enq-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        placeholder="10-digit mobile number"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'err-phone' : undefined}
                        className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C9DDD0] bg-white px-4 py-2.5 text-sm text-[#071A10] placeholder:text-[#869B8E] focus:border-[#16A34A] focus:outline-none"
                      />
                      {errors.phone && (
                        <p
                          id="err-phone"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#DC2626]"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enq-branch"
                        className="block text-xs font-semibold tracking-wide text-[#183325]"
                      >
                        Select Branch
                      </label>
                      <select
                        id="enq-branch"
                        name="branchId"
                        value={values.branchId}
                        onChange={(e) => {
                          const next = e.target.value as BranchId;
                          onBranchChange(next);
                        }}
                        className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C9DDD0] bg-white px-4 py-2.5 text-sm text-[#071A10] focus:border-[#16A34A] focus:outline-none"
                      >
                        {STUDIO_BRANCHES.map((branch) => (
                          <option key={branch.id} value={branch.id}>
                            {branch.shortName} — {branch.floorTag}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="enq-goal"
                        className="block text-xs font-semibold tracking-wide text-[#183325]"
                      >
                        Training Goal
                      </label>
                      <select
                        id="enq-goal"
                        name="goal"
                        value={values.goal}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, goal: e.target.value }));
                          onGoalChange(e.target.value);
                        }}
                        className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C9DDD0] bg-white px-4 py-2.5 text-sm text-[#071A10] focus:border-[#16A34A] focus:outline-none"
                      >
                        {ENQUIRY_GOALS.map((goal) => (
                          <option key={goal} value={goal}>
                            {goal}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enq-plan"
                      className="block text-xs font-semibold tracking-wide text-[#183325]"
                    >
                      Membership or Personal Training Plan
                    </label>
                    <select
                      id="enq-plan"
                      name="planId"
                      value={activePlan.id}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, planId: e.target.value }));
                        onPlanChange(e.target.value);
                      }}
                      className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C9DDD0] bg-white px-4 py-2.5 text-sm text-[#071A10] focus:border-[#16A34A] focus:outline-none"
                    >
                      {branchOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activePlan.isPersonalTraining && (
                    <div>
                      <label
                        htmlFor="enq-frequency"
                        className="block text-xs font-semibold tracking-wide text-[#183325]"
                      >
                        Personal Training Frequency
                      </label>
                      <select
                        id="enq-frequency"
                        name="frequency"
                        value={values.frequency}
                        onChange={(e) => {
                          const nextFreq = e.target.value as TrainingFrequency;
                          setValues((prev) => ({ ...prev, frequency: nextFreq }));
                          onFrequencyChange(nextFreq);
                        }}
                        className="mt-2 min-h-[46px] w-full rounded-xl border border-[#C9DDD0] bg-white px-4 py-2.5 text-sm text-[#071A10] focus:border-[#16A34A] focus:outline-none"
                      >
                        <option value="alternate">Alternate Days (1 Month)</option>
                        <option value="daily">Daily Personal Training (1 Month)</option>
                      </select>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(22,163,74,0.24)] transition-colors hover:bg-[#15803D]"
                  >
                    Submit Branch Enquiry
                  </button>
                  <p className="text-center text-[11px] text-[#5E7668]">
                    Your enquiry generates a direct branch reference and optional WhatsApp desk link.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
