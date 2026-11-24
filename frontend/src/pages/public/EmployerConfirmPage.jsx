import { useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, AlertCircle } from "lucide-react";
import Brand from "../../components/ui/Brand";
import Backdrop from "../../components/ui/Backdrop";
import SpotCard from "../../components/ui/SpotCard";
import usePageTitle from "../../hooks/usePageTitle";
import { BRAND_NAME } from "../../content/copy";

export default function EmployerConfirmPage() {
  usePageTitle(`Confirm Work History | ${BRAND_NAME}`);
  const { token } = useParams();

  const [decision, setDecision] = useState(null); // 'correct' | 'incorrect' | 'differ'
  const [details, setDetails] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const isInvalidToken = token === "invalid" || token === "expired";

  function handleSubmit(e) {
    e.preventDefault();
    if (!decision) {
      setError("Please select an option.");
      return;
    }
    setSubmitted(true);
  }

  return (
    <div className="relative min-h-dvh flex flex-col bg-bg text-ink overflow-x-clip">
      <Backdrop />

      <header className="relative z-20 border-b border-line bg-surface/80 p-4">
        <div className="mx-auto max-w-2xl">
          <Brand to="/" />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg">
          {isInvalidToken ? (
            <SpotCard className="p-8 text-center space-y-4">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-fail/10 text-fail border border-fail/30">
                <AlertCircle className="h-6 w-6" />
              </span>
              <h1 className="font-serif text-2xl text-ink">This link is no longer valid.</h1>
              <p className="text-xs text-muted font-sans">
                This verification request has already expired or been completed.
              </p>
            </SpotCard>
          ) : submitted ? (
            <SpotCard className="p-8 text-center space-y-4">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-pass/10 text-pass border border-pass/30">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <h1 className="font-serif text-2xl text-ink">Thank you.</h1>
              <p className="text-sm text-muted font-sans">
                Your response has been recorded.
              </p>
            </SpotCard>
          ) : (
            <SpotCard className="p-6 sm:p-8 space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-normal text-ink">
                  Confirm a work history
                </h1>
                <p className="mt-2 text-xs font-mono text-muted">
                  Requested by Sarah Jenkins at CloudScale Technologies
                </p>
              </div>

              {/* Claim Box */}
              <div className="rounded-xl border border-line bg-surface-2 p-4 space-y-2 text-sm">
                <div>
                  <span className="font-mono text-xs text-muted">Candidate: </span>
                  <span className="font-medium text-ink">Alex Rivera</span>
                </div>
                <div>
                  <span className="font-mono text-xs text-muted">Company: </span>
                  <span className="font-medium text-ink">CloudScale Technologies</span>
                </div>
                <div>
                  <span className="font-mono text-xs text-muted">Role: </span>
                  <span className="font-medium text-ink">Software Engineer Intern</span>
                </div>
                <div>
                  <span className="font-mono text-xs text-muted">Dates: </span>
                  <span className="font-medium text-ink">June 2023 – August 2023</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => setDecision("correct")}
                    className={`rounded-xl border p-3 text-left text-sm font-medium transition-colors ${
                      decision === "correct"
                        ? "border-pass bg-pass/10 text-pass"
                        : "border-line bg-surface-2 text-ink hover:border-line-hover"
                    }`}
                  >
                    ✓ Yes, this is correct
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecision("incorrect")}
                    className={`rounded-xl border p-3 text-left text-sm font-medium transition-colors ${
                      decision === "incorrect"
                        ? "border-fail bg-fail/10 text-fail"
                        : "border-line bg-surface-2 text-ink hover:border-line-hover"
                    }`}
                  >
                    ✕ No, this is incorrect
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecision("differ")}
                    className={`rounded-xl border p-3 text-left text-sm font-medium transition-colors ${
                      decision === "differ"
                        ? "border-partial bg-partial/10 text-partial"
                        : "border-line bg-surface-2 text-ink hover:border-line-hover"
                    }`}
                  >
                    Details differ
                  </button>
                </div>

                {decision === "differ" && (
                  <div>
                    <label className="block text-xs font-mono text-muted mb-1.5">
                      Correct Details
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Please describe the actual role or dates worked…"
                      className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5">
                    Optional Comment
                  </label>
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Any additional remarks…"
                    className="h-10 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="text-xs font-mono text-fail">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={!decision}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)] disabled:opacity-40"
                >
                  Submit
                </button>
              </form>
            </SpotCard>
          )}
        </div>
      </main>
    </div>
  );
}
