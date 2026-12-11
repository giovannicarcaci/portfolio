export type Locale = 'it' | 'en'

export interface ReelItem {
  id: string
  title: string
  category: string
  description: string
  videoSrc: string
  software: string[]
}

export interface PackageItem {
  id: string
  name: string
  subtitle: string
  price: string
  featured?: boolean
  features: string[]
}

export interface Collaboration {
  id: string
  name: string
  role?: string
  logoSrc: string
  visible: boolean
}

export interface SoftwareItem {
  name: string
  role: string
  primary: boolean
}

export interface ContactInfo {
  email: string
  instagramHandle: string
  instagramUrl: string
}

export interface SiteContent {
  brand: string
  about: {
    title: string
    headline: string
    bio: string
    highlights: string[]
    software: SoftwareItem[]
  }
  collaborations: {
    sectionTitle: string
    items: Collaboration[]
  }
  reels: ReelItem[]
  packages: PackageItem[]
  contact: ContactInfo
}

const SHARED_CONTACT: ContactInfo = {
  email: 'giovannicarcaci05@gmail.com',
  instagramHandle: '@carcacii.video',
  instagramUrl: 'https://instagram.com/carcacii.video',
}

export const CONTENT_BY_LOCALE: Record<Locale, SiteContent> = {
  it: {
    brand: 'Giovanni Carcaci',
    about: {
      title: 'Chi Sono',
      headline: 'Video Editor, Developer & Studente di Informatica',
      bio: 'Unisco precisione tecnica, ritmo narrativo e color grading in DaVinci Resolve Studio e CapCut Pro per trasformare ogni clip in un contenuto ad alta ritenzione.',
      highlights: [
        'Montaggio ad alta ritenzione per Reels, TikTok e YouTube',
        'Color grading cinematografico & sound design stratificato',
        'Approccio tecnico da Developer e studente di Informatica',
      ],
      software: [
        {
          name: 'DaVinci Resolve Studio',
          role: 'Color Grading, Editing & Sound Design',
          primary: true,
        },
        {
          name: 'CapCut Pro',
          role: 'Short-Form, Motion & Sottotitoli',
          primary: false,
        },
      ],
    },
    collaborations: {
      sectionTitle: 'Collaborazioni & Brand',
      items: [
        {
          id: 'collab-1',
          name: 'NoiStudiamo.it',
          role: 'EdTech & Short-Form Content',
          logoSrc: '/logos/noistudiamo.png',
          visible: true,
        },
        {
          id: 'collab-2',
          name: 'Partner Slot',
          role: 'Prossima collaborazione',
          logoSrc: '/logos/partner-slot.png',
          visible: false,
        },
      ],
    },
    reels: [
      {
        id: 'reel-1',
        title: 'Toyota GT86 — Night Run',
        category: 'Automotive / Reels',
        description:
          'Montaggio automotive ad alto impatto per Toyota GT86 con speed ramp, sound design stratificato e color grading cinematografico in DaVinci Resolve Studio.',
        videoSrc: '/videos/gt86-night.mp4',
        software: ['DaVinci Resolve Studio', 'CapCut Pro'],
      },
      {
        id: 'reel-2',
        title: 'Toyota GT86 — Rolling Shots',
        category: 'Automotive / Color',
        description:
          'Sequenza dinamica su Toyota GT86 con tagli a tempo di beat, transizioni fluide e look notturno contrastato.',
        videoSrc: '/videos/gt86-rolling.mp4',
        software: ['DaVinci Resolve Studio'],
      },
      {
        id: 'reel-3',
        title: 'NoiStudiamo.it — Edu Hook',
        category: 'EdTech / Short-Form',
        description:
          'Reel ad alta ritenzione per NoiStudiamo.it con hook visivo nei primi 3 secondi, sottotitoli dinamici e pacing ottimizzato per i social.',
        videoSrc: '/videos/noistudiamo-reel.mp4',
        software: ['CapCut Pro', 'DaVinci Resolve Studio'],
      },
    ],
    packages: [
      {
        id: 'pkg-1',
        name: '01. Short-Form Pack',
        subtitle: 'Ideale per Reels, TikTok e YouTube Shorts ad alto impatto.',
        price: 'Su richiesta',
        features: [
          'Montaggio dinamico ad alta ritenzione',
          'Sottotitoli animati e motion graphics',
          'Sound design ed effetti sonori dedicati',
          'Color correction e look coerente con il brand',
          'Ottimizzazione hook nei primi 3 secondi',
        ],
      },
      {
        id: 'pkg-2',
        name: '02. YouTube Long-Form',
        subtitle: 'Il formato completo per creator e canali che puntano alla crescita.',
        price: 'Su richiesta',
        featured: true,
        features: [
          'Storytelling strutturato e pacing cinematografico',
          'B-roll, grafiche informative e animazioni custom',
          'Color grading professionale in DaVinci Resolve Studio',
          'Mixaggio audio completo e riduzione rumori',
          'Revisioni incluse fino al risultato perfetto',
        ],
      },
      {
        id: 'pkg-3',
        name: '03. Brand & Commercial',
        subtitle: 'Produzione post-video su misura per aziende, lanci e campagne.',
        price: 'Su richiesta',
        features: [
          'Editing multi-formato (16:9, 9:16, 1:1)',
          'VFX, compositing e clean-up avanzato',
          'Color grading cinematografico dedicato',
          'Consegna master ad alta qualità per ogni piattaforma',
          'Supporto prioritario e workflow condiviso',
        ],
      },
    ],
    contact: SHARED_CONTACT,
  },
  en: {
    brand: 'Giovanni Carcaci',
    about: {
      title: 'About Me',
      headline: 'Video Editor, Developer & Computer Science Student',
      bio: 'I combine technical precision, narrative pacing, and color grading in DaVinci Resolve Studio and CapCut Pro to turn raw footage into high-retention content.',
      highlights: [
        'High-retention editing for Reels, TikTok, and YouTube',
        'Cinematic color grading & layered sound design',
        'Technical mindset as a Developer and CS student',
      ],
      software: [
        {
          name: 'DaVinci Resolve Studio',
          role: 'Color Grading, Editing & Sound Design',
          primary: true,
        },
        {
          name: 'CapCut Pro',
          role: 'Short-Form, Motion & Subtitles',
          primary: false,
        },
      ],
    },
    collaborations: {
      sectionTitle: 'Collaborations & Brands',
      items: [
        {
          id: 'collab-1',
          name: 'NoiStudiamo.it',
          role: 'EdTech & Short-Form Content',
          logoSrc: '/logos/noistudiamo.png',
          visible: true,
        },
        {
          id: 'collab-2',
          name: 'Partner Slot',
          role: 'Upcoming collaboration',
          logoSrc: '/logos/partner-slot.png',
          visible: false,
        },
      ],
    },
    reels: [
      {
        id: 'reel-1',
        title: 'Toyota GT86 — Night Run',
        category: 'Automotive / Reels',
        description:
          'High-impact automotive edit for Toyota GT86 featuring speed ramps, layered sound design, and cinematic color grading in DaVinci Resolve Studio.',
        videoSrc: '/videos/gt86-night.mp4',
        software: ['DaVinci Resolve Studio', 'CapCut Pro'],
      },
      {
        id: 'reel-2',
        title: 'Toyota GT86 — Rolling Shots',
        category: 'Automotive / Color',
        description:
          'Dynamic Toyota GT86 sequence with beat-synced cuts, seamless transitions, and a high-contrast night look.',
        videoSrc: '/videos/gt86-rolling.mp4',
        software: ['DaVinci Resolve Studio'],
      },
      {
        id: 'reel-3',
        title: 'NoiStudiamo.it — Edu Hook',
        category: 'EdTech / Short-Form',
        description:
          'High-retention reel for NoiStudiamo.it with a 3-second visual hook, dynamic subtitles, and social-optimized pacing.',
        videoSrc: '/videos/noistudiamo-reel.mp4',
        software: ['CapCut Pro', 'DaVinci Resolve Studio'],
      },
    ],
    packages: [
      {
        id: 'pkg-1',
        name: '01. Short-Form Pack',
        subtitle: 'Ideal for high-impact Reels, TikTok, and YouTube Shorts.',
        price: 'On request',
        features: [
          'Dynamic high-retention editing',
          'Animated subtitles & motion graphics',
          'Dedicated sound design and SFX',
          'Color correction matching your brand look',
          'First 3-second hook optimization',
        ],
      },
      {
        id: 'pkg-2',
        name: '02. YouTube Long-Form',
        subtitle: 'The complete format for creators and channels focused on growth.',
        price: 'On request',
        featured: true,
        features: [
          'Structured storytelling & cinematic pacing',
          'B-roll, info graphics, and custom animations',
          'Professional color grading in DaVinci Resolve Studio',
          'Full audio mixing and noise reduction',
          'Revisions included until the final result is right',
        ],
      },
      {
        id: 'pkg-3',
        name: '03. Brand & Commercial',
        subtitle: 'Tailored post-production for brands, launches, and campaigns.',
        price: 'On request',
        features: [
          'Multi-format editing (16:9, 9:16, 1:1)',
          'VFX, compositing, and advanced clean-up',
          'Dedicated cinematic color grading',
          'High-quality master delivery for every platform',
          'Priority support and shared workflow',
        ],
      },
    ],
    contact: SHARED_CONTACT,
  },
}

export const content: SiteContent = CONTENT_BY_LOCALE.it
