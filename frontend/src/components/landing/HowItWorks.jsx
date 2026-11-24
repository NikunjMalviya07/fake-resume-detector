import SpotCard from "../ui/SpotCard";
import SectionHead from "../ui/SectionHead";
import { landing } from "../../content/copy";

export default function HowItWorks() {
  const { title, support, items } = landing.steps;
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <SectionHead title={title} support={support} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s) => (
          <SpotCard key={s.n} className="p-6">
            <span className="font-mono text-sm text-accent">{s.n}</span>
            <h3 className="mt-8 text-3xl">{s.title}</h3>
            <p className="mt-2 text-muted">{s.line}</p>
          </SpotCard>
        ))}
      </div>
    </section>
  );
}