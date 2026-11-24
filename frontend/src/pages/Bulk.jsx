import { useState, useId, useRef } from "react";
import { Link } from "react-router-dom";
import { UploadCloud, FileText, X, ArrowUpDown, ExternalLink, Loader2 } from "lucide-react";
import SpotCard from "../components/ui/SpotCard";
import StatusChip from "../components/ui/StatusChip";
import Button from "../components/ui/Button";
import usePageTitle from "../hooks/usePageTitle";
import { uploadBulkResumes, getVerificationById } from "../services/apiService";
import { bulkCopy, BRAND_NAME } from "../content/copy";

export default function Bulk() {
  usePageTitle(`Bulk upload | ${BRAND_NAME}`);

  const [files, setFiles] = useState([]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [sortAsc, setSortAsc] = useState(false);

  const fileInputRef = useRef(null);
  const consentId = useId();

  function handleFiles(selectedFiles) {
    if (!selectedFiles || selectedFiles.length === 0) return;
    const newFiles = Array.from(selectedFiles).filter((f) => {
      const ext = f.name.split(".").pop().toLowerCase();
      return ["pdf", "docx"].includes(ext);
    });

    if (files.length + newFiles.length > 50) {
      setError("Maximum limit is 50 resumes at once.");
      return;
    }
    setError("");
    setFiles((prev) => [...prev, ...newFiles]);
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleVerifyAll(e) {
    e.preventDefault();
    if (files.length === 0) {
      setError("Please select at least one resume.");
      return;
    }
    if (!consent) {
      setError("Please confirm you have candidate permission to check these resumes.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await uploadBulkResumes(files, consent);
      const ids = response?.ids || [];
      // Fetch report data for each id to display in ranked table
      const list = await Promise.all(ids.map((id) => getVerificationById(id)));
      setResults(list.filter(Boolean));
    } catch (err) {
      setError(err.message || "Failed to process bulk upload.");
    } finally {
      setLoading(false);
    }
  }

  const sortedResults = results
    ? [...results].sort((a, b) =>
        sortAsc
          ? (a.score?.finalScore || 0) - (b.score?.finalScore || 0)
          : (b.score?.finalScore || 0) - (a.score?.finalScore || 0)
      )
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-ink">
          {bulkCopy.heading}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {bulkCopy.support}
        </p>
      </div>

      {loading ? (
        <SpotCard className="p-12 text-center space-y-4">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" />
          <h2 className="font-serif text-2xl text-ink">Analyzing {files.length} resumes…</h2>
          <p className="text-xs text-muted font-mono">
            Ranking candidates by automated claim verification signals.
          </p>
        </SpotCard>
      ) : results ? (
        /* Ranked Results Table */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs font-mono text-muted">
              {bulkCopy.rankingNote}
            </p>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setResults(null);
                  setFiles([]);
                }}
                className="text-xs h-9 px-4"
              >
                Upload more
              </Button>
              <Button to="/history" className="text-xs h-9 px-4">
                View in History
              </Button>
            </div>
          </div>

          <SpotCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-surface-2 font-mono text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">College</th>
                    <th className="py-3 px-4">
                      <button
                        onClick={() => setSortAsc(!sortAsc)}
                        className="flex items-center gap-1.5 hover:text-ink"
                      >
                        <span>Score</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sortedResults.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-surface-2/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-muted">
                        #{idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-ink">
                        {item.candidate?.name || "Unnamed"}
                      </td>
                      <td className="py-3.5 px-4 text-muted">
                        {item.candidate?.college || "—"}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-ink">
                        {item.score?.finalScore}
                        <span className="text-muted/60 text-xs font-normal"> / 100</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusChip
                          status={
                            item.score?.bucket === "High credibility"
                              ? "pass"
                              : item.score?.bucket === "Needs review"
                              ? "partial"
                              : "fail"
                          }
                          label={item.score?.bucket}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/result/${item.id}`}
                          className="inline-flex items-center gap-1 text-xs font-mono text-accent hover:underline"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SpotCard>
        </div>
      ) : (
        /* Upload Form */
        <SpotCard className="p-6 sm:p-8 space-y-6">
          {error && (
            <p className="rounded-xl border border-fail/40 bg-fail/10 p-3.5 text-xs font-mono text-fail">
              {error}
            </p>
          )}

          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-surface hover:border-line-hover p-6 text-center transition-colors"
          >
            <UploadCloud className="h-10 w-10 text-accent mb-3" />
            <p className="font-sans font-medium text-ink">
              Drag multiple files here, or <span className="text-accent underline">browse</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              Upload up to 50 resumes (PDF or DOCX)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-muted">
                <span>Selected files ({files.length})</span>
                <button
                  type="button"
                  onClick={() => setFiles([])}
                  className="hover:text-ink underline"
                >
                  Clear all
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {files.map((file, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="h-4 w-4 text-accent shrink-0" />
                      <span className="truncate text-ink font-medium">{file.name}</span>
                      <span className="text-muted shrink-0 font-mono">
                        ({Math.max(1, Math.round(file.size / 1024))} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label="Remove file"
                      className="text-muted hover:text-ink p-1"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 pt-2">
            <input
              id={consentId}
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-line bg-surface-2 text-accent focus:ring-accent"
            />
            <label htmlFor={consentId} className="text-xs text-muted leading-relaxed cursor-pointer select-none">
              {bulkCopy.consent}
            </label>
          </div>

          <button
            type="button"
            onClick={handleVerifyAll}
            disabled={files.length === 0}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)] disabled:opacity-40"
          >
            {bulkCopy.button} ({files.length})
          </button>
        </SpotCard>
      )}

      <div className="text-center pt-2">
        <Link
          to="/upload"
          className="text-xs font-mono text-muted hover:text-accent underline underline-offset-4"
        >
          Check a single resume instead
        </Link>
      </div>
    </div>
  );
}
