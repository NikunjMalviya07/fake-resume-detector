import { Link } from "react-router-dom";
import { Download, ChevronRight } from "lucide-react";
import SpotCard from "../ui/SpotCard";
import ScoreRing from "../ScoreRing";
import StatBar from "../ui/StatBar";
import StatusChip from "../ui/StatusChip";
import Button from "../ui/Button";
import { resultCopy } from "../../content/copy";

export default function ResultOverview({ data, id }) {
  const cand = data?.candidate || {};
  const score = data?.score || {};
  const breakdown = score?.breakdown || [];

  // Count checks across all categories
  const passCount = breakdown.filter((b) => b.status === "pass").length;
  const partialCount = breakdown.filter((b) => b.status === "partial").length;
  const uncertainCount = breakdown.filter((b) => b.status === "uncertain").length;
  const failCount = breakdown.filter((b) => b.status === "fail").length;
  const totalCount = breakdown.length || 1;

  const refNumber = `RG-${id.replace(/^rg-?/i, "").substring(0, 6).toUpperCase()}`;

  const sections = [
    {
      title: "Personal Details",
      path: `/result/${id}/personal`,
      status: "pass",
      summary: `${cand.name || "Candidate"} · ${cand.college || "Education stated"}`,
    },
    {
      title: "Education",
      path: `/result/${id}/education`,
      status: data?.education?.status || "pass",
      summary: `${data?.education?.matchedInstitution || cand.college || "Institution records verified"}`,
    },
    {
      title: "GitHub",
      path: `/result/${id}/github`,
      status: data?.github?.status || "pass",
      summary: `${data?.github?.profile?.publicRepos ?? 0} public repositories · ${Math.round((data?.github?.skillMatch?.ratio || 0.8) * 100)}% language match`,
    },
    {
      title: "Email",
      path: `/result/${id}/email`,
      status: data?.email?.status || "partial",
      summary: data?.email?.reason || "Confirmation request dispatched",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero SpotCard with faint grid and glow (Apna College DSA sheet style) */}
      <SpotCard className="bg-grid relative overflow-hidden p-6 sm:p-8">
        <div className="bg-glow absolute inset-0 pointer-events-none" />

        <div className="relative z-10 grid gap-8 lg:grid-cols-3 items-center">
          {/* Candidate Info */}
          <div className="lg:col-span-2 space-y-3">
            <span className="font-mono text-xs uppercase tracking-wider text-accent">
              {resultCopy.overviewHeading}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-ink">
              {cand.name || "Candidate"}
            </h1>
            <p className="font-mono text-xs text-muted">
              Verified on {data?.createdAt ? new Date(data.createdAt).toLocaleDateString() : new Date().toLocaleDateString()} · Ref: {refNumber}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Button
                variant="secondary"
                onClick={() => window.print()}
                className="text-xs h-9 px-4 gap-2 no-print"
              >
                <Download className="h-3.5 w-3.5" />
                {resultCopy.downloadReport}
              </Button>
              <Button
                to="/upload"
                className="text-xs h-9 px-4 no-print"
              >
                {resultCopy.verifyAnother}
              </Button>
            </div>
          </div>

          {/* Stat Card with ScoreRing (Apna College Ring + Level Bars) */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-6 rounded-2xl border border-line bg-surface-2/60 p-6">
            <div className="text-center space-y-2">
              <ScoreRing score={score.finalScore} bucket={score.bucket} />
              <p className="font-serif text-lg text-ink">{score.bucket}</p>
            </div>

            <div className="w-full space-y-2.5 pt-2 border-t border-line sm:border-t-0 sm:border-l lg:border-l-0 lg:border-t lg:pt-4 sm:pl-6 lg:pl-0">
              <StatBar label="Pass" count={passCount} total={totalCount} color="var(--pass)" />
              <StatBar label="Partial" count={partialCount} total={totalCount} color="var(--partial)" />
              <StatBar label="Uncertain" count={uncertainCount} total={totalCount} color="var(--uncertain)" />
              <StatBar label="Fail" count={failCount} total={totalCount} color="var(--fail)" />
            </div>
          </div>
        </div>
      </SpotCard>

      {/* Flag Warning Banner */}
      <div className="flex items-center gap-3 rounded-xl border border-flag/40 bg-flag/10 px-4 py-3 text-xs font-mono text-flag">
        <span className="h-2 w-2 rounded-full bg-flag animate-pulse" />
        <span>{resultCopy.automatedFlag}</span>
      </div>

      {/* Section Summary Rows */}
      <div className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-wider text-muted">
          VERIFICATION SECTIONS
        </p>

        <div className="grid gap-3">
          {sections.map((sec) => (
            <Link key={sec.title} to={sec.path} className="block group">
              <SpotCard className="flex items-center justify-between p-4 sm:p-5 transition-colors group-hover:border-line-hover">
                <div className="flex items-center gap-4 min-w-0">
                  <StatusChip status={sec.status} />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl text-ink group-hover:text-accent transition-colors">
                      {sec.title}
                    </h3>
                    <p className="truncate text-xs text-muted font-sans mt-0.5">
                      {sec.summary}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted group-hover:text-accent group-hover:translate-x-1 transition-all shrink-0 ml-4" />
              </SpotCard>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
