import Backdrop from "../../components/ui/Backdrop";
import SpotCard from "../../components/ui/SpotCard";
import LandingNavbar from "../../components/landing/LandingNavbar";
import Footer from "../../components/landing/Footer";
import usePageTitle from "../../hooks/usePageTitle";
import { BRAND_NAME, publicPagesCopy } from "../../content/copy";

export default function HowItWorksPage() {
  usePageTitle(`How scoring works | ${BRAND_NAME}`);

  const weights = [
    { check: "Education match", weight: 8 },
    { check: "Academic record match", weight: 10 },
    { check: "GitHub profile", weight: 6 },
    { check: "Each GitHub project", weight: 7 },
    { check: "Email check", weight: 3 },
  ];

  const outcomes = [
    { outcome: "Pass", value: "1.0", color: "var(--pass)" },
    { outcome: "Partial", value: "0.5", color: "var(--partial)" },
    { outcome: "Uncertain", value: "0.4", color: "var(--uncertain)" },
    { outcome: "Fail", value: "0.0", color: "var(--fail)" },
  ];

  const buckets = [
    { range: "80 and above", bucket: "High credibility", color: "var(--pass)" },
    { range: "50 to 79", bucket: "Needs review", color: "var(--partial)" },
    { range: "Below 50", bucket: "High risk", color: "var(--fail)" },
  ];

  return (
    <div className="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
      <Backdrop />
      <LandingNavbar />

      <main className="relative z-10 flex-1 mx-auto max-w-4xl px-4 py-16 sm:px-6 space-y-12">
        <div>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-ink">
            {publicPagesCopy.howScoringWorks.heading}
          </h1>
          <p className="mt-3 text-base text-muted">
            {publicPagesCopy.howScoringWorks.support}
          </p>
        </div>

        {/* Weights Table */}
        <SpotCard className="p-6 space-y-4">
          <h2 className="font-serif text-2xl text-ink">Check Weightings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line font-mono text-xs text-muted uppercase">
                <tr>
                  <th className="py-2.5">Verification Check</th>
                  <th className="py-2.5 text-right">Weight Multiplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {weights.map((w) => (
                  <tr key={w.check}>
                    <td className="py-3 text-ink font-medium">{w.check}</td>
                    <td className="py-3 text-right font-mono text-accent">{w.weight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SpotCard>

        {/* Outcome Multipliers */}
        <div className="grid gap-4 sm:grid-cols-2">
          <SpotCard className="p-6 space-y-3">
            <h2 className="font-serif text-xl text-ink">Outcome Values</h2>
            <div className="space-y-2">
              {outcomes.map((o) => (
                <div key={o.outcome} className="flex items-center justify-between font-mono text-xs border-b border-line pb-2 last:border-0">
                  <span style={{ color: o.color }} className="font-semibold">{o.outcome}</span>
                  <span className="text-ink">{o.value}</span>
                </div>
              ))}
            </div>
          </SpotCard>

          <SpotCard className="p-6 space-y-3">
            <h2 className="font-serif text-xl text-ink">Credibility Buckets</h2>
            <div className="space-y-2">
              {buckets.map((b) => (
                <div key={b.bucket} className="flex items-center justify-between font-mono text-xs border-b border-line pb-2 last:border-0">
                  <span className="text-muted">{b.range}</span>
                  <span style={{ color: b.color }} className="font-semibold">{b.bucket}</span>
                </div>
              ))}
            </div>
          </SpotCard>
        </div>

        {/* Disclaimer Card */}
        <SpotCard className="p-6 sm:p-8 border-accent/30 bg-surface-2 text-center">
          <p className="font-serif text-xl sm:text-2xl text-ink leading-relaxed">
            {publicPagesCopy.howScoringWorks.disclaimer}
          </p>
        </SpotCard>
      </main>

      <Footer />
    </div>
  );
}
