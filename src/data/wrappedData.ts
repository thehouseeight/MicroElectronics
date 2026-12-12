export type StampCategory = 'all' | 'milestones' | 'late-night' | 'multimodal';

export interface PassportStamp {
  id: string;
  serial: string;
  title: string;
  subtitle: string;
  category: Exclude<StampCategory, 'all'>;
  issuedDate: string;
  postmarkCity: string;
  metricValue: string;
  metricLabel: string;
  story: string;
  modelUsed: string;
  imageUrl?: string;
  accentHex: string;
}

export interface ModelUsageStat {
  id: string;
  name: string;
  family: string;
  prompts: number;
  sharePercent: number;
  avgLatencyMs: number;
  signatureUse: string;
  accentHex: string;
}

export interface HourlyActivityPoint {
  hour: number;
  prompts: number;
  builds: number;
  highlight: string;
}

export interface BuilderPassportProfile {
  id: string;
  builderName: string;
  handle: string;
  year: number;
  archetype: string;
  archetypeNote: string;
  appsShipped: number;
  promptsSent: number;
  tokensProcessedMillions: number;
  activeDays: number;
  longestStreakDays: number;
  peakHour: number;
  topModel: string;
  passportNumber: string;
  homeRegion: string;
}

export const GENERATED_ASSETS = {
  stampCosmos: '/src/assets/images/stamp_gemini_cosmos_1797052566703.jpg',
  stampRocket: '/src/assets/images/stamp_rocket_launch_1797052567170.jpg',
  stampLateNight: '/src/assets/images/stamp_late_night_desk_1797052567712.jpg',
  passportCover: '/src/assets/images/passport_foil_emblem_1797052567805.jpg',
} as const;

export const BUILDER_PRESETS: BuilderPassportProfile[] = [
  {
    id: 'midnight-architect',
    builderName: 'Elena Vance',
    handle: '@elenavance',
    year: 2026,
    archetype: 'Midnight Systems Architect',
    archetypeNote: 'Peak creative velocity between 1:00 AM and 3:00 AM, shipping full-stack prototypes faster than coffee cooled.',
    appsShipped: 57,
    promptsSent: 4280,
    tokensProcessedMillions: 18.4,
    activeDays: 248,
    longestStreakDays: 34,
    peakHour: 2,
    topModel: 'Gemini 4 Carbon',
    passportNumber: 'AIST-2026-0849',
    homeRegion: 'London · GMT',
  },
  {
    id: 'multimodal-director',
    builderName: 'Marcus Chen',
    handle: '@mchen_lab',
    year: 2026,
    archetype: 'Multimodal Stage Director',
    archetypeNote: 'Blended Veo motion, Lyria soundscapes, and real-time canvas apps into 39 interactive media experiences.',
    appsShipped: 39,
    promptsSent: 3190,
    tokensProcessedMillions: 24.7,
    activeDays: 212,
    longestStreakDays: 27,
    peakHour: 22,
    topModel: 'Gemini 4 Hydrogen',
    passportNumber: 'AIST-2026-1402',
    homeRegion: 'San Francisco · PST',
  },
  {
    id: 'rapid-prototyper',
    builderName: 'Sora Takahashi',
    handle: '@sora_builds',
    year: 2026,
    archetype: 'Velocity Prototyper',
    archetypeNote: 'Turned morning product hypotheses into live interactive tools before noon, averaging 2.4 shipped builds per week.',
    appsShipped: 94,
    promptsSent: 6810,
    tokensProcessedMillions: 31.2,
    activeDays: 309,
    longestStreakDays: 51,
    peakHour: 10,
    topModel: 'Gemini 4 Neon',
    passportNumber: 'AIST-2026-3190',
    homeRegion: 'Tokyo · JST',
  },
];

