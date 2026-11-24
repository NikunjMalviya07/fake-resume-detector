import { useState, useId } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Check, Circle, AlertCircle } from "lucide-react";
import SpotCard from "../components/ui/SpotCard";
import FileDropzone from "../components/ui/FileDropzone";
import usePageTitle from "../hooks/usePageTitle";
import { uploadSingleResume } from "../services/apiService";
import { uploadCopy, BRAND_NAME } from "../content/copy";

export default function Upload() {
  usePageTitle(`Verify a resume | ${BRAND_NAME}`);
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [consent, setConsent] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const consentId = useId();

  const steps = uploadCopy.stepper;

  async function handleVerify(e) {
    e.preventDefault();
    if (!file) {
      setFileError("Please provide a resume file.");
      return;
    }
    if (!consent) {
      setErrorMessage("Please confirm you have candidate permission to check this resume.");
      return;
    }

    setIsRunning(true);
    setErrorMessage("");
    setCurrentStepIndex(0);

    // Simulate progress through the 4 steps
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 2500);

    try {
      const res = await uploadSingleResume(file, { candidateEmail, githubUrl });
      clearInterval(stepInterval);
      setCurrentStepIndex(steps.length); // All done
      setTimeout(() => {
        const id = res._id || res.id;
        navigate(`/result/${id}`);
      }, 600);
    } catch (err) {
      clearInterval(stepInterval);
      setIsRunning(false);
      setErrorMessage(err.message || "Failed to process resume. Please try again.");
    }
  }

  function handleTryAgain() {
    setErrorMessage("");
    setIsRunning(false);
    setCurrentStepIndex(0);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 pb-16">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-ink">
          {uploadCopy.heading}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {uploadCopy.support}
        </p>
      </div>

      {isRunning ? (
        /* Progress Stepper Card */
        <SpotCard className="p-6 sm:p-10 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-serif text-2xl text-ink">Analyzing resume claims…</h2>
            <p className="text-xs text-muted font-sans">
              Cross-checking education databases, GitHub repositories, and employer records.
            </p>
          </div>

          <div className="space-y-4 max-w-md mx-auto pt-4">
            {steps.map((stepText, idx) => {
              const isDone = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div
                  key={stepText}
                  className={`flex items-center gap-4 rounded-xl border p-4 transition-all duration-300 ${
                    isCurrent
                      ? "border-accent/40 bg-accent/5 text-ink"
                      : isDone
                      ? "border-line bg-surface-2 text-muted"
                      : "border-transparent text-muted/40"
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface">
                    {isDone ? (
                      <Check className="h-4 w-4 text-pass" />
                    ) : isCurrent ? (
                      <Loader2 className="h-4 w-4 animate-spin text-accent" />
                    ) : (
                      <Circle className="h-3 w-3 text-muted/30" />
                    )}
                  </span>
                  <span className="font-sans text-sm font-medium">
                    {stepText}
                  </span>
                </div>
              );
            })}
          </div>
        </SpotCard>
      ) : (
        /* Form Card */
        <SpotCard className="p-6 sm:p-8 space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-fail/40 bg-fail/10 p-4 text-xs font-mono text-fail"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={handleTryAgain}
                className="underline underline-offset-2 hover:text-ink"
              >
                Try again
              </button>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-6">
            <FileDropzone
              file={file}
              onFileSelect={(f) => {
                setFile(f);
                setFileError("");
              }}
              onFileRemove={() => setFile(null)}
              error={fileError}
              onError={setFileError}
            />

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  GitHub profile / project (optional)
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/candidate"
                  className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Candidate email (optional)
                </label>
                <input
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-base text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2">
              <input
                id={consentId}
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (errorMessage) setErrorMessage("");
                }}
                className="mt-1 h-4 w-4 rounded border-line bg-surface-2 text-accent focus:ring-accent"
              />
              <label htmlFor={consentId} className="text-xs text-muted leading-relaxed cursor-pointer select-none">
                {uploadCopy.consent}
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={!file}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)] disabled:opacity-40 disabled:hover:shadow-none"
              >
                {uploadCopy.button}
              </button>
            </div>
          </form>
        </SpotCard>
      )}

      {/* Link below form */}
      <div className="text-center pt-2">
        <Link
          to="/bulk"
          className="text-xs font-mono text-muted hover:text-accent underline underline-offset-4 transition-colors"
        >
          {uploadCopy.bulkLink}
        </Link>
      </div>
    </div>
  );
}
