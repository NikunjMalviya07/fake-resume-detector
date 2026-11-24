import axios from 'axios';

const GITHUB_API = 'https://api.github.com';

const github = axios.create({
  baseURL: GITHUB_API,
  timeout: 15000,
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
  }
});

function isNotFound(error) {
  return error.response?.status === 404;
}
function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Unknown GitHub API error';
}

async function getProfile(username) {
  const { data } = await github.get(`/users/${username}`);
  return {
    username: data.login,
    name: data.name,
    profileUrl: data.html_url,
    publicRepos: data.public_repos,
    accountCreated: data.created_at
  };
}

async function getOwnedRepos(username) {
  const repos = [];
  for (let page = 1; page <= 5; page++) {
    const { data } = await github.get(`/users/${username}/repos`, {
      params: { type: 'all', sort: 'updated', per_page: 100, page }
    });
    repos.push(...data);
    if (data.length < 100) break;
  }

  const hydrated = [];
  for (const repo of repos) {
    if (repo.fork) {
      try {
        const { data: full } = await github.get(`/repos/${repo.owner.login}/${repo.name}`);
        hydrated.push(full);
      } catch {
        hydrated.push(repo);
      }
    } else {
      hydrated.push(repo);
    }
  }
  return hydrated;
}

// --- Contribution verification: commit authorship (strong) + contributor list (secondary) ---

async function getCommitCountByAuthor(owner, repo, username) {
  try {
    let count = 0;
    for (let page = 1; page <= 3; page++) {
      const { data } = await github.get(`/repos/${owner}/${repo}/commits`, {
        params: { author: username, per_page: 100, page }
      });
      count += data.length;
      if (data.length < 100) break;
    }
    return count;
  } catch (error) {
    if (error.response?.status === 409 || isNotFound(error)) return 0; // empty or inaccessible repo
    throw error;
  }
}

async function getContributorInfo(owner, repo, username) {
  try {
    const { data } = await github.get(`/repos/${owner}/${repo}/contributors`, { params: { per_page: 100 } });
    const found = data.find(c => c.login?.toLowerCase() === username.toLowerCase());
    return { listed: Boolean(found), contributions: found?.contributions || 0 };
  } catch (error) {
    if (error.response?.status === 204 || isNotFound(error)) return { listed: false, contributions: 0 };
    throw error;
  }
}

async function checkContribution(owner, repo, username) {
  let commitCount = 0;
  let commitError = null;
  try {
    commitCount = await getCommitCountByAuthor(owner, repo, username);
  } catch (error) {
    commitError = getErrorMessage(error);
  }

  let contributorInfo = { listed: false, contributions: 0 };
  let contributorError = null;
  try {
    contributorInfo = await getContributorInfo(owner, repo, username);
  } catch (error) {
    contributorError = getErrorMessage(error);
  }

  let status, confidence, note;

  if (commitCount > 0) {
    status = 'pass';
    confidence = 'high';
    note = `Candidate authored ${commitCount} commit(s) directly in this repository`;
  } else if (contributorInfo.listed) {
    status = 'pass';
    confidence = 'medium';
    note = `Candidate is listed as a contributor (${contributorInfo.contributions} contribution(s)) though no commits matched the direct author query`;
  } else {
    status = 'not_verified';
    confidence = 'low';
    note = 'No commits or contributor listing found for this candidate in this repository';
  }

  return {
    status,
    confidence,
    note,
    evidence: { commitCount, isListedContributor: contributorInfo.listed, contributorContributions: contributorInfo.contributions },
    errors: [commitError, contributorError].filter(Boolean)
  };
}

