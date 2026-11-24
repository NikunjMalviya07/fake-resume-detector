import Button from "../ui/Button";
import SpotCard from "../ui/SpotCard";
import CodeBlock from "../ui/CodeBlock";
import HeroImage from "../ui/HeroImage";
import { renderEm } from "../../lib/renderEm";
import { useAuth } from "../../context/AuthContext";
import { landing, labels } from "../../content/copy";

export default function Hero() {
  const { authed } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 md:pb-24 md:pt-20">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">{landing.eyebrow}</p>

      <h1 className="mt-4 max-w-3xl leading-[1.05]" style={{ fontSize: "clamp(2.25rem, 6vw + 1rem, 4rem)" }}>
        {renderEm(landing.heading)}
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted">{landing.support}</p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button to={authed ? "/home" : "/signup"} full>{landing.startTesting}</Button>
        {!authed && <Button to="/login" variant="secondary" full>{labels.login}</Button>}
      </div>
      <p className="mt-4 text-[13px] text-muted">{landing.audience}</p>

      <SpotCard image className="bg-grid mt-12 grid overflow-hidden md:grid-cols-2">
        <div className="min-w-0 p-4 sm:p-6 md:p-8">
          <CodeBlock lines={landing.code} filename={landing.codeFile} label={landing.codeLabel} />
        </div>
        <div className="relative h-60 md:h-auto md:min-h-[340px]">
          <HeroImage name="landing-hero" alt={landing.heroAlt} eager />
        </div>
      </SpotCard>
    </section>
  );
}