export const DEFAULT_HOURLY_ACTIVITY: HourlyActivityPoint[] = [
  { hour: 0, prompts: 310, builds: 6, highlight: 'Midnight refactors & schema cleanup' },
  { hour: 1, prompts: 395, builds: 8, highlight: 'Deep-focus UI layout experiments' },
  { hour: 2, prompts: 520, builds: 12, highlight: 'Peak 2am breakthroughs & 12 shipped builds' },
  { hour: 3, prompts: 280, builds: 5, highlight: 'Final polish before sleep' },
  { hour: 4, prompts: 95, builds: 1, highlight: 'Quiet hour — automated eval runs' },
  { hour: 5, prompts: 45, builds: 0, highlight: 'Lowest prompt cadence of the day' },
  { hour: 6, prompts: 60, builds: 1, highlight: 'Early espresso sketch prompts' },
  { hour: 7, prompts: 110, builds: 2, highlight: 'Morning spec drafting' },
  { hour: 8, prompts: 165, builds: 3, highlight: 'Daily standup prototype prep' },
  { hour: 9, prompts: 210, builds: 3, highlight: 'Component architecture & API wiring' },
  { hour: 10, prompts: 245, builds: 4, highlight: 'Mid-morning feature sprints' },
  { hour: 11, prompts: 220, builds: 2, highlight: 'Type-checking & edge-case debugging' },
  { hour: 12, prompts: 140, builds: 1, highlight: 'Lunchtime visual asset generation' },
  { hour: 13, prompts: 175, builds: 2, highlight: 'Interactive chart prototyping' },
  { hour: 14, prompts: 230, builds: 3, highlight: 'Afternoon multimodal experiments' },
  { hour: 15, prompts: 255, builds: 3, highlight: 'Design system typography passes' },
  { hour: 16, prompts: 215, builds: 2, highlight: 'Live API latency tuning' },
  { hour: 17, prompts: 180, builds: 1, highlight: 'Pre-dinner build verification' },
  { hour: 18, prompts: 130, builds: 1, highlight: 'Evening reading & prompt notes' },
  { hour: 19, prompts: 155, builds: 2, highlight: 'Second-wind concept sketches' },
  { hour: 20, prompts: 225, builds: 3, highlight: 'Side-project canvas prototypes' },
  { hour: 21, prompts: 290, builds: 4, highlight: 'Audio & motion choreography' },
  { hour: 22, prompts: 340, builds: 5, highlight: 'Nightly build-and-ship cadence' },
  { hour: 23, prompts: 360, builds: 7, highlight: 'The quiet runway into 2am flow' },
];

export const MODEL_MASTERY_STATS: ModelUsageStat[] = [
  {
    id: 'carbon',
    name: 'Gemini 4 Carbon',
    family: 'Flagship Reasoning',
    prompts: 1840,
    sharePercent: 43,
    avgLatencyMs: 640,
    signatureUse: 'Complex multi-file app architecture & state machines',
    accentHex: '#4285F4',
  },
  {
    id: 'hydrogen',
    name: 'Gemini 4 Hydrogen',
    family: 'Balanced Multimodal',
    prompts: 1120,
    sharePercent: 26,
    avgLatencyMs: 410,
    signatureUse: 'Interactive UI iteration & visual critique loops',
    accentHex: '#60A5FA',
  },
  {
    id: 'neon',
    name: 'Gemini 4 Neon',
    family: 'High-Speed Flash',
    prompts: 760,
    sharePercent: 18,
    avgLatencyMs: 190,
    signatureUse: 'Real-time autocomplete, structured JSON & instant previews',
    accentHex: '#F59E0B',
  },
  {
    id: 'nano-banana',
    name: 'Nano Banana',
    family: 'Image Generation',
    prompts: 340,
    sharePercent: 8,
    avgLatencyMs: 2800,
    signatureUse: 'Editorial stamp illustrations, product shots & textures',
    accentHex: '#A78BFA',
  },
  {
    id: 'veo-lyria',
    name: 'Veo & Lyria',
    family: 'Video & Soundscape',
    prompts: 220,
    sharePercent: 5,
    avgLatencyMs: 4200,
    signatureUse: 'Motion teasers, ambient launch audio & spatial sound',
    accentHex: '#34D399',
  },
];

