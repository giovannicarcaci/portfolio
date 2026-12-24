import itContent from './it.json'
import enContent from './en.json'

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
  whatsappNumber: string
  whatsappUrl: string
}

export interface ScrollytellingCopy {
  leftTitle: string
  leftSubtitle: string
  rightCopy: string
}

export interface LandscapeShowcase {
  centerTitle: string
  centerSubtitle: string
  videos: ReelItem[]
}

export interface SiteContent {
  brand: string
  scrollytelling: ScrollytellingCopy
  landscapeShowcase: LandscapeShowcase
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

export const CONTENT_BY_LOCALE: Record<Locale, SiteContent> = {
  it: itContent,
  en: enContent,
}

export const content: SiteContent = CONTENT_BY_LOCALE.en