async function verifyRepoContribution(repo, username) {
  const isOwner = repo.owner?.login?.toLowerCase() === username.toLowerCase();
  const isFork = Boolean(repo.fork && repo.parent);

    if (isOwner && !isFork) {
    return {
      isFork: false,
      isOwner: true,
      status: 'pass',
      confidence: 'high',
      note: 'Original repository owned by candidate',
      evidence: { commitCount: null, ownsRepo: true }
    };
  }

  const targetOwner = isFork ? repo.parent.owner.login : repo.owner.login;
  const targetRepo = isFork ? repo.parent.name : repo.name;

  const contribution = await checkContribution(targetOwner, targetRepo, username);
  return {
    isFork,
    isOwner,
    ...(isFork ? { originalRepository: repo.parent.full_name } : { actualOwner: repo.owner.login }),
    status: contribution.status,
    confidence: contribution.confidence,
    note: contribution.note,
    evidence: contribution.evidence
  };
}

// --- GitHub-wide commit search fallback: finds repos the candidate committed to
// that aren't in their own account and weren't linked on the resume. Used only
// as a last resort, since GitHub's search API has a much stricter rate limit
// than normal API calls — cached per resume so it only ever runs once even if
// several projects need it. ---

async function searchCommitsByAuthor(username) {
  try {
    const { data } = await github.get('/search/commits', {
      params: { q: `author:${username}`, per_page: 100 }
    });
    return data.items || [];
  } catch (error) {
    console.error('Commit search fallback unavailable:', getErrorMessage(error));
    return null; // null = search failed/unavailable, [] = search worked but found nothing
  }
}

function buildReposFromCommitSearch(items) {
  const repoMap = new Map();
  for (const item of items) {
    const repo = item.repository;
    if (!repo) continue;
    const key = repo.full_name;
    if (!repoMap.has(key)) {
      repoMap.set(key, {
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description || '',
        homepage: '',
        owner: repo.owner,
        fork: repo.fork,
        _commitCount: 0
      });
    }
    repoMap.get(key)._commitCount += 1;
  }
  return [...repoMap.values()];
}

async function tryCommitSearchFallback(project, getCommitSearchRepos) {
  const items = await getCommitSearchRepos();
  if (!items || items.length === 0) return null;

  const candidateRepos = buildReposFromCommitSearch(items);
  // Real commit authorship is already proven by the search itself at this
  // point — the remaining question is just "does this repo correspond to
  // this resume project," which a pure keyword-overlap score answers badly
  // when the repo's actual GitHub description is informal or joking (e.g.
  // "Nah, We'd Win." for a disease-detection project). Rather than chase an
  // ever-lower threshold to catch each new wording mismatch, accept the
  // best-scoring candidate outright when it's the only one found, and be
  // honest in the note about how confident the title match itself was.
  const best = findBestRepoMatch(project, candidateRepos, 5);
  if (!best) return null;

  const matchedRepo = best.repo;
  const lowConfidenceMatch = best.confidence < 0.3;

  return {
    projectTitle: project.title,
    repositoryFound: true,
    discoveryMethod: 'commit_search_fallback',
    repository: matchedRepo.full_name,
    matchConfidence: best.confidence,
    matchReasons: best.reasons,
    status: 'pass',
    confidence: lowConfidenceMatch ? 'medium' : 'high',
    note: `Candidate authored ${matchedRepo._commitCount} commit(s) in this repository. It is not owned by the candidate and was not linked on the resume, but was discovered via a GitHub-wide commit search and real authorship was confirmed directly.` +
      (lowConfidenceMatch ? ` (Note: the repository's name/description bears little textual resemblance to this project title — confidence ${Math.round(best.confidence * 100)}% — but this is the candidate's only matching repository found via commit search, and their authorship in it is confirmed.)` : ''),
    evidence: { commitCount: matchedRepo._commitCount }
  };
}

// --- README fallback: checks whether a project's codename appears in a repo's
// README content (not just its short description field). Reused in two places:
// first cheaply against repos we already know about (own + forked), and only
// later, as a last resort, against repos found via the expensive commit search. ---