export const PASSPORT_STAMPS: PassportStamp[] = [
  {
    id: 'stamp-01',
    serial: 'No. 01 · AIST-26',
    title: 'Remember Everything',
    subtitle: 'First Prompt of 2026',
    category: 'milestones',
    issuedDate: '04 Jan 2026',
    postmarkCity: 'AI STUDIO · ORIGIN',
    metricValue: '00:14',
    metricLabel: 'First build timestamp',
    story:
      'Opened a blank workspace four days into the new year and drafted an interactive audio spectrum visualizer in a single evening.',
    modelUsed: 'Gemini 4 Carbon',
    imageUrl: GENERATED_ASSETS.stampCosmos,
    accentHex: '#4285F4',
  },
  {
    id: 'stamp-02',
    serial: 'No. 02 · 02:00 AM',
    title: 'The 2AM Club',
    subtitle: 'Late-Night Flow State',
    category: 'late-night',
    issuedDate: '19 Mar 2026',
    postmarkCity: 'NIGHT SHIFT · GMT',
    metricValue: '520',
    metricLabel: 'Prompts at 2 AM',
    story:
      'Your single sharpest hour of the year. Twelve distinct web apps reached first working render between 2:00 AM and 2:59 AM.',
    modelUsed: 'Gemini 4 Hydrogen',
    imageUrl: GENERATED_ASSETS.stampLateNight,
    accentHex: '#F59E0B',
  },
  {
    id: 'stamp-03',
    serial: '57 APPS · 26',
    title: 'Orbital Shipper',
    subtitle: 'Milestone Build Velocity',
    category: 'milestones',
    issuedDate: '11 Nov 2026',
    postmarkCity: 'DEPLOY · PROD',
    metricValue: '57',
    metricLabel: 'Apps shipped in 2026',
    story:
      'Crossed the 50-app threshold with a full-stack spatial presentation builder, maintaining clean builds across 34 consecutive days.',
    modelUsed: 'Gemini 4 Carbon',
    imageUrl: GENERATED_ASSETS.stampRocket,
    accentHex: '#60A5FA',
  },
  {
    id: 'stamp-04',
    serial: 'No. 04 · LIVE API',
    title: 'Zero-Latency Voice',
    subtitle: 'Real-Time Multimodal',
    category: 'multimodal',
    issuedDate: '27 May 2026',
    postmarkCity: 'STREAM · LIVE',
    metricValue: '190 ms',
    metricLabel: 'Median response',
    story:
      'Built a bidirectional voice rehearsal coach using low-latency audio streaming and real-time transcript cues.',
    modelUsed: 'Gemini 4 Neon',
    accentHex: '#34D399',
  },
  {
    id: 'stamp-05',
    serial: 'No. 05 · CANVAS',
    title: 'Visual Atelier',
    subtitle: 'Bespoke Asset Craft',
    category: 'multimodal',
    issuedDate: '08 Aug 2026',
    postmarkCity: 'RENDER · STUDIO',
    metricValue: '340',
    metricLabel: 'Generated visual frames',
    story:
      'Generated editorial stamp engravings, product dioramas, and interactive museum exhibition plates directly inside the studio.',
    modelUsed: 'Nano Banana',
    accentHex: '#A78BFA',
  },
  {
    id: 'stamp-06',
    serial: 'No. 06 · STREAK',
    title: 'Unbroken Meridian',
    subtitle: '34-Day Build Streak',
    category: 'late-night',
    issuedDate: '14 Oct 2026',
    postmarkCity: 'CADENCE · 34D',
    metricValue: '34 d',
    metricLabel: 'Consecutive active days',
    story:
      'Thirty-four straight days of prompting, refining, and shipping — turning small midnight sketches into production utilities.',
    modelUsed: 'Gemini 4 Carbon',
    accentHex: '#4285F4',
  },
];

