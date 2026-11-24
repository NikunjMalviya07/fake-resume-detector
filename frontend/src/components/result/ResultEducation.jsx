import SpotCard from "../ui/SpotCard";
import StatBar from "../ui/StatBar";
import StatusChip from "../ui/StatusChip";
import { resultCopy } from "../../content/copy";

function formatFieldName(name) {
  if (!name) return "";
  if (name === "cgpa") return "CGPA";
  if (name === "tenthPercentage") return "10th percentage";
  return name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
}

export default function ResultEducation({ data }) {
  const edu = data?.education || {};
  const record = edu.record || {};
  const checks = record.checks || [];

  const confidencePct = Math.round((edu.confidence ?? 0.9) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-normal text-ink">Education Verification</h2>
        <p className="mt-1 text-sm text-muted">
          Institutional accreditation and candidate enrollment records.
        </p>
      </div>

      {/* Institution Card */}
      <SpotCard className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Institution Match
            </span>
            <div className="mt-2 flex items-center gap-3 flex-wrap">
              <span className="text-lg font-medium text-ink">
                {edu.claimedInstitution || "Claimed institution"}
              </span>
              <span className="font-mono text-muted text-xs">→</span>
              <span className="text-lg font-semibold text-accent">
                {edu.matchedInstitution || edu.claimedInstitution}
              </span>
            </div>
          </div>
          <StatusChip status={edu.status} />
        </div>

        <div className="pt-2">
          <StatBar
            label={`Match confidence: ${confidencePct}%`}
            count={confidencePct}
            total={100}
            color="var(--accent)"
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
          {edu.checks?.collegeMatch !== undefined && (
            <StatusChip
              status={edu.checks.collegeMatch ? "pass" : "fail"}
              label={edu.checks.collegeMatch ? "College recognized" : "College unconfirmed"}
            />
          )}
          {edu.checks?.degreeMatch !== undefined && (
            <StatusChip
              status={edu.checks.degreeMatch ? "pass" : "fail"}
              label={edu.checks.degreeMatch ? "Degree recognized" : "Degree not recognized"}
            />
          )}
          {edu.checks?.emailDomainMatch !== undefined && (
            <StatusChip
              status={edu.checks.emailDomainMatch ? "pass" : "uncertain"}
              label={edu.checks.emailDomainMatch ? "Official email domain" : "Domain check inconclusive"}
            />
          )}
        </div>
      </SpotCard>

      {/* Academic Records Comparison */}
      <SpotCard className="overflow-hidden p-0">
        <div className="border-b border-line bg-surface-2 p-4 flex items-center justify-between">
          <h3 className="font-serif text-xl text-ink">Claimed vs Recorded Academic Record</h3>
          <StatusChip status={record.status} />
        </div>

        {record.status === "uncertain" && checks.length === 0 ? (
          <div className="p-6 text-center text-sm font-mono text-muted">
            {resultCopy.noRecordFound}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface font-mono text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-4">Field</th>
                  <th className="py-3 px-4">Claimed (Resume)</th>
                  <th className="py-3 px-4">Recorded (Database)</th>
                  <th className="py-3 px-4 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {checks.map((c, i) => (
                  <tr key={i} className="hover:bg-surface-2/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-muted">
                      {formatFieldName(c.field)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-ink">
                      {c.claimed || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-muted">
                      {c.recorded || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <StatusChip
                        status={c.matched ? "pass" : "fail"}
                        label={c.matched ? "Matched" : "Mismatch"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SpotCard>
    </div>
  );
}
