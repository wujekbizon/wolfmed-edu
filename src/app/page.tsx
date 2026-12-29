import Hero from "./_components/Hero"
import HomeNewYearBanner from './_components/HomeNewYearBanner'
import Contact from "./_components/Contact"
import Footer from "./_components/Footer"
import GradientOverlay from "@/components/GradientOverlay"
import { FloatingShapes } from "@/components/FloatingShapes"
import About from "./_components/About"
import EducationPathsSection from "./_components/EducationalPaths"
import Testimonials from "./_components/Testimonials"
import FloatingInstagram from "@/components/FloatingInstagram"
import { getPublicPageMetadata } from '@/helpers/getPublicPageMetadata'

export const metadata = getPublicPageMetadata('/')

export const dynamic = 'force-static'
export default function HomePage() {
  return (
    <div className="relative w-full bg-white">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <GradientOverlay />
        <FloatingShapes count={4} />
      </div>
      <div className="relative z-10 flex flex-col items-center w-full overflow-x-clip">
        <HomeNewYearBanner />
        <Hero />
        <EducationPathsSection />
        <Testimonials />
        <About />
        <Contact />
        <Footer />
      </div>
      <FloatingInstagram />
    </div>
  )
}
