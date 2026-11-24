import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Trash2,
  Loader2,
  ExternalLink,
  Search,
  ArrowUpDown,
  FileX,
} from "lucide-react";
import SpotCard from "../components/ui/SpotCard";
import StatusChip from "../components/ui/StatusChip";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Toast from "../components/ui/Toast";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import usePageTitle from "../hooks/usePageTitle";
import { getVerificationsList, deleteVerificationById } from "../services/apiService";
import { historyCopy, BRAND_NAME } from "../content/copy";

export default function History() {
  usePageTitle(`History | ${BRAND_NAME}`);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & sorting
  const [nameFilter, setNameFilter] = useState("");
  const [bucketFilter, setBucketFilter] = useState("all");
  const [sortField, setSortField] = useState("date"); // 'date' | 'score'
  const [sortAsc, setSortAsc] = useState(false);

  // Pagination (10 rows per page)
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  // Delete dialog state
  const [deletingId, setDeletingId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setLoading(true);
    setError("");
    try {
      const data = await getVerificationsList();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load history.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmDelete() {
    if (!deletingId) return;
    try {
      await deleteVerificationById(deletingId);
      setItems((prev) => prev.filter((i) => i.id !== deletingId && i._id !== deletingId));
      setToastMessage("Report deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete report.");
    } finally {
      setDeletingId(null);
    }
  }

  // Filtered and sorted data
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const name =
          item.candidate?.name || item.structuredData?.name || item.filename || "";
        const matchesName = name.toLowerCase().includes(nameFilter.toLowerCase());
        const bucket = item.score?.bucket || "Not assessed";
        const matchesBucket =
          bucketFilter === "all" || bucket.toLowerCase() === bucketFilter.toLowerCase();
        return matchesName && matchesBucket;
      })
      .sort((a, b) => {
        if (sortField === "score") {
          const scoreA = a.score?.finalScore || 0;
          const scoreB = b.score?.finalScore || 0;
          return sortAsc ? scoreA - scoreB : scoreB - scoreA;
        }
        // date sorting
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return sortAsc ? dateA - dateB : dateB - dateA;
      });
  }, [items, nameFilter, bucketFilter, sortField, sortAsc]);

  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE) || 1;
  const paginatedItems = filteredItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      <Toast message={toastMessage} type="success" onClose={() => setToastMessage("")} />

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        title="Delete this report?"
        description="This action cannot be undone. All verified data for this candidate will be removed."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeletingId(null)}
      />

      {/* Page Title */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-ink">
          {historyCopy.heading}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {historyCopy.support}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-fail/40 bg-fail/10 p-3.5 text-xs font-mono text-fail">
          {error}
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          {/* Search filter */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Filter by name"
              value={nameFilter}
              onChange={(e) => {
                setNameFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          {/* Bucket dropdown filter */}
          <div className="relative">
            <select
              value={bucketFilter}
              onChange={(e) => {
                setBucketFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by credibility bucket"
              className="h-10 rounded-xl border border-line bg-surface px-3 text-xs text-ink focus:border-accent focus:outline-none cursor-pointer"
            >
              <option value="all">All buckets</option>
              <option value="high credibility">High credibility</option>
              <option value="needs review">Needs review</option>
              <option value="high risk">High risk</option>
            </select>
          </div>
        </div>

        {/* Sorting controls */}
        <div className="flex items-center gap-2 text-xs font-mono text-muted">
          <span>Sort:</span>
          <button
            onClick={() => {
              if (sortField === "date") setSortAsc(!sortAsc);
              else {
                setSortField("date");
                setSortAsc(false);
              }
            }}
            className={`rounded-lg border px-2.5 py-1.5 transition-colors ${
              sortField === "date"
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-line bg-surface hover:text-ink"
            }`}
          >
            Date {sortField === "date" && (sortAsc ? "↑" : "↓")}
          </button>
          <button
            onClick={() => {
              if (sortField === "score") setSortAsc(!sortAsc);
              else {
                setSortField("score");
                setSortAsc(false);
              }
            }}
            className={`rounded-lg border px-2.5 py-1.5 transition-colors ${
              sortField === "score"
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-line bg-surface hover:text-ink"
            }`}
          >
            Score {sortField === "score" && (sortAsc ? "↑" : "↓")}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : filteredItems.length === 0 ? (
        <SpotCard className="p-12">
          <EmptyState
            icon={FileX}
            title={historyCopy.empty}
            description="You have not run any resume checks yet or no records match your filter."
            actionLabel={historyCopy.button}
            actionTo="/upload"
          />
        </SpotCard>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <SpotCard className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-surface-2 font-mono text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">College</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Bucket</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {paginatedItems.map((r) => {
                    const id = r.id || r._id;
                    const cand = r.candidate || r.structuredData || {};
                    const score = r.score?.finalScore ?? "—";
                    const bucket = r.score?.bucket;
                    const mailStatus = r.email?.status || "uncertain";

                    return (
                      <tr key={id} className="hover:bg-surface-2/50 transition-colors">
                        <td className="py-3.5 px-4">
                          <Link
                            to={`/result/${id}`}
                            className="font-medium text-ink hover:text-accent flex items-center gap-1.5"
                          >
                            <span>{cand.name || r.filename || "Candidate"}</span>
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-muted text-xs">
                          {cand.college || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-muted">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-ink">
                          {score}
                          <span className="text-muted/60 text-xs font-normal"> / 100</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusChip
                            status={
                              bucket === "High credibility"
                                ? "pass"
                                : bucket === "Needs review"
                                ? "partial"
                                : bucket === "High risk"
                                ? "fail"
                                : "uncertain"
                            }
                            label={bucket || "Not assessed"}
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusChip status={mailStatus} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/result/${id}`}
                              className="rounded-lg p-1.5 text-muted hover:text-accent hover:bg-surface-2"
                              aria-label="Open report"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => setDeletingId(id)}
                              className="rounded-lg p-1.5 text-muted hover:text-fail hover:bg-fail/10"
                              aria-label="Delete report"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SpotCard>

          {/* Mobile Stacked Cards View */}
          <div className="grid gap-3 md:hidden">
            {paginatedItems.map((r) => {
              const id = r.id || r._id;
              const cand = r.candidate || r.structuredData || {};
              const score = r.score?.finalScore ?? "—";
              const bucket = r.score?.bucket;

              return (
                <SpotCard key={id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-ink">
                        {cand.name || r.filename || "Candidate"}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">{cand.college || "No college specified"}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-base font-bold text-ink">{score}</span>
                      <span className="font-mono text-xs text-muted">/100</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-line">
                    <StatusChip
                      status={
                        bucket === "High credibility"
                          ? "pass"
                          : bucket === "Needs review"
                          ? "partial"
                          : "fail"
                      }
                      label={bucket || "Not assessed"}
                    />
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/result/${id}`}
                        className="rounded-lg border border-line px-3 py-1 text-xs font-mono text-accent hover:bg-surface-2"
                      >
                        Open
                      </Link>
                      <button
                        onClick={() => setDeletingId(id)}
                        className="rounded-lg p-1.5 text-muted hover:text-fail"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </SpotCard>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-line text-xs font-mono text-muted">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="text-xs h-8 px-3"
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="text-xs h-8 px-3"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bulk link */}
      <div className="text-center pt-4">
        <Link
          to="/bulk"
          className="text-xs font-mono text-muted hover:text-accent underline underline-offset-4"
        >
          {historyCopy.bulkLink}
        </Link>
      </div>
    </div>
  );
}