export interface KineticBeat {
  id: string;
  durationMs: number;
  kicker: string;
  leftWord?: string;
  centerLabel?: string;
  rightWord?: string;
  highlightWord?: string;
  headline: string;
  caption: string;
  stampId?: string;
  ambientTone: 'obsidian' | 'cobalt' | 'amber';
}

export const KINETIC_BEATS: KineticBeat[] = [
  {
    id: 'beat-remember',
    durationMs: 2600,
    kicker: '2026 Builder Retrospective',
    headline: 'remember everything',
    highlightWord: 'everything',
    caption: 'Every late-night prototype, refactor, and milestone kept in one passport.',
    ambientTone: 'amber',
  },
  {
    id: 'beat-built',
    durationMs: 2600,
    kicker: 'Chapter 01 · Origin',
    headline: 'you built this',
    highlightWord: 'built',
    caption: 'From blank canvas to deployed applications across 248 active studio days.',
    ambientTone: 'cobalt',
  },
  {
    id: 'beat-2am',
    durationMs: 2800,
    kicker: 'Chapter 02 · Cadence',
    headline: 'the 2am ideas.',
    highlightWord: '2am',
    caption: 'Your sharpest breakthroughs landed after midnight when the noise faded.',
    ambientTone: 'amber',
  },
  {
    id: 'beat-prompt',
    durationMs: 3200,
    kicker: 'Chapter 03 · Prompt Craft',
    leftWord: 'every',
    rightWord: 'prompt.',
    headline: 'every prompt.',
    stampId: 'stamp-01',
    caption: '4,280 prompts refined across Carbon, Hydrogen, Neon, and Nano Banana.',
    ambientTone: 'cobalt',
  },
  {
    id: 'beat-build',
    durationMs: 3200,
    kicker: 'Chapter 04 · Shipped',
    leftWord: 'every',
    rightWord: 'build.',
    headline: 'every build.',
    stampId: 'stamp-03',
    caption: '57 working applications launched — each stamped with its own postmark.',
    ambientTone: 'amber',
  },
  {
    id: 'beat-count',
    durationMs: 3000,
    kicker: 'Chapter 05 · Passport Ready',
    headline: 'if you lost count.',
    highlightWord: 'count.',
    caption: 'Your interactive 2026 Builder Passport is open for inspection below.',
    ambientTone: 'cobalt',
  },
];

export interface PresentationSlide {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  speakerNotes: string;
}

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    id: 'slide-intro',
    chapterNumber: '01',
    title: 'Remember Everything',
    subtitle: 'Your 2026 year in Google AI Studio, distilled into one living presentation.',
    speakerNotes:
      'Open with the kinetic headline and highlight the builder’s annual volume: total apps shipped, prompts crafted, and unbroken active streak.',
  },
  {
    id: 'slide-cadence',
    chapterNumber: '02',
    title: 'The 2AM Ideas',
    subtitle: '24-hour creative cadence showing when prototypes turned into shipped software.',
    speakerNotes:
      'Walk through the hourly histogram. Point out how peak momentum clusters around late-night deep work.',
  },
  {
    id: 'slide-models',
    chapterNumber: '03',
    title: 'Every Prompt & Model',
    subtitle: 'How Gemini 4 Carbon, Hydrogen, Neon, and multimodal models shared the workload.',
    speakerNotes:
      'Contrast flagship reasoning latency with high-speed Neon iteration and Nano Banana visual crafting.',
  },
  {
    id: 'slide-stamps',
    chapterNumber: '04',
    title: 'Every Build, Stamped',
    subtitle: 'Six milestone postage stamps commemorating key breakthroughs of 2026.',
    speakerNotes:
      'Click any stamp to reveal its serial number, postmark date, and the build story behind it.',
  },
  {
    id: 'slide-passport',
    chapterNumber: '05',
    title: '3D Builder Passport',
    subtitle: 'Tilt, open, and inspect your official 2026 Builder Passport booklet.',
    speakerNotes:
      'Demonstrate the 3D cover flip, dynamic Machine-Readable Zone (MRZ), and interactive visa stamp pages.',
  },
];
