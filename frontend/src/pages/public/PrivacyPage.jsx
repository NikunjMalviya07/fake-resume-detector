import Brand from "../../components/ui/Brand";
import Backdrop from "../../components/ui/Backdrop";
import SpotCard from "../../components/ui/SpotCard";
import LandingNavbar from "../../components/landing/LandingNavbar";
import Footer from "../../components/landing/Footer";
import usePageTitle from "../../hooks/usePageTitle";
import { BRAND_NAME, publicPagesCopy } from "../../content/copy";

export default function PrivacyPage() {
  usePageTitle(`Privacy Policy | ${BRAND_NAME}`);

  const items = [
    {
      title: "What we store",
      body: "The verification report, nothing more than needed [confirm]",
    },
    {
      title: "How long",
      body: "Resumes are deleted automatically after 30 days [confirm]",
    },
    {
      title: "Who can see it",
      body: "Only the HR account that uploaded it [confirm]",
    },
    {
      title: "Your control",
      body: "Delete any report permanently from History at any time [confirm]",
    },
    {
      title: "Security",
      body: "Encrypted in transit and at rest, never sold [confirm]",
    },
  ];

  return (
    <div className="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
      <Backdrop />
      <LandingNavbar />

      <main className="relative z-10 flex-1 mx-auto max-w-4xl px-4 py-16 sm:px-6 space-y-12">
        <div>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-ink">
            {publicPagesCopy.privacy.heading}
          </h1>
          <p className="mt-3 text-base text-muted">
            We prioritize strict data confidentiality and transparency in candidate verification.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <SpotCard key={item.title} className="p-6 space-y-2">
              <h2 className="font-serif text-xl text-ink">{item.title}</h2>
              <p className="text-sm text-muted leading-relaxed font-sans">{item.body}</p>
            </SpotCard>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
