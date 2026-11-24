import { useState } from "react";
import { Mail, Send } from "lucide-react";
import SpotCard from "../ui/SpotCard";
import StatusChip from "../ui/StatusChip";
import ConfirmDialog from "../ui/ConfirmDialog";
import { resultCopy } from "../../content/copy";

export default function ResultEmail({ data }) {
  const [gmailConnected, setGmailConnected] = useState(false);
  const connectedEmail = "recruiter@acmecorp.com";

  const [toEmail, setToEmail] = useState(data?.candidate?.email || "hr@employer.com");
  const [template, setTemplate] = useState("Employment confirmation");
  const [subject, setSubject] = useState(
    `Employment Verification: ${data?.candidate?.name || "Candidate"}`
  );
  const [body, setBody] = useState(
    `Hello,\n\nWe are conducting employment verification for ${
      data?.candidate?.name || "the candidate"
    } regarding their stated employment dates.\n\nPlease confirm whether this information is accurate.\n\nThank you,\nResume Guard Team`
  );

  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [requests, setRequests] = useState(data?.email?.requests || []);
  const [sending, setSending] = useState(false);

  function handleSendConfirm() {
    setConfirmSendOpen(false);
    setSending(true);

    setTimeout(() => {
      const newReq = {
        to: toEmail,
        template,
        status: "sent",
        sentAt: new Date().toISOString(),
      };
      setRequests((prev) => [newReq, ...prev]);
      setSending(false);
    }, 600);
  }

  return (
    <div className="space-y-6">
      <ConfirmDialog
        isOpen={confirmSendOpen}
        title="Send confirmation email?"
        description={`Send this email from ${connectedEmail} to ${toEmail}?`}
        confirmLabel="Send email"
        onConfirm={handleSendConfirm}
        onCancel={() => setConfirmSendOpen(false)}
      />

      <div>
        <h2 className="font-serif text-3xl font-normal text-ink">
          Email Verification
        </h2>
        <p className="mt-1 text-sm text-muted">
          Direct employer and registrar confirmation via automated email channels.
        </p>
      </div>

      {/* Gmail Connect / Composer Card */}
      {!gmailConnected ? (
        <SpotCard className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-2 text-accent">
              <Mail className="h-5 w-5" />
            </span>
            <h3 className="font-serif text-2xl text-ink">
              {resultCopy.connectGmailHeading}
            </h3>
          </div>
          <p className="text-xs text-muted max-w-lg">
            {resultCopy.gmailDisclaimer}
          </p>
          <div className="pt-2">
            <button
              onClick={() => setGmailConnected(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)]"
            >
              {resultCopy.connectGmailBtn}
            </button>
          </div>
        </SpotCard>
      ) : (
        <SpotCard className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-muted">Connected as:</span>
              <span className="text-accent font-semibold">{connectedEmail}</span>
            </div>
            <button
              onClick={() => setGmailConnected(false)}
              className="text-xs font-mono text-muted hover:text-ink underline"
            >
              Disconnect
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setConfirmSendOpen(true);
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  To (Employer / Registrar email)
                </label>
                <input
                  type="email"
                  required
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  className="h-10 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                  Template
                </label>
                <select
                  value={template}
                  onChange={(e) => {
                    setTemplate(e.target.value);
                    setSubject(`${e.target.value}: ${data?.candidate?.name || "Candidate"}`);
                  }}
                  className="h-10 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm text-ink focus:border-accent focus:outline-none cursor-pointer"
                >
                  <option value="Employment confirmation">Employment confirmation</option>
                  <option value="Degree confirmation">Degree confirmation</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
                Body
              </label>
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#04141A] transition hover:shadow-[0_0_24px_rgba(45,212,239,0.35)] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>Send verification email</span>
              </button>
            </div>
          </form>
        </SpotCard>
      )}

      {/* Sent Requests List */}
      <div className="space-y-3">
        <h3 className="font-serif text-xl text-ink">Sent Verification Requests</h3>

        {requests.length === 0 ? (
          <SpotCard className="p-8 text-center text-xs font-mono text-muted">
            No emails sent yet.
          </SpotCard>
        ) : (
          <div className="grid gap-3">
            {requests.map((req, i) => (
              <SpotCard key={i} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-ink">{req.to}</p>
                  <p className="text-xs text-muted font-mono mt-0.5">
                    {req.template} · {new Date(req.sentAt).toLocaleDateString()}
                  </p>
                </div>
                <StatusChip
                  status={req.status === "sent" ? "partial" : req.status === "replied" ? "pass" : "fail"}
                  label={req.status === "sent" ? "Sent" : req.status === "replied" ? "Replied" : "No reply"}
                />
              </SpotCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
