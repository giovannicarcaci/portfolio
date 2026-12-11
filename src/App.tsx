import { useState } from 'react'
import { AboutAndClients } from './components/AboutAndClients'
import { ContactFooter } from './components/ContactFooter'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Packages } from './components/Packages'
import { Portfolio } from './components/Portfolio'

export function App() {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-[#07070A] text-[#F5F5F7]">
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
    </div>
  )
}

export default App