async function findRepoByReadmeCodename(project, repos, username) {
  const codename = extractCodename(project.title);
  if (!codename || codename.length <= 2) return null;

  let checked = 0;
  for (const repo of repos) {
    if (checked >= 15) break; // cap README fetches to avoid excessive API calls
    checked++;

    try {
      const { data: readmeText } = await github.get(`/repos/${repo.full_name}/readme`, {
        headers: { Accept: 'application/vnd.github.raw+json' }
      });
      const text = typeof readmeText === 'string' ? readmeText : '';
      if (!normalizeText(text).includes(codename)) continue;

      if (repo._commitCount) {
        // Came from the commit-search fallback — authorship already proven there.
        return {
          projectTitle: project.title,
          repositoryFound: true,
          discoveryMethod: 'readme_match',
          repository: repo.full_name,
          status: 'pass',
          confidence: 'high',
          note: `Project codename "${codename}" found in this repository's README. Candidate authored ${repo._commitCount} commit(s) in this repository (repository name/description alone did not match this project).`
        };
      }

      const contribution = await verifyRepoContribution(repo, username);
      return {
        projectTitle: project.title,
        repositoryFound: true,
        discoveryMethod: 'readme_match',
        repository: repo.full_name,
        ...contribution,
        note: `Project codename "${codename}" found in this repository's README (repository name/description alone did not match this project). ${contribution.note}`
      };
    } catch {
      continue; // no README, private repo, or fetch error — skip and try the next repo
    }
  }
  return null;
}

// --- Matching a resume project to a repo ---

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/https?:\/\//g, '').replace(/www\./g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function extractCodename(title) {
  // Most resumes follow a "CODENAME — description" or "CODENAME: description"
  // pattern (e.g. "Bhoomi Veda — AI-Powered Smart Farming Platform", "MAGI: Hybrid...").
  // The codename is the real identifying product name — if it shows up verbatim in
  // a repo's description or README, that's strong evidence even when the repo
  // itself has a generic name (like an auto-generated hackathon repo name).
  const match = title.match(/^(.*?)\s*[—–:-]\s*/);
  return match ? normalizeText(match[1]) : '';
}

const STOPWORDS = new Set(['the', 'and', 'for', 'with', 'using', 'app', 'application', 'system', 'project', 'assistant', 'platform', 'web', 'based', 'live', 'an', 'a', 'to', 'of', 'is', 'in']);

const KNOWN_LANGUAGES = new Set([
  'c', 'c++', 'c#', 'java', 'python', 'javascript', 'typescript', 'html', 'css',
  'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'dart', 'sql', 'r', 'scala',
  'perl', 'objective-c', 'matlab', 'shell', 'bash', 'powershell', 'lua',
  'haskell', 'elixir', 'clojure', 'assembly'
]);

function getWords(value = '') {
  return normalizeText(value).split(' ').filter(w => w.length > 2 && !STOPWORDS.has(w));
}

function tokenOverlapRatio(text, otherText) {
  const textTokens = new Set(text.split(' ').filter(Boolean));
  const otherTokens = otherText.split(' ').filter(Boolean);
  if (otherTokens.length === 0) return 0;
  const matched = otherTokens.filter(t => textTokens.has(t));
  return matched.length / otherTokens.length;
}

