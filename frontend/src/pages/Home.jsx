import { useAuth } from "../context/AuthContext";
import SpotCard from "../components/ui/SpotCard";
import CodeBlock from "../components/ui/CodeBlock";
import HeroImage from "../components/ui/HeroImage";
import Button from "../components/ui/Button";
import SectionHead from "../components/ui/SectionHead";
import CursorGlow from "../components/ui/CursorGlow";
import usePageTitle from "../hooks/usePageTitle";
import { home, meta } from "../content/copy";

export default function Home() {
  usePageTitle(meta.homeTitle);
  const { name } = useAuth();
  const firstName = name?.trim() ? name.trim().split(" ")[0] : "";

  return (
    <div className="relative mx-auto max-w-6xl pb-16">
      <CursorGlow />

      <div className="relative z-10 space-y-12 md:space-y-16">
        {/* Greeting line above the hero block */}
        <div>
          <p className="font-sans text-sm text-muted">
            {home.greeting(firstName)}
          </p>
        </div>

        {/* Hero Block */}
        <SpotCard image className="bg-grid grid overflow-hidden md:grid-cols-2">
          <div className="flex flex-col justify-between p-4 sm:p-6 md:p-8">
            <CodeBlock
              lines={home.code}
              filename={home.codeFile}
              label={home.codeLabel}
            />
            <div className="mt-6">
              <Button to="/upload" full className="sm:w-auto">
                {home.verifyButton}
              </Button>
            </div>
          </div>
          <div className="relative h-60 md:h-auto md:min-h-[340px]">
            <HeroImage
              name="home-hero"
              alt={home.heroAlt}
              eager
              width={1200}
              height={800}
            />
          </div>
        </SpotCard>

        {/* Steps section */}
        <section className="space-y-8">
          <SectionHead
            title={home.steps.heading}
            support={home.steps.support}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {home.steps.items.map((step) => (
              <SpotCard key={step.n} className="p-6">
                <span className="font-mono text-sm text-accent">{step.n}</span>
                <h3 className="mt-6 text-2xl font-serif text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.line}</p>
              </SpotCard>
            ))}
          </div>
        </section>

        {/* Closing Line (no footer on Home) */}
        <div className="pt-8 pb-4 text-center">
          <p className="font-sans text-[13px] text-muted">
            {home.closing}
          </p>
        </div>
      </div>
    </div>
  );
}
