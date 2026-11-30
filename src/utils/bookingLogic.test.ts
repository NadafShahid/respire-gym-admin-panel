import test from 'node:test';
import assert from 'node:assert/strict';
import { PERSONAL_TRAINING_PLANS, STUDIO_BRANCHES } from '../data/studioData';
import {
  buildWhatsAppEnquiryUrl,
  calculateBmi,
  calculatePersonalTrainingPrice,
  formatInr,
  generateEnquiryReference,
  getBranchPlanOptions,
  validateEnquiryForm,
} from './bookingLogic';

test('formatInr formats Indian Rupee charges cleanly', () => {
  assert.equal(formatInr(2000), '₹2,000/-');
  assert.equal(formatInr(7000), '₹7,000/-');
  assert.equal(formatInr(13000), '₹13,000/-');
  assert.equal(formatInr(30000), '₹30,000/-');
});

test('STUDIO_BRANCHES contains exact Vishrambag and Vijaynagar memberships, timings, and phones', () => {
  const vb = STUDIO_BRANCHES.find((b) => b.id === 'vishrambag')!;
  const vn = STUDIO_BRANCHES.find((b) => b.id === 'vijaynagar')!;

  assert.equal(vb.phoneRaw, '7798001777');
  assert.equal(vb.dayPassPrice, 500);
  assert.deepEqual(
    vb.memberships.map((m) => m.priceInr),
    [5500, 14000, 20000, 30000],
  );
  assert.match(vb.address, /7th Floor.*R City Mall.*Safa Bakery.*Vishrambag.*Sangli/i);

  assert.equal(vn.phoneRaw, '9172848777');
  assert.equal(vn.dayPassPrice, 200);
  assert.deepEqual(
    vn.memberships.map((m) => m.priceInr),
    [2000, 5000, 8500, 13000],
  );
  assert.match(vn.address, /3rd Floor.*Krishna Heights.*KFC.*Vijaynagar.*Sangli/i);
});

test('calculatePersonalTrainingPrice returns exact Respire Fitness Sangli PT rates', () => {
  const general = PERSONAL_TRAINING_PLANS.find((p) => p.id === 'general-pt')!;
  const premium = PERSONAL_TRAINING_PLANS.find((p) => p.id === 'premium-pt')!;
  const junior = PERSONAL_TRAINING_PLANS.find((p) => p.id === 'junior-pt')!;
  const senior = PERSONAL_TRAINING_PLANS.find((p) => p.id === 'senior-pt')!;

  assert.equal(calculatePersonalTrainingPrice(general, 'alternate').formattedPrice, '₹7,000/-');
  assert.equal(calculatePersonalTrainingPrice(general, 'daily').formattedPrice, '₹10,000/-');
  assert.equal(calculatePersonalTrainingPrice(premium, 'alternate').formattedPrice, '₹9,000/-');
  assert.equal(calculatePersonalTrainingPrice(premium, 'daily').formattedPrice, '₹13,000/-');
  assert.equal(calculatePersonalTrainingPrice(junior, 'alternate').formattedPrice, '₹4,500/-');
  assert.equal(calculatePersonalTrainingPrice(junior, 'daily').formattedPrice, '₹8,000/-');
  assert.equal(calculatePersonalTrainingPrice(senior, 'alternate').formattedPrice, '₹5,500/-');
  assert.equal(calculatePersonalTrainingPrice(senior, 'daily').formattedPrice, '₹10,000/-');
});

test('calculateBmi classifies body mass index accurately and suggests a Respire goal', () => {
  const healthy = calculateBmi(170, 70);
  assert.equal(healthy.formattedBmi, '24.2');
  assert.equal(healthy.category, 'Healthy');

  const underweight = calculateBmi(175, 52);
  assert.equal(underweight.category, 'Underweight');
  assert.equal(underweight.recommendedGoal, 'Strength & Muscle');

  const overweight = calculateBmi(170, 80);
  assert.equal(overweight.category, 'Overweight');
  assert.equal(overweight.recommendedGoal, 'Weight Loss & Conditioning');

  const obese = calculateBmi(165, 90);
  assert.equal(obese.category, 'Obese');
  assert.equal(obese.recommendedGoal, 'Personal Training');
});

test('validateEnquiryForm, reference code, and WhatsApp URL builder work end-to-end', () => {
  const invalid = validateEnquiryForm({
    fullName: '',
    phone: '123',
    branchId: 'vishrambag',
    planId: '',
    frequency: 'alternate',
    goal: 'General Fitness',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);

  const validValues = {
    fullName: 'Rutuja Chougule',
    phone: '9172848777',
    branchId: 'vijaynagar' as const,
    planId: 'vn-6m',
    frequency: 'daily' as const,
    goal: 'Strength & Muscle',
  };
  assert.equal(validateEnquiryForm(validValues).valid, true);

  const ref = generateEnquiryReference(
    validValues.fullName,
    validValues.planId,
    validValues.branchId,
  );
  assert.match(ref, /^RF-VNRUT-\d{4}$/);

  const options = getBranchPlanOptions('vijaynagar', 'daily');
  const selected = options.find((o) => o.id === 'vn-6m')!;
  const waUrl = buildWhatsAppEnquiryUrl(validValues, selected, ref);
  assert.ok(waUrl.startsWith('https://wa.me/919172848777?text='));
  assert.ok(decodeURIComponent(waUrl).includes('6 Months Gym Membership'));
  assert.ok(decodeURIComponent(waUrl).includes(ref));
});
