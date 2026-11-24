import { UserRound, GraduationCap, GitBranch, Building2 } from "lucide-react";
import SpotCard from "../ui/SpotCard";
import SectionHead from "../ui/SectionHead";
import { landing } from "../../content/copy";

const ICONS = { user: UserRound, education: GraduationCap, github: GitBranch, employer: Building2 };

export default function Checks() {
  const { title, support, items } = landing.checks;
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <SectionHead title={title} support={support} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {items.map((c) => {
          const Icon = ICONS[c.icon];
          return (
            <SpotCard key={c.title} className="flex items-start gap-4 p-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-2xl">{c.title}</h3>
                <p className="mt-1 text-muted">{c.line}</p>
              </div>
            </SpotCard>
          );
        })}
      </div>
    </section>
  );
}