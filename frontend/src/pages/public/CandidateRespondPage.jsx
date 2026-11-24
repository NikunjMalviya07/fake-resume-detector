import { useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Brand from "../../components/ui/Brand";
import Backdrop from "../../components/ui/Backdrop";
import SpotCard from "../../components/ui/SpotCard";
import usePageTitle from "../../hooks/usePageTitle";
import { BRAND_NAME } from "../../content/copy";

export default function CandidateRespondPage() {
  usePageTitle(`Candidate Response | ${BRAND_NAME}`);
  const { token } = useParams();

  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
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
          {submitted ? (
            <SpotCard className="p-8 text-center space-y-4">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-pass/10 text-pass border border-pass/30">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <h1 className="font-serif text-2xl text-ink">Thank you.</h1>
              <p className="text-sm text-muted font-sans">
                The hiring team will review your response.
              </p>
            </SpotCard>
          ) : (
            <SpotCard className="p-6 sm:p-8 space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-normal text-ink">
                  A detail on your resume could not be confirmed.
                </h1>
                <p className="mt-2 text-sm text-muted">
                  The hiring team was unable to automatically verify your stated graduation year with the institution records.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                    Add a note
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Provide clarification, student ID, or alternative contact details…"
                    className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                    Optional proof upload (PDF, PNG or JPG, max 5 MB)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => setFile(e.target.files?.[0])}
                    className="text-xs font-mono text-muted file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border file:border-line file:text-xs file:font-semibold file:bg-surface-2 file:text-ink hover:file:bg-surface"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)]"
                >
                  Submit response
                </button>
              </form>
            </SpotCard>
          )}
        </div>
      </main>
    </div>
  );
}
