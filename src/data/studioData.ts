export type TrainingFrequency = 'alternate' | 'daily';
export type BranchId = 'vishrambag' | 'vijaynagar';
export type GalleryCategory = 'All' | 'Strength' | 'Cardio' | 'Studio' | 'Recovery';

export interface MembershipTier {
  id: string;
  duration: string;
  months: number;
  priceInr: number;
  perMonthNote: string;
  savingsLabel: string;
  featured?: boolean;
  includes: string[];
}

export interface PersonalTrainingPlan {
  id: string;
  branchId: BranchId;
  code: string;
  name: string;
  subtitle: string;
  alternateDaysPrice: number;
  dailyPrice: number;
  durationLabel: string;
  featured?: boolean;
}

export interface BranchInfo {
  id: BranchId;
  index: string;
  floorTag: string;
  name: string;
  shortName: string;
  address: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappUrl: string;
  mapsUrl: string;
  gymHours: string;
  acSchedule: string;
  dayPassPrice: number;
  dayPassNote: string;
  terms: string[];
  memberships: MembershipTier[];
}

export interface WhyPillar {
  index: string;
  title: string;
  description: string;
}

export interface TrainingProgram {
  id: string;
  index: string;
  title: string;
  level: string;
  duration: string;
  summary: string;
  goalLabel: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategory, 'All'>;
  imageUrl: string;
  imageAlt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const RESPIRE_LOGO_URL = '/assets/aistudio/image_f79fcce1.png';
export const HERO_IMAGE_URL = '/assets/images/respire_hero_floor_1795494304497.jpg';
export const FACILITY_FEATURE_IMAGE_URL =
  '/assets/images/respire_cardio_views_1795494304600.jpg';

const COMMON_MEMBERSHIP_INCLUDES = [
  'Full gym floor access',
  'Strength, cardio & functional zones',
  'Lockers, changing rooms & showers',
  'Trainer guidance on the floor',
];

/**
 * Official Respire Fitness Sangli branch details, timings, memberships & terms.
 */
export const STUDIO_BRANCHES: BranchInfo[] = [
  {
    id: 'vishrambag',
    index: '01',
    floorTag: '7th Floor · R City Mall',
    name: 'Respire Vishrambag Branch',
    shortName: 'Vishrambag',
    address: '7th Floor, R City Mall, Opp. Safa Bakery, Vishrambag, Sangli',
    phoneDisplay: '+91 77980 01777',
    phoneRaw: '7798001777',
    whatsappUrl: 'https://wa.me/917798001777',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Respire%20Fitness%20R%20City%20Mall%20Vishrambag%20Sangli',
    gymHours: '5:30 AM – 10:00 PM',
    acSchedule: 'AC is shut down daily from 12:00 PM – 4:00 PM',
    dayPassPrice: 500,
    dayPassNote: 'Walk-in 1-Day Trial Pass (no free trial)',
    terms: [
      'All fees are received strictly in advance.',
      'Membership fees are non-refundable.',
    ],
    memberships: [
      {
        id: 'vb-1m',
        duration: '1 Month',
        months: 1,
        priceInr: 5500,
        perMonthNote: 'Billed monthly',
        savingsLabel: 'Flexible start',
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
      {
        id: 'vb-3m',
        duration: '3 Months',
        months: 3,
        priceInr: 14000,
        perMonthNote: '₹4,667 / month',
        savingsLabel: 'Save ₹2,500',
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
      {
        id: 'vb-6m',
        duration: '6 Months',
        months: 6,
        priceInr: 20000,
        perMonthNote: '₹3,333 / month',
        savingsLabel: 'Most Popular · Save ₹13,000',
        featured: true,
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
      {
        id: 'vb-12m',
        duration: '1 Year',
        months: 12,
        priceInr: 30000,
        perMonthNote: '₹2,500 / month',
        savingsLabel: 'Best Value · Save ₹36,000',
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
    ],
  },
  {
    id: 'vijaynagar',
    index: '02',
    floorTag: '3rd Floor · Krishna Heights',
    name: 'Respire Vijaynagar Branch',
    shortName: 'Vijaynagar',
    address: '3rd Floor, Krishna Heights, Opp. KFC, Sangli-Miraj Road, Vijaynagar, Sangli',
    phoneDisplay: '+91 91728 48777',
    phoneRaw: '9172848777',
    whatsappUrl: 'https://wa.me/919172848777',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Respire%20Fitness%20Krishna%20Heights%20Vijaynagar%20Sangli',
    gymHours: '5:30 AM – 10:00 PM',
    acSchedule: 'AC runs 6:00 – 9:30 AM & 5:00 – 9:00 PM',
    dayPassPrice: 200,
    dayPassNote: 'Walk-in 1-Day Pass to experience the floor',
    terms: [
      'All fees are received strictly in advance.',
      'Membership fees are non-refundable & non-transferable.',
    ],
    memberships: [
      {
        id: 'vn-1m',
        duration: '1 Month',
        months: 1,
        priceInr: 2000,
        perMonthNote: 'Billed monthly',
        savingsLabel: 'Flexible start',
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
      {
        id: 'vn-3m',
        duration: '3 Months',
        months: 3,
        priceInr: 5000,
        perMonthNote: '₹1,667 / month',
        savingsLabel: 'Save ₹1,000',
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
      {
        id: 'vn-6m',
        duration: '6 Months',
        months: 6,
        priceInr: 8500,
        perMonthNote: '₹1,417 / month',
        savingsLabel: 'Most Popular · Save ₹3,500',
        featured: true,
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
      {
        id: 'vn-12m',
        duration: '1 Year',
        months: 12,
        priceInr: 13000,
        perMonthNote: '₹1,083 / month',
        savingsLabel: 'Best Value · Save ₹11,000',
        includes: COMMON_MEMBERSHIP_INCLUDES,
      },
    ],
  },
];

/**
 * Exact Personal Training packages & Trainer charges (INR, 1 Month) per branch.
 */
export const PERSONAL_TRAINING_PLANS: PersonalTrainingPlan[] = [
  {
    id: 'general-pt',
    branchId: 'vishrambag',
    code: 'Vishrambag · PT 01',
    name: 'General Personal Training',
    subtitle: 'Dedicated 1-on-1 coaching with custom workout structure',
    alternateDaysPrice: 7000,
    dailyPrice: 10000,
    durationLabel: '1 Month',
  },
  {
    id: 'premium-pt',
    branchId: 'vishrambag',
    code: 'Vishrambag · PT 02',
    name: 'Premium Personal Training',
    subtitle: 'Priority 1-on-1 transformation coaching & weekly progress tracking',
    alternateDaysPrice: 9000,
    dailyPrice: 13000,
    durationLabel: '1 Month',
    featured: true,
  },
  {
    id: 'junior-pt',
    branchId: 'vijaynagar',
    code: 'Vijaynagar · PT 01',
    name: 'Junior Personal Trainer',
    subtitle: '1-Month guided personal training at Vijaynagar branch',
    alternateDaysPrice: 4500,
    dailyPrice: 8000,
    durationLabel: '1 Month',
  },
  {
    id: 'senior-pt',
    branchId: 'vijaynagar',
    code: 'Vijaynagar · PT 02',
    name: 'Senior Personal Trainer',
    subtitle: '1-Month senior coach personal training at Vijaynagar branch',
    alternateDaysPrice: 5500,
    dailyPrice: 10000,
    durationLabel: '1 Month',
    featured: true,
  },
];

export const WHY_RESPIRE_PILLARS: WhyPillar[] = [
  {
    index: '01',
    title: 'Certified Coaches',
    description:
      'Experienced floor and personal trainers who coach lifting form and posture, not just count reps.',
  },
  {
    index: '02',
    title: 'Personalised Plans',
    description:
      'Goal-based training and nutrition structure built around your body, work schedule, and recovery.',
  },
  {
    index: '03',
    title: 'Premium Equipment',
    description:
      'Imported selectorised machines, calibrated free weights, Olympic racks, and an indoor green sprint track.',
  },
  {
    index: '04',
    title: 'Breath-Led Training',
    description:
      'Our signature approach: disciplined breathing mechanics to lift safer, sustain output, and recover faster.',
  },
  {
    index: '05',
    title: 'Clean & Safe',
    description:
      'Sanitised training floors, trained spotters, on-site first aid, lockers, and CCTV-monitored premises.',
  },
  {
    index: '06',
    title: 'Consistent Environment',
    description:
      'Spacious, uncrowded glass-fronted floors across Vishrambag and Vijaynagar designed for daily focus.',
  },
];

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    id: 'strength',
    index: '01',
    title: 'Strength & Muscle',
    level: 'All levels',
    duration: '60 min',
    summary:
      'Progressive overload with Olympic barbells, power racks, and calibrated plates built to develop real strength and lean mass.',
    goalLabel: 'Strength & Muscle',
  },
  {
    id: 'hiit',
    index: '02',
    title: 'HIIT & Functional',
    level: 'Group & Solo',
    duration: '45 min',
    summary:
      'High-output athletic circuits on our green sprint track and functional studio designed to accelerate fat loss and stamina.',
    goalLabel: 'Weight Loss & Conditioning',
  },
  {
    id: 'personal-training',
    index: '03',
    title: 'Personal Training',
    level: '1-on-1 Coaching',
    duration: 'Custom Plan',
    summary:
      'Dedicated coach attention with form correction, nutrition direction, and weekly progression tailored to your schedule.',
    goalLabel: 'Personal Training',
  },
  {
    id: 'yoga-mobility',
    index: '04',
    title: 'Yoga & Mobility',
    level: 'Beginner Friendly',
    duration: '50 min',
    summary:
      'Breath-led mobility flows that restore joint range, correct posture, and speed up recovery between demanding sessions.',
    goalLabel: 'Yoga & Mobility',
  },
];

export const ADDITIONAL_TRACKS: string[] = [
  'Weight Loss Program',
  'Zumba & Dance',
  'Cardio Zone',
  'Diet & Nutrition Guidance',
  'Group Classes',
];

export const FACILITY_AMENITIES: string[] = [
  'Fully Air-Conditioned',
  'Premium Strength Machines',
  'Green Sprint Track',
  'Functional Studio',
  'Steam Room & Showers',
  'Lockers & Changing Rooms',
  'Open-air Terrace Deck',
  'CCTV Secured',
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Strength',
  'Cardio',
  'Studio',
  'Recovery',
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'main-floor',
    title: 'Main Floor & Green Sprint Lane',
    caption: 'Sunlit strength racks alongside the signature indoor emerald sprint track.',
    category: 'Strength',
    imageUrl: '/assets/images/respire_hero_floor_1795494304497.jpg',
    imageAlt: 'Respire Fitness main floor with strength racks and green sprint lane',
  },
  {
    id: 'cardio-views',
    title: 'Panoramic Cardio Deck',
    caption: 'Commercial treadmill row overlooking floor-to-ceiling daylight windows.',
    category: 'Cardio',
    imageUrl: '/assets/images/respire_cardio_views_1795494304600.jpg',
    imageAlt: 'Respire Fitness cardio zone with commercial treadmills and panoramic windows',
  },
  {
    id: 'functional-studio',
    title: 'Functional & Turf Studio',
    caption: 'Kettlebell bay, mobility wall, and metered sprint turf for HIIT circuits.',
    category: 'Studio',
    imageUrl: '/assets/images/respire_functional_studio_1795494304227.jpg',
    imageAlt: 'Respire Fitness functional studio with kettlebells and green sprint turf',
  },
  {
    id: 'strength-bay',
    title: 'Olympic Lifting & Free Weights',
    caption: 'Calibrated racks, benches, and dedicated strength bays for focused training.',
    category: 'Strength',
    imageUrl: '/assets/images/respire_strength_bay_1795433261367.jpg',
    imageAlt: 'Respire Fitness Olympic lifting platform and free weight bay',
  },
  {
    id: 'conditioning-turf',
    title: 'Conditioning & Ergometers',
    caption: 'Rowing ergometers and athletic conditioning floor for stamina blocks.',
    category: 'Cardio',
    imageUrl: '/assets/images/respire_conditioning_turf_1795433266712.jpg',
    imageAlt: 'Respire Fitness conditioning turf and rowing ergometers',
  },
  {
    id: 'recovery-lounge',
    title: 'Steam & Recovery Lounge',
    caption: 'Quiet architectural recovery area designed for post-session decompression.',
    category: 'Recovery',
    imageUrl: '/assets/images/respire_breath_sanctuary_1795433262203.jpg',
    imageAlt: 'Respire Fitness calm architectural recovery lounge',
  },
];

export const ENQUIRY_GOALS: string[] = [
  'General Fitness',
  'Weight Loss & Conditioning',
  'Strength & Muscle',
  'Personal Training',
  'Yoga & Mobility',
];

export const STUDIO_FAQS: FaqItem[] = [
  {
    id: 'beginner',
    question: 'I am a complete beginner. Can I join Respire Fitness?',
    answer:
      'Yes. Most members begin with us as first-time gym-goers. Floor trainers guide your posture, machine setup, and lifting form from day one.',
  },
  {
    id: 'day-pass',
    question: 'Can I try the gym before taking a membership?',
    answer:
      'Yes, through our 1-Day Pass: ₹500/- at Vishrambag (there is no free trial) and ₹200/- at Vijaynagar. You can then upgrade to a 1-Month, 3-Month, 6-Month, or 1-Year plan.',
  },
  {
    id: 'timings',
    question: 'What are the gym and AC timings at both branches?',
    answer:
      'Both Vishrambag and Vijaynagar branches are open daily from 5:30 AM to 10:00 PM. At Vishrambag, AC is shut down daily from 12:00 PM to 4:00 PM. At Vijaynagar, AC runs from 6:00 – 9:30 AM and 5:00 – 9:00 PM.',
  },
  {
    id: 'refund',
    question: 'Are membership fees refundable or transferable?',
    answer:
      'All fees are received strictly in advance. Membership fees are non-refundable at both branches (and non-transferable at Vijaynagar).',
  },
  {
    id: 'best-value',
    question: 'Which membership plan offers the best monthly value?',
    answer:
      'The 1-Year membership delivers the lowest per-month rate (₹2,500/month at Vishrambag and ₹1,083/month at Vijaynagar), while the 6-Month plan is our most popular choice.',
  },
  {
    id: 'pt',
    question: 'How do Personal Training charges work?',
    answer:
      'Personal training is billed monthly with Alternate Days and Daily options: Vishrambag offers General PT (₹7,000/- Alt · ₹10,000/- Daily) and Premium PT (₹9,000/- Alt · ₹13,000/- Daily). Vijaynagar offers Junior PT (₹4,500/- Alt · ₹8,000/- Daily) and Senior PT (₹5,500/- Alt · ₹10,000/- Daily).',
  },
  {
    id: 'bring',
    question: 'What should I bring on my first day?',
    answer:
      'Comfortable workout clothing, clean indoor sports shoes, a small workout towel, and a water bottle.',
  },
];