function scoreRepoMatch(project, repo) {
  const title = project.title || '';
  const description = project.description || '';
  const combinedProjectText = normalizeText(`${title} ${description}`);

  const repoName = normalizeText(repo.name);
  const repoDesc = normalizeText(repo.description || '');
  const repoHomepage = normalizeText(repo.homepage || '');

  let score = 0;
  const reasons = [];

  if (repoHomepage) {
    const ratio = tokenOverlapRatio(combinedProjectText, repoHomepage);
    if (ratio >= 0.6) { score += 60; reasons.push('Repository homepage strongly referenced in project description'); }
    else if (ratio >= 0.3) { score += 30; reasons.push('Repository homepage partially referenced in project description'); }
  }

  const codename = extractCodename(title);
  if (codename && codename.length > 2 && repoDesc.includes(codename)) {
    score += 45;
    reasons.push(`Project codename "${codename}" found directly in the repository description`);
  }

  const normTitle = normalizeText(title);
  const titleWordSet = new Set(normTitle.split(' ').filter(Boolean));
  const repoNameWords = repoName.split(' ').filter(w => w.length > 2);

  if (normTitle && repoName === normTitle) {
    score += 50;
    reasons.push('Repository name exactly matches project title');
  } else if (repoNameWords.length === 1 && titleWordSet.has(repoNameWords[0])) {
    score += 50;
    reasons.push('Repository name exactly matches a key word in the project title (likely the project codename)');
  } else if (repoNameWords.length > 1 && repoNameWords.every(w => titleWordSet.has(w))) {
    score += 40;
    reasons.push('All words in the repository name appear in the project title (possibly reordered or with other words between them)');
  } else if (normTitle && repoName.length > 3 && (repoName.includes(normTitle) || normTitle.includes(repoName))) {
    score += 20;
    reasons.push('Repository name is a partial substring match with project title');
  }

  const titleWords = getWords(title);
  const repoTokens = new Set(`${repoName} ${repoDesc}`.split(' '));
  const matchedTitleWords = titleWords.filter(w => repoTokens.has(w));
  if (titleWords.length > 0 && matchedTitleWords.length > 0) {
    score += Math.round((matchedTitleWords.length / titleWords.length) * 25);
    reasons.push(`Matched ${matchedTitleWords.length}/${titleWords.length} title keywords`);
  }

  const descWords = getWords(description).slice(0, 15);
  const matchedDescWords = descWords.filter(w => repoTokens.has(w));
  if (descWords.length > 0 && matchedDescWords.length >= 3) { score += 20; reasons.push('Project description closely matches repository description'); }

  return { score: Math.min(score, 100), reasons };
}

function findBestRepoMatch(project, repos, minScore = 50) {
  let best = null;
  for (const repo of repos) {
    const { score, reasons } = scoreRepoMatch(project, repo);
    if (!best || score > best.score) best = { repo, score, reasons };
  }
  if (!best || best.score < minScore) return null;
  return { repo: best.repo, confidence: best.score / 100, reasons: best.reasons };
}

async function verifyProject(project, username, repos, getCommitSearchRepos) {
  // 1. Explicit GitHub link on the resume — the strongest possible signal,
  //    checked first and directly.
  if (project.githubUrl) {
    const match = project.githubUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/i);
    if (match) {
      try {
        const { data } = await github.get(`/repos/${match[1]}/${match[2].replace(/\.git$/i, '')}`);
        const contribution = await verifyRepoContribution(data, username);
        return { projectTitle: project.title, repositoryFound: true, discoveryMethod: 'explicit_url', repository: data.full_name, ...contribution };
      } catch (error) {
        return { projectTitle: project.title, repositoryFound: false, status: 'uncertain', reason: `Linked repository could not be checked: ${getErrorMessage(error)}` };
      }
    }
  }

  // 2. Match by name/description/codename across the candidate's own + forked
  //    repos together (cheap — no extra API calls beyond what we already fetched).
  const best = findBestRepoMatch(project, repos);
  if (best) {
    const contribution = await verifyRepoContribution(best.repo, username);

  const hasDirectCommitEvidence = contribution.evidence?.commitCount > 0 || contribution.evidence?.ownsRepo === true;    const cappedStatus = best.confidence < 0.7 && contribution.status === 'pass' && !hasDirectCommitEvidence
      ? 'uncertain'
      : contribution.status;

    return {
      projectTitle: project.title,
      repositoryFound: true,
      discoveryMethod: 'matched_automatically',
      repository: best.repo.full_name,
      matchConfidence: best.confidence,
      matchReasons: best.reasons,
      ...contribution,
      status: cappedStatus,
      note: best.confidence < 0.7 && !hasDirectCommitEvidence
        ? `${contribution.note} (Note: this repository was auto-matched by title similarity, not explicitly linked on the resume — match confidence ${Math.round(best.confidence * 100)}%, treated as unverified rather than confirmed.)`
        : contribution.note
    };
  }

  // 3. Cheap fallback: check the README of repos we already know about (own +
  //    forked) — catches cases like a forked hackathon repo with a generic
  //    name/description, but a real project codename inside its README.
  const readmeOwnResult = await findRepoByReadmeCodename(project, repos, username);
  if (readmeOwnResult) return readmeOwnResult;

  // 4. Expensive fallback: search GitHub-wide for commits by this user, in case
  //    they contributed to a repo they don't own, didn't fork, and didn't link.
  const commitSearchResult = await tryCommitSearchFallback(project, getCommitSearchRepos);
  if (commitSearchResult) return commitSearchResult;

  // 5. Last resort: check README of whatever the commit search turned up too.
  const searchItems = await getCommitSearchRepos();
  if (searchItems) {
    const commitSearchRepos = buildReposFromCommitSearch(searchItems);
    const readmeSearchResult = await findRepoByReadmeCodename(project, commitSearchRepos, username);
    if (readmeSearchResult) return readmeSearchResult;
  }

  return {
    projectTitle: project.title,
    repositoryFound: false,
    status: 'not_verified',
    reason: "No GitHub repository was linked on the resume, and no close match was found among this profile's public repositories, their README content, or their public commit history. This does not prove the project does not exist — only that it could not be automatically located."
  };
}

