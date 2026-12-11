import { useEffect, useState } from 'react'
import { AboutAndClients } from './components/AboutAndClients'
import { ContactFooter } from './components/ContactFooter'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { NotFound } from './components/NotFound'
import { Packages } from './components/Packages'
import { Portfolio } from './components/Portfolio'

export function App() {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [pathname, setPathname] = useState(() => window.location.pathname)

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

  return (
    <div className="relative min-h-screen bg-[#07070A] text-[#F5F5F7]">
      <div aria-hidden="true" className="film-grain" />
      {pathname !== '/' ? (
        <NotFound onGoHome={handleGoHome} />
      ) : (
        <>
          <Navbar />
          <main>
            <Hero />
            <Portfolio />
            <AboutAndClients />
            <Packages onSelectPackage={setSelectedPackage} />
            <ContactFooter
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
