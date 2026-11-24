import { ExternalLink } from "lucide-react";
import SpotCard from "../ui/SpotCard";
import StatusChip from "../ui/StatusChip";
import { resultCopy } from "../../content/copy";

export default function ResultPersonal({ data }) {
  const cand = data?.candidate || {};
  const eduChecks = data?.education?.checks || {};

  const fields = [
    {
      label: "Full Name",
      value: cand.name,
      checkStatus: cand.name ? "pass" : null,
      checkLabel: cand.name ? "Provided" : null,
    },
    {
      label: "Email Address",
      value: cand.email,
      checkStatus: eduChecks.emailDomainMatch ? "pass" : "uncertain",
      checkLabel: eduChecks.emailDomainMatch ? "Domain matched" : "Domain check pending",
    },
    {
      label: "Phone Number",
      value: cand.phone,
      checkStatus: cand.phone ? "pass" : null,
      checkLabel: cand.phone ? "Valid format" : null,
    },
    {
      label: "College / University",
      value: cand.college,
      checkStatus: eduChecks.collegeMatch ? "pass" : "partial",
      checkLabel: eduChecks.collegeMatch ? "Recognized college" : "Unverified",
    },
    {
      label: "Degree",
      value: cand.degree,
      checkStatus: eduChecks.degreeMatch ? "pass" : null,
      checkLabel: eduChecks.degreeMatch ? "Degree recognized" : null,
    },
    {
      label: "GitHub Profile",
      value: cand.githubUrl,
      isLink: Boolean(cand.githubUrl),
      checkStatus: data?.github?.status || "pass",
      checkLabel: data?.github?.status ? "Profile active" : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-normal text-ink">Personal Details</h2>
        <p className="mt-1 text-sm text-muted">
          Contact identity and institutional claims cross-checked against source directories.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <SpotCard key={f.label} className="p-5 flex flex-col justify-between space-y-3">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                {f.label}
              </span>
              {f.checkStatus && (
                <StatusChip status={f.checkStatus} label={f.checkLabel} />
              )}
            </div>

            <div>
              {f.value ? (
                f.isLink ? (
                  <a
                    href={f.value}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-base font-medium text-accent hover:underline break-all"
                  >
                    <span>{f.value}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ) : (
                  <p className="text-base font-medium text-ink break-words">{f.value}</p>
                )
              ) : (
                <p className="font-mono text-xs text-muted/60">{resultCopy.notProvided}</p>
              )}
            </div>
          </SpotCard>
        ))}
      </div>
    </div>
  );
}
