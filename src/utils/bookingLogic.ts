import {
  PERSONAL_TRAINING_PLANS,
  STUDIO_BRANCHES,
  type BranchId,
  type PersonalTrainingPlan,
  type TrainingFrequency,
} from '../data/studioData';

export interface PersonalTrainingPricing {
  amountInr: number;
  formattedPrice: string;
  frequencyLabel: string;
  alternateFormatted: string;
  dailyFormatted: string;
}

export interface EnquiryPlanOption {
  id: string;
  label: string;
  summaryTitle: string;
  priceDisplay: string;
  subLabel: string;
  isPersonalTraining: boolean;
}

export interface EnquiryFormValues {
  fullName: string;
  phone: string;
  branchId: BranchId;
  planId: string;
  frequency: TrainingFrequency;
  goal: string;
}

export interface EnquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof EnquiryFormValues, string>>;
}

export interface BmiResult {
  bmi: number;
  formattedBmi: string;
  category: 'Underweight' | 'Healthy' | 'Overweight' | 'Obese';
  advice: string;
  recommendedGoal: string;
  scalePercent: number;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}/-`;
}

export function calculatePersonalTrainingPrice(
  plan: PersonalTrainingPlan,
  frequency: TrainingFrequency,
): PersonalTrainingPricing {
  const amountInr =
    frequency === 'alternate' ? plan.alternateDaysPrice : plan.dailyPrice;

  return {
    amountInr,
    formattedPrice: formatInr(amountInr),
    frequencyLabel:
      frequency === 'alternate'
        ? `Alternate Days · ${plan.durationLabel}`
        : `Daily Personal Training · ${plan.durationLabel}`,
    alternateFormatted: formatInr(plan.alternateDaysPrice),
    dailyFormatted: formatInr(plan.dailyPrice),
  };
}

export function getBranchPlanOptions(
  branchId: BranchId,
  frequency: TrainingFrequency,
): EnquiryPlanOption[] {
  const branch = STUDIO_BRANCHES.find((b) => b.id === branchId) ?? STUDIO_BRANCHES[0];
  const membershipOptions: EnquiryPlanOption[] = branch.memberships.map((m) => ({
    id: m.id,
    label: `${m.duration} Membership — ${formatInr(m.priceInr)}`,
    summaryTitle: `${m.duration} Gym Membership`,
    priceDisplay: formatInr(m.priceInr),
    subLabel: `${m.perMonthNote} · ${m.savingsLabel}`,
    isPersonalTraining: false,
  }));

  const dayPassOption: EnquiryPlanOption = {
    id: `${branch.id}-day-pass`,
    label: `1-Day Trial Pass — ${formatInr(branch.dayPassPrice)}`,
    summaryTitle: '1-Day Trial Pass',
    priceDisplay: formatInr(branch.dayPassPrice),
    subLabel: branch.dayPassNote,
    isPersonalTraining: false,
  };

  const ptOptions: EnquiryPlanOption[] = PERSONAL_TRAINING_PLANS.filter(
    (p) => p.branchId === branch.id,
  ).map((pt) => {
    const pricing = calculatePersonalTrainingPrice(pt, frequency);
    return {
      id: pt.id,
      label: `${pt.name} — ${pricing.formattedPrice}`,
      summaryTitle: pt.name,
      priceDisplay: pricing.formattedPrice,
      subLabel: pricing.frequencyLabel,
      isPersonalTraining: true,
    };
  });

  return [...membershipOptions, dayPassOption, ...ptOptions];
}

export function resolveActivePlanOption(
  branchId: BranchId,
  planId: string,
  frequency: TrainingFrequency,
): EnquiryPlanOption {
  const options = getBranchPlanOptions(branchId, frequency);
  return options.find((o) => o.id === planId) ?? options[2] ?? options[0];
}

export function calculateBmi(heightCm: number, weightKg: number): BmiResult {
  const safeHeightM = Math.max(1.2, Math.min(2.3, heightCm / 100));
  const safeWeight = Math.max(30, Math.min(200, weightKg));
  const rawBmi = safeWeight / (safeHeightM * safeHeightM);
  const bmi = Math.round(rawBmi * 10) / 10;

  let category: BmiResult['category'];
  let advice: string;
  let recommendedGoal: string;

  if (bmi < 18.5) {
    category = 'Underweight';
    advice =
      'Focus on progressive strength training paired with calorie-dense nutrition guidance to build healthy lean mass.';
    recommendedGoal = 'Strength & Muscle';
  } else if (bmi < 25) {
    category = 'Healthy';
    advice =
      'Strong baseline. Combine calibrated strength work, functional conditioning, and mobility to elevate performance.';
    recommendedGoal = 'General Fitness';
  } else if (bmi < 30) {
    category = 'Overweight';
    advice =
      'Structured strength training with HIIT sprint circuits and nutrition direction will steadily reduce body fat while preserving muscle.';
    recommendedGoal = 'Weight Loss & Conditioning';
  } else {
    category = 'Obese';
    advice =
      'Start with dedicated 1-on-1 Personal Training for joint-safe progression, sustainable fat loss, and weekly accountability.';
    recommendedGoal = 'Personal Training';
  }

  // Clamp BMI visual marker across 15..38 range
  const scalePercent = Math.max(2, Math.min(98, ((bmi - 15) / (38 - 15)) * 100));

  return {
    bmi,
    formattedBmi: bmi.toFixed(1),
    category,
    advice,
    recommendedGoal,
    scalePercent,
  };
}

export function validateEnquiryForm(
  values: EnquiryFormValues,
): EnquiryValidationResult {
  const errors: Partial<Record<keyof EnquiryFormValues, string>> = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.phone = 'Please enter a valid 10-digit mobile number.';
  }

  if (values.branchId !== 'vishrambag' && values.branchId !== 'vijaynagar') {
    errors.branchId = 'Please choose Vishrambag or Vijaynagar branch.';
  }

  if (!values.planId.trim()) {
    errors.planId = 'Please select a membership or personal training plan.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateEnquiryReference(
  fullName: string,
  planId: string,
  branchId: BranchId,
): string {
  const cleanName = fullName
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');
  const branchCode = branchId === 'vijaynagar' ? 'VN' : 'VB';
  let hash = 0;
  const seed = `${fullName.trim().toLowerCase()}:${planId}:${branchId}`;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000;
  }
  const num = String(1000 + hash);
  return `RF-${branchCode}${cleanName}-${num}`;
}

export function buildWhatsAppEnquiryUrl(
  values: EnquiryFormValues,
  planSummary: EnquiryPlanOption,
  referenceCode: string,
): string {
  const branch =
    STUDIO_BRANCHES.find((b) => b.id === values.branchId) ?? STUDIO_BRANCHES[0];
  const message = [
    `Hello Respire Fitness (${branch.shortName} Branch),`,
    `Name: ${values.fullName.trim()}`,
    `Mobile: ${values.phone.trim()}`,
    `Plan: ${planSummary.summaryTitle} (${planSummary.priceDisplay})`,
    `Goal: ${values.goal}`,
    `Ref: ${referenceCode}`,
  ].join('\n');

  return `https://wa.me/91${branch.phoneRaw}?text=${encodeURIComponent(message)}`;
}
