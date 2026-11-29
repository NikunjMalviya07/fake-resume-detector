import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ResultOverview from "../components/result/ResultOverview";
import ResultPersonal from "../components/result/ResultPersonal";
import ResultEducation from "../components/result/ResultEducation";
import ResultGithub from "../components/result/ResultGithub";
import ResultEmail from "../components/result/ResultEmail";
import usePageTitle from "../hooks/usePageTitle";
import { getVerificationById } from "../services/apiService";
import { resultCopy, BRAND_NAME } from "../content/copy";
import Button from "../components/ui/Button";

const SECTIONS = [
  { key: "", label: "Overview", path: "" },
  { key: "personal", label: "Personal Details", path: "personal" },
  { key: "education", label: "Education", path: "education" },
  { key: "github", label: "GitHub", path: "github" },
  { key: "email", label: "Email", path: "email" },
];

export default function Result() {
  const { id, section = "" } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const activeIndex = SECTIONS.findIndex((s) => s.key === (section || ""));
  const currentSection = SECTIONS[activeIndex !== -1 ? activeIndex : 0];

  usePageTitle(
    data
      ? `${currentSection.label} - ${data.candidate?.name || "Candidate"} | ${BRAND_NAME}`
      : `Report | ${BRAND_NAME}`
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getVerificationById(id);
      if (!res) throw new Error("Report not found.");
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load verification report.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 animate-pulse">
        <div className="h-4 w-28 bg-surface-2 rounded" />
        <div className="h-64 bg-surface-2 rounded-2xl border border-line" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-32 bg-surface-2 rounded-xl" />
          <div className="h-32 bg-surface-2 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md py-16 text-center space-y-4">
        <p className="rounded-xl border border-fail/40 bg-fail/10 p-4 text-xs font-mono text-fail">
          {error || "Report not found"}
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="secondary" onClick={loadData}>
            Try again
          </Button>
          <Button to="/history">
            Back to History
          </Button>
        </div>
      </div>
    );
  }

  const prevSection = activeIndex > 0 ? SECTIONS[activeIndex - 1] : null;
  const nextSection = activeIndex < SECTIONS.length - 1 ? SECTIONS[activeIndex + 1] : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      {/* Breadcrumb back link */}
      <div className="flex items-center justify-between no-print">
        <Link
          to="/history"
          className="inline-flex items-center gap-2 text-xs font-mono text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to History</span>
        </Link>
        <span className="font-mono text-xs text-muted/60">
          Section {activeIndex + 1} of {SECTIONS.length}
        </span>
      </div>

      {/* Render Active Section */}
      <div className="print-area">
        {currentSection.key === "" && <ResultOverview data={data} id={id} />}
        {currentSection.key === "personal" && <ResultPersonal data={data} />}
        {currentSection.key === "education" && <ResultEducation data={data} />}
        {currentSection.key === "github" && <ResultGithub data={data} />}
        {currentSection.key === "email" && <ResultEmail data={data} />}
      </div>

      {/* Neighboring Section Navigation Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-line no-print">
        <div>
          {prevSection ? (
            <Button
              variant="secondary"
              to={prevSection.key ? `/result/${id}/${prevSection.path}` : `/result/${id}`}
              className="text-xs h-9 px-4 gap-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous: {prevSection.label}</span>
            </Button>
          ) : (
            <div />
          )}
        </div>

        <div>
          {nextSection ? (
            <Button
              to={`/result/${id}/${nextSection.path}`}
              className="text-xs h-9 px-4 gap-2"
            >
              <span>Next: {nextSection.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button to="/upload" className="text-xs h-9 px-4">
              Verify another resume
            </Button>
          )}
        </div>
      </div>

      {/* Verify manually closing line */}
      <div className="text-center pt-2">
        <p className="font-sans text-[13px] text-muted">
          {resultCopy.closing}
        </p>
      </div>
    </div>
  );
}