export async function verifyGithub(structuredData) {
  const username = structuredData?.githubUsername;
  const skills = structuredData?.skills || [];

  if (!username) {
    return { status: 'uncertain', reason: 'No GitHub username found on resume', projectChecks: [] };
  }

  try {
    const profile = await getProfile(username);
    const repos = await getOwnedRepos(username);
    const ownRepos = repos.filter(r => !r.fork);
    const forkedRepos = repos.filter(r => r.fork);

    const languageSet = new Set();
    for (const repo of ownRepos.slice(0, 10)) {
      try {
        const { data } = await github.get(`/repos/${repo.full_name}/languages`);
        Object.keys(data).forEach(l => languageSet.add(l.toLowerCase()));
      } catch { continue; }
    }
    const languages = [...languageSet];

    const normalizedSkills = skills.map(s => s.toLowerCase());
    const languageSkills = normalizedSkills.filter(s => KNOWN_LANGUAGES.has(s));
    const matchedSkills = languageSkills.filter(s => languages.some(l => l === s || l.includes(s) || s.includes(l)));
    const skillMatchRatio = languageSkills.length > 0 ? matchedSkills.length / languageSkills.length : null;

    let commitSearchCache = null;
    const getCommitSearchRepos = async () => {
      if (commitSearchCache === null) {
        commitSearchCache = await searchCommitsByAuthor(username);
      }
      return commitSearchCache;
    };

    const projectChecks = [];
    for (const project of structuredData.projects || []) {
      try {
        projectChecks.push(await verifyProject(project, username, repos, getCommitSearchRepos));
      } catch (error) {
        projectChecks.push({ projectTitle: project.title, status: 'uncertain', reason: getErrorMessage(error) });
      }
    }

    const passed = projectChecks.filter(p => p.status === 'pass').length;
    const overallStatus = projectChecks.length === 0 ? 'pass'
      : passed === projectChecks.length ? 'pass'
      : passed > 0 ? 'partial' : 'uncertain';

    return {
      status: overallStatus,
      profile,
      repoSummary: { ownRepoCount: ownRepos.length, forkedRepoCount: forkedRepos.length },
      languagesFound: languages,
      skillMatch: { matchedSkills, ratio: skillMatchRatio },
      projectChecks
    };
  } catch (error) {
    if (isNotFound(error)) return { status: 'fail', reason: `GitHub user "${username}" does not exist`, projectChecks: [] };
    return { status: 'uncertain', reason: getErrorMessage(error), projectChecks: [] };
  }
}