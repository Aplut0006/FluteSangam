export interface PreviewPageItem {
  pageNumber: number;
  title: string;
  subtitle: string;
  section: 'Guide' | 'Beginner' | 'Intermediate' | 'Practice Log';
  isUnlocked: boolean;
  imageUrl?: string;
}

export interface CurriculumModule {
  code: string;
  title: string;
  range: string;
  bpm: string;
  level: 'Beginner' | 'Intermediate';
}

export type StoreCurrency = 'INR' | 'USD';

export const ALANKARS_PDF_PRODUCT = {
  id: '100_alankars_pdf',
  slug: '/store/100_alankars-pdf',
  title: '100-Bansuri-Alankars-FluteSangam',
  headline: '100 Bansuri Alankars PDF',
  subtitle:
    'A structured, progressive 20-page riyaz workbook for Beginner & Intermediate Indian flute learners—featuring 100 unique swara patterns, a 6-hole bansuri fingering chart, BPM ladders, and a printable 30-day practice log.',
  priceInr: 99,
  pricePaise: 9900,
  priceUsd: 4.99,
  priceCents: 499,
  currency: 'INR' as StoreCurrency,
  pricing: {
    INR: {
      currency: 'INR' as StoreCurrency,
      amount: 9900,
      displayPrice: '₹99',
      receiptLabel: '₹99 INR',
    },
    USD: {
      currency: 'USD' as StoreCurrency,
      amount: 499,
      displayPrice: '$4.99',
      receiptLabel: '$4.99 USD',
    },
  },
  totalPages: 20,
  totalAlankars: 100,
  beginnerCount: 60,
  intermediateCount: 40,
  fileSizeLabel: '~752 KB',
  emailFilename: '100-Bansuri-Alankars-FluteSangam.pdf',
  supportEmail: 'flutesangam@gmail.com',
  highlights: [
    '20 cleanly formatted, print-ready pages (PDF)',
    '100 unique Alankars (60 Beginner + 40 Intermediate)',
    'Swara Notation Legend & Daily Riyaz Guide',
    '6-Hole Hindustani Bansuri Fingering Chart',
    'Curriculum Roadmap — All 100 Unique Alankars',
    'Practical Riyaz Tips for every single pattern',
    'Printable 30-Day Bansuri Riyaz Practice Log',
  ],
  modules: [
    {
      code: '1A',
      title: 'Foundational Scales & Repeated Swaras',
      range: '#01 – #12',
      bpm: '60–90 BPM',
      level: 'Beginner',
    },
    {
      code: '1B',
      title: 'Sequential Swara Runs & Pyramids',
      range: '#13 – #24',
      bpm: '70–100 BPM',
      level: 'Beginner',
    },
    {
      code: '1C',
      title: 'Step-Back, Zig-Zag & Vakra Patterns',
      range: '#25 – #36',
      bpm: '70–105 BPM',
      level: 'Beginner',
    },
    {
      code: '1D',
      title: 'Intervals, Skips & Anchor Drills',
      range: '#37 – #48',
      bpm: '65–100 BPM',
      level: 'Beginner',
    },
    {
      code: '1E',
      title: 'Breath Stamina, Ma–Pa Bridge & Mandra Saptak',
      range: '#49 – #60',
      bpm: '60–95 BPM',
      level: 'Beginner',
    },
    {
      code: '2A',
      title: 'Agile Paltas, Reverse Runs & Taan Prep',
      range: '#61 – #72',
      bpm: '90–130 BPM',
      level: 'Intermediate',
    },
    {
      code: '2B',
      title: 'Rhythmic Subdivisions & Layakari (3–8 Beats)',
      range: '#73 – #80',
      bpm: '85–125 BPM',
      level: 'Intermediate',
    },
    {
      code: '2C',
      title: 'Komal & Tivra Swara Drills (Thaat Foundations)',
      range: '#81 – #90',
      bpm: '75–115 BPM',
      level: 'Intermediate',
    },
    {
      code: '2D',
      title: 'Multi-Octave Sanchar, Meend, Khatka & Murki',
      range: '#91 – #100',
      bpm: '75–120 BPM',
      level: 'Intermediate',
    },
  ] as CurriculumModule[],
  previewPages: [
    {
      pageNumber: 1,
      title: 'Swara Notation Legend & Daily Riyaz Guide',
      subtitle: 'Cover, octave symbols, 3-speed BPM ladder & 25-minute routine',
      section: 'Guide',
      isUnlocked: true,
      imageUrl: '/assets/store/alankars-preview/page-1.png',
    },
    {
      pageNumber: 2,
      title: '6-Hole Hindustani Bansuri Fingering Chart',
      subtitle: 'Visual fingering diagram for S to S\' with Komal, Tivra & blowing pressure',
      section: 'Guide',
      isUnlocked: true,
      imageUrl: '/assets/store/alankars-preview/page-2.png',
    },
    {
      pageNumber: 3,
      title: 'Curriculum Roadmap & Alankars #01–#03',
      subtitle: 'Full 9-module index + opening Module 1A beginner exercises',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 4,
      title: 'Module 1A: Alankars #04 – #09',
      subtitle: 'Repeated swaras & PDF-exclusive beginner transitions',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 5,
      title: 'Module 1A–1B: Alankars #10 – #15',
      subtitle: 'Endurance taps & sequential 3-to-5 swara runs',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 6,
      title: 'Module 1B: Alankars #16 – #21',
      subtitle: '6-note sweeps, pyramids & full-scale starts',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 7,
      title: 'Module 1B–1C: Alankars #22 – #27',
      subtitle: 'Pyramidal wave drills & step-back zig-zag patterns',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 8,
      title: 'Module 1C: Alankars #28 – #33',
      subtitle: 'Vakra arches, interlocking patterns & melodic turns',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 9,
      title: 'Module 1C–1D: Alankars #34 – #39',
      subtitle: 'Dadra endurance, thirds, fourths & fifth interval leaps',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 10,
      title: 'Module 1D: Alankars #40 – #46',
      subtitle: 'Triad leaps, anchor notes & wide Taar Sa jumps',
      section: 'Beginner',
      isUnlocked: true,
      imageUrl: '/assets/store/alankars-preview/page-10.png',
    },
    {
      pageNumber: 11,
      title: 'Module 1D–1E: Alankars #47 – #52',
      subtitle: 'Ma–Pa bridge drills & breath stamina waves',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 12,
      title: 'Module 1E: Alankars #53 – #58',
      subtitle: 'Mandra Saptak (.P .D .N) grounding & bass tone control',
      section: 'Beginner',
      isUnlocked: false,
    },
    {
      pageNumber: 13,
      title: 'Part II Intermediate Start — Alankars #59–#63',
      subtitle: 'Bridge from Mandra Saptak into Module 2A Agile Paltas',
      section: 'Intermediate',
      isUnlocked: false,
    },
    {
      pageNumber: 14,
      title: 'Module 2A: Alankars #64 – #70',
      subtitle: 'Expanding jumps, woven braids & fast Drut taan prep',
      section: 'Intermediate',
      isUnlocked: false,
    },
    {
      pageNumber: 15,
      title: 'Module 2A–2B: Alankars #71 – #76',
      subtitle: 'Jhaptal & Rupak taal rhythmic subdivisions',
      section: 'Intermediate',
      isUnlocked: false,
    },
    {
      pageNumber: 16,
      title: 'Module 2B–2C: Alankars #77 – #82',
      subtitle: 'Keherwa/Dadra grooves, Tivra Ma (M^) & Komal swaras',
      section: 'Intermediate',
      isUnlocked: false,
    },
    {
      pageNumber: 17,
      title: 'Module 2C: Alankars #83 – #88',
      subtitle: 'Yaman, Kafi, Bhairav & Thaat foundation drills',
      section: 'Intermediate',
      isUnlocked: true,
      imageUrl: '/assets/store/alankars-preview/page-17.png',
    },
    {
      pageNumber: 18,
      title: 'Module 2C–2D: Alankars #89 – #94',
      subtitle: 'Multi-octave sanchar & expressive Meend glides',
      section: 'Intermediate',
      isUnlocked: false,
    },
    {
      pageNumber: 19,
      title: 'Module 2D: Alankars #95 – #100',
      subtitle: 'Khatka, Murki, Gamak pulses & benchmark finale (#100)',
      section: 'Intermediate',
      isUnlocked: false,
    },
    {
      pageNumber: 20,
      title: '30-Day Bansuri Riyaz Practice Log',
      subtitle: 'Printable tracker for daily alankar numbers, BPM & completion',
      section: 'Practice Log',
      isUnlocked: false,
    },
  ] as PreviewPageItem[],
};
