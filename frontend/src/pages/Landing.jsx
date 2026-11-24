import Backdrop from "../components/ui/Backdrop";
import LandingNavbar from "../components/landing/LandingNavbar";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import Checks from "../components/landing/Checks";
import CtaBand from "../components/landing/CtaBand";
import Footer from "../components/landing/Footer";
import usePageTitle from "../hooks/usePageTitle";
import { landing, meta } from "../content/copy";

export default function Landing() {
  usePageTitle(meta.landingTitle);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Backdrop />
      <div className="relative z-10">
        <LandingNavbar />
        <main>
          <Hero />
          <HowItWorks />
          <Checks />
          <p className="px-4 py-10 text-center text-muted">{landing.trust}</p>
          <CtaBand />
        </main>
        <Footer />
      </div>
    </div>
  );
}