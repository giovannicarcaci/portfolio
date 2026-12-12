export type Locale = 'it' | 'en'

export interface ReelItem {
  id: string
  title: string
  category: string
  description: string
  videoSrc: string
  poster?: string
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
  email: 'coming soon',
  instagramHandle: '@carcacii.video',
  instagramUrl: 'https://instagram.com/carcacii.video',
}

export const CONTENT_BY_LOCALE: Record<Locale, SiteContent> = {
  it: {
    brand: 'Giovanni Carcaci',
    about: {
      title: 'Chi Sono',
      headline: 'Video Editor & Software Developer (Studente di Informatica)',
      bio: 'Porto il metodo ingegneristico dello sviluppo software nella post-produzione video: pipeline ordinate, consegne puntuali e zero improvvisazione. Unisco sguardo cinematografico e controllo tecnico in DaVinci Resolve Studio e CapCut Pro per costruire montaggi solidi, dal primo hook all’ultimo frame.',
      highlights: [
        'Occhio creativo + metodo da Software Developer',
        'Consegne affidabili, workflow ordinato e zero ritardi',
        'Padronanza di DaVinci Resolve Studio e CapCut Pro',
      ],
      software: [
        {
          name: 'DaVinci Resolve Studio',
          role: 'Color Grading, Editing, Fusion VFX & Sound Design',
          primary: true,
        },
        {
          name: 'CapCut Pro',
          role: 'Short-Form, Motion Captions & Pacing Dinamico',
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
          name: 'Andrea Bonetti Photography',
          role: 'Foto & Set — Collaborazione su produzione e set',
          logoSrc: '/logos/andreabonetti.png',
          visible: true,
        },
      ],
    },
    reels: [
      {
        id: 'reel-1',
        title: 'Toyota GT86 — Fast Cinematic',
        category: 'Automotive / Reels',
        description:
          'Speed ramp calibrati al frame, sound design stratificato su motore e scarico e color grading notturno in DaVinci Resolve Studio per massimizzare l’impatto visivo.',
        videoSrc: '/videos/reel-1.mp4',
        software: ['DaVinci Resolve Studio', 'CapCut Pro'],
      },
      {
        id: 'reel-2',
        title: 'NoiStudiamo.it — Promo Launch',
        category: 'EdTech / Promo',
        description:
          'Apertura in aula universitaria, hook parlato nei primi 3 secondi, ritmo serrato e sottotitoli dinamici progettati per bloccare lo scroll e convertire.',
        videoSrc: '/videos/reel-2.mp4',
        software: ['CapCut Pro', 'DaVinci Resolve Studio'],
      },
      {
        id: 'reel-3',
        title: 'NoiStudiamo.it — Brand Campaign',
        category: 'Commercial / Reels',
        description:
          'Storytelling moderno, transizioni fluide e pulizia visiva calibrata per sostenere la retention dal primo frame fino alla call to action finale.',
        videoSrc: '/videos/reel-3.mp4',
        software: ['DaVinci Resolve Studio', 'CapCut Pro'],
      },
    ],
    packages: [
      {
        id: 'pkg-1',
        name: '01. Short-Form & Reels',
        subtitle: 'Per creator, brand e pagine che vogliono fermare lo scroll su Reels, TikTok e Shorts.',
        price: 'Su richiesta',
        features: [
          'Hook visivo e sonoro calibrato sui primi 3 secondi',
          'Tagli serrati, pattern interrupt e pacing ad alta retention',
          'Sottotitoli dinamici e micro-animazioni leggibili su mobile',
          'Sound design stratificato (SFX, riser, hit) e pulizia voce',
          'Color correction coerente con l’identità del profilo',
        ],
      },
      {
        id: 'pkg-2',
        name: '02. YouTube Long-Form',
        subtitle: 'Per creator e canali divulgativi o tech che puntano su watch time e crescita organica.',
        price: 'Su richiesta',
        featured: true,
        features: [
          'Intro ad alta ritenzione + storytelling strutturato per capitoli',
          'B-roll mirati, grafiche esplicative e animazioni custom',
          'Color grading cinematografico in DaVinci Resolve Studio',
          'Mixaggio audio bilanciato, riduzione rumori e musica su misura',
          'Workflow ordinato con revisioni mirate e consegna puntuale',
        ],
      },
      {
        id: 'pkg-3',
        name: '03. Commercial & Custom',
        subtitle: 'Per aziende, lanci prodotto e campagne adv che richiedono qualità da spot.',
        price: 'Su richiesta',
        features: [
          'Post-produzione completa con adattamento 16:9, 9:16 e 1:1',
          'Compositing, clean-up e VFX mirati in DaVinci Fusion',
          'Look development e color grading cinematografico dedicato',
          'Master ad alto bitrate ottimizzati per ads e piattaforme social',
          'Canale diretto, roadmap chiara e supporto prioritario',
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
          name: 'Andrea Bonetti Photography',
          role: 'Photo & Set — Production and on-set collaboration',
          logoSrc: '/logos/andreabonetti.png',
          visible: true,
        },
      ],
    },
    reels: [
      {
        id: 'reel-1',
        title: 'Toyota GT86 — Fast Cinematic',
        category: 'Automotive / Reels',
        description:
          'Frame-accurate speed ramps, layered engine and exhaust sound design, and night color grading in DaVinci Resolve Studio.',
        videoSrc: '/videos/reel-1.mp4',
        software: ['DaVinci Resolve Studio', 'CapCut Pro'],
      },
      {
        id: 'reel-2',
        title: 'NoiStudiamo.it — Promo Launch',
        category: 'EdTech / Promo',
        description:
          'University lecture hall opening, spoken hook in the first 3 seconds, tight pacing, and dynamic subtitles built to stop the scroll.',
        videoSrc: '/videos/reel-2.mp4',
        software: ['CapCut Pro', 'DaVinci Resolve Studio'],
      },
      {
        id: 'reel-3',
        title: 'NoiStudiamo.it — Brand Campaign',
        category: 'Commercial / Reels',
        description:
          'Modern storytelling, seamless transitions, and crisp visual polish engineered to maximize viewer retention.',
        videoSrc: '/videos/reel-3.mp4',
        software: ['DaVinci Resolve Studio', 'CapCut Pro'],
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
