import { ExternalLink, GitBranch, FolderGit2 } from "lucide-react";
import SpotCard from "../ui/SpotCard";
import StatBar from "../ui/StatBar";
import StatusChip from "../ui/StatusChip";

export default function ResultGithub({ data }) {
  const gh = data?.github || {};
  const profile = gh.profile || {};
  const projectChecks = gh.projectChecks || [];
  const skillRatio = gh.skillMatch?.ratio ? Math.round(gh.skillMatch.ratio * 100) : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-normal text-ink">GitHub Verification</h2>
        <p className="mt-1 text-sm text-muted">
          Public repositories, verified commit authorship, and codebase technology checks.
        </p>
      </div>

      {/* Profile Card */}
      <SpotCard className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-2 text-accent">
              <FolderGit2 className="h-5 w-5" />
            </span>
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                Profile
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={profile.profileUrl || `https://github.com/${profile.username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-ink hover:text-accent flex items-center gap-1"
                >
                  <span>@{profile.username || "candidate"}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="font-mono text-xs text-muted">
                  · {profile.publicRepos ?? 0} public repositories
                </span>
              </div>
            </div>
          </div>

          <StatusChip status={gh.status} />
        </div>

        {gh.reason && (
          <p className="text-xs text-muted font-sans border-t border-line pt-3">
            {gh.reason}
          </p>
        )}

        {skillRatio !== null && (
          <div className="pt-2">
            <StatBar
              label={`${skillRatio}% of claimed skills found in repository languages`}
              count={skillRatio}
              total={100}
              color="var(--accent)"
            />
          </div>
        )}
      </SpotCard>

      {/* Projects Checks */}
      <div className="space-y-3">
        <h3 className="font-serif text-xl text-ink">Project Authorship Checks</h3>

        {projectChecks.length === 0 ? (
          <SpotCard className="p-6 text-center text-xs font-mono text-muted">
            No projects evaluated.
          </SpotCard>
        ) : (
          <div className="grid gap-3">
            {projectChecks.map((proj, i) => (
              <SpotCard key={i} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-accent shrink-0" />
                    <span className="font-medium text-ink">{proj.projectTitle}</span>
                  </div>
                  <p className="text-xs text-muted font-sans">{proj.reason}</p>
                </div>
                <StatusChip status={proj.status} />
              </SpotCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
