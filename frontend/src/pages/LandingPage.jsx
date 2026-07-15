import Navbar from '../components/Navbar.jsx'
import Hero from '../components/Hero.jsx'
import FeaturesSection from '../components/FeaturesSection.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import Footer from '../components/Footer.jsx'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <FeaturesSection />
      <HowItWorks />
      <Footer />
    </div>
  )
}
