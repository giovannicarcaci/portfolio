import { useEffect, useState } from 'react'
import { AboutAndClients } from './components/AboutAndClients'
import { ContactFooter } from './components/ContactFooter'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { NotFound } from './components/NotFound'
import { Packages } from './components/Packages'
import { Portfolio } from './components/Portfolio'
import { CONTENT_BY_LOCALE, type Locale } from './data/content'

const LOCALE_STORAGE_KEY = 'locale'

function getInitialLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (stored === 'it' || stored === 'en') {
      return stored
    }
  } catch {
    // Ignore storage access errors
  }
  return 'it'
}

export function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale)
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    document.documentElement.lang = locale
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      // Ignore storage access errors
    }
  }, [locale])

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleGoHome = () => {
    window.history.pushState({}, '', '/')
    setPathname('/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const currentContent = CONTENT_BY_LOCALE[locale]

  return (
    <div className="relative min-h-screen bg-[#07070A] text-[#F5F5F7]">
      <div aria-hidden="true" className="film-grain" />
      {pathname !== '/' ? (
        <NotFound locale={locale} onGoHome={handleGoHome} />
      ) : (
        <>
          <Navbar
            brand={currentContent.brand}
            locale={locale}
            onLocaleChange={setLocale}
          />
          <main>
            <Hero locale={locale} />
            <Portfolio locale={locale} reels={currentContent.reels} />
            <AboutAndClients
              locale={locale}
              about={currentContent.about}
              collaborations={currentContent.collaborations}
            />
            <Packages
              locale={locale}
              packages={currentContent.packages}
              onSelectPackage={setSelectedPackage}
            />
            <ContactFooter
              locale={locale}
              contact={currentContent.contact}
              selectedPackage={selectedPackage}
              onClearPackage={() => setSelectedPackage(null)}
            />
          </main>
        </>
      )}
    </div>
  )
}

export default App
