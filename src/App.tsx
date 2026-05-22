import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import {
  AttackPathSection,
  CapabilitiesSection,
  FinalCtaSection,
  HeroSection,
  RedBlueSection,
  TelemetryBand,
  TrainingSection,
} from './components/sections/AtlasLandingSections';

export default function App() {
  return (
    <div className="atlas-page min-h-screen overflow-x-clip bg-atlas-background text-atlas-on-background">
      <a href="#main" className="skip-link">
        Əsas məzmuna keç
      </a>
      <Header />
      <main id="main" className="atlas-shell pt-15">
        <HeroSection />
        <TelemetryBand />
        <AttackPathSection />
        <CapabilitiesSection />
        <RedBlueSection />
        <TrainingSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
