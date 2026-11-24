import axios from 'axios';

const CF_API = 'https://codeforces.com/api';
const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';

const cf = axios.create({ baseURL: CF_API, timeout: 15000 });

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
};

function getErrorMessage(error) {
  return error.response?.data?.comment || error.response?.data?.message || error.message || 'Unknown error';
}

// ==================== Codeforces (primary, official public API) ====================

async function getCodeforcesProfile(handle) {
  const { data } = await cf.get('/user.info', { params: { handles: handle } });
  const user = data.result?.[0];
  if (!user) return null;
  return {
    handle: user.handle,
    rating: user.rating ?? null,
    maxRating: user.maxRating ?? null,
    rank: user.rank ?? null,
    maxRank: user.maxRank ?? null
  };
}

async function getCodeforcesSolvedCount(handle) {
  const { data } = await cf.get('/user.status', { params: { handle, from: 1, count: 10000 } });
  const solved = new Set();
  for (const sub of data.result || []) {
    if (sub.verdict === 'OK' && sub.problem) {
      solved.add(`${sub.problem.contestId ?? 'gym'}-${sub.problem.index}`);
    }
  }
  return solved.size;
}

async function verifyCodeforces(claim) {
  if (!claim?.handle) return null;

  try {
    const profile = await getCodeforcesProfile(claim.handle);
    if (!profile) {
      return { platform: 'codeforces', status: 'fail', reason: `Codeforces handle "${claim.handle}" does not exist` };
    }

    let solvedCount = null;
    try {
      solvedCount = await getCodeforcesSolvedCount(claim.handle);
    } catch {
      // solved-count lookup failing doesn't invalidate the profile check itself
    }

    const notes = [];
    let status = 'pass';
    let confidence = 'high';

    if (claim.claimedRating && profile.rating) {
      const diff = Math.abs(profile.rating - claim.claimedRating);
      if (diff > 100) {
        status = 'uncertain';
        confidence = 'medium';
        notes.push(`Resume claims rating ~${claim.claimedRating}, actual current rating is ${profile.rating} (diff ${diff})`);
      } else {
        notes.push(`Claimed rating ~${claim.claimedRating} is consistent with actual rating ${profile.rating}`);
      }
    }

    if (claim.claimedSolvedCount && solvedCount !== null) {
      if (solvedCount < claim.claimedSolvedCount * 0.5) {
        status = 'uncertain';
        confidence = 'medium';
        notes.push(`Resume claims ~${claim.claimedSolvedCount} problems solved, only ${solvedCount} accepted submissions found`);
      } else {
        notes.push(`Claimed ~${claim.claimedSolvedCount} problems solved is consistent with ${solvedCount} accepted submissions found`);
      }
    }

    return {
      platform: 'codeforces',
      status,
      confidence,
      profile,
      solvedCount,
      note: notes.length ? notes.join('; ') : `Profile verified — current rating ${profile.rating ?? 'unrated'}, rank ${profile.rank ?? 'unranked'}, ${solvedCount ?? '?'} problems solved`
    };
  } catch (error) {
    return { platform: 'codeforces', status: 'uncertain', reason: getErrorMessage(error) };
  }
}

// ==================== LeetCode (unofficial, best-effort) ====================

async function verifyLeetcode(claim) {
  if (!claim?.username) return null;

  const query = `query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      submitStats: submitStatsGlobal {
        acSubmissionNum { difficulty count }
      }
    }
  }`;

  try {
    const { data } = await axios.post(LEETCODE_GRAPHQL, { query, variables: { username: claim.username } }, {
      timeout: 15000,
      headers: { 'Content-Type': 'application/json', Referer: `https://leetcode.com/${claim.username}/`, ...BROWSER_HEADERS }
    });

    const user = data?.data?.matchedUser;
    if (!user) {
      return { platform: 'leetcode', status: 'fail', reason: `LeetCode username "${claim.username}" does not exist` };
    }

    const totalSolved = user.submitStats.acSubmissionNum.find(s => s.difficulty === 'All')?.count ?? 0;

    let status = 'pass';
    let note = `Profile verified — ${totalSolved} problems solved`;
    if (claim.claimedSolvedCount && totalSolved < claim.claimedSolvedCount * 0.5) {
      status = 'uncertain';
      note = `Resume claims ~${claim.claimedSolvedCount} problems solved, only ${totalSolved} found on profile`;
    }

    return { platform: 'leetcode', status, confidence: 'medium', totalSolved, note };
  } catch (error) {
    return { platform: 'leetcode', status: 'uncertain', reason: `LeetCode check unavailable (unofficial API): ${getErrorMessage(error)}` };
  }
}

// ==================== GeeksforGeeks (unofficial, best-effort) ====================

async function verifyGeeksforgeeks(claim) {
  if (!claim?.username) return null;

  try {
    const { data } = await axios.get(`https://authapi.geeksforgeeks.org/api-get/user-detail/?handle=${encodeURIComponent(claim.username)}`, {
      timeout: 15000,
      headers: BROWSER_HEADERS
    });

    const profile = data?.data || data?.result || null;
    if (!profile || Object.keys(profile).length === 0) {
      return { platform: 'geeksforgeeks', status: 'fail', reason: `GeeksforGeeks username "${claim.username}" does not exist, or the profile could not be read from GFG's endpoint` };
    }

    const totalSolved = profile.total_problems_solved ?? profile.score ?? null;

    let status = 'pass';
    let note = `Profile found${totalSolved !== null ? ` — ${totalSolved} problems/score reported` : ''}`;
    if (claim.claimedSolvedCount && totalSolved !== null && totalSolved < claim.claimedSolvedCount * 0.5) {
      status = 'uncertain';
      note = `Resume claims ~${claim.claimedSolvedCount} problems solved, GFG profile reports ${totalSolved}`;
    }

    return { platform: 'geeksforgeeks', status, confidence: 'medium', totalSolved, raw: profile, note };
  } catch (error) {
    return { platform: 'geeksforgeeks', status: 'uncertain', reason: `GeeksforGeeks check unavailable (unofficial API): ${getErrorMessage(error)}` };
  }
}

// ==================== HackerRank (unofficial, best-effort) ====================

async function verifyHackerrank(claim) {
  if (!claim?.username) return null;

  try {
    const { data } = await axios.get(`https://www.hackerrank.com/rest/contests/master/hackers/${encodeURIComponent(claim.username)}/profile`, {
      timeout: 15000,
      headers: BROWSER_HEADERS
    });

    const model = data?.model;
    if (!model) {
      return { platform: 'hackerrank', status: 'fail', reason: `HackerRank username "${claim.username}" does not exist` };
    }

    let badges = [];
    try {
      const { data: badgeData } = await axios.get(`https://www.hackerrank.com/rest/hackers/${encodeURIComponent(claim.username)}/badges`, {
        timeout: 15000,
        headers: BROWSER_HEADERS
      });
      badges = (badgeData?.models || []).map(b => ({ category: b.badge_name, stars: b.stars }));
    } catch {
      // badge lookup failing doesn't invalidate the profile check itself
    }

    let status = 'pass';
    const notes = [`Profile verified — ${badges.length} badge(s) found`];

    if (Array.isArray(claim.claimedBadges) && claim.claimedBadges.length > 0) {
      const actualCategories = badges.map(b => normalizeForMatch(b.category));
      const unmatched = claim.claimedBadges.filter(cb => !actualCategories.includes(normalizeForMatch(cb)));
      if (unmatched.length > 0) {
        status = 'uncertain';
        notes.push(`Could not confirm claimed badge(s): ${unmatched.join(', ')}`);
      }
    }

    return { platform: 'hackerrank', status, confidence: 'medium', badges, note: notes.join('; ') };
  } catch (error) {
    return { platform: 'hackerrank', status: 'uncertain', reason: `HackerRank check unavailable (unofficial API): ${getErrorMessage(error)}` };
  }
}

function normalizeForMatch(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

// ==================== Aggregator ====================

export async function verifyCompetitiveProgramming(structuredData) {
  const cpData = structuredData?.competitiveProgramming || {};
  const results = [];

  const cfResult = await verifyCodeforces(cpData.codeforces);
  if (cfResult) results.push(cfResult);

  const lcResult = await verifyLeetcode(cpData.leetcode);
  if (lcResult) results.push(lcResult);

  const gfgResult = await verifyGeeksforgeeks(cpData.geeksforgeeks);
  if (gfgResult) results.push(gfgResult);

  const hrResult = await verifyHackerrank(cpData.hackerrank);
  if (hrResult) results.push(hrResult);

  if (results.length === 0) {
    return { status: 'uncertain', reason: 'No competitive programming handles found on resume', platforms: [] };
  }

  // Only Codeforces (the one platform with an official, reliable API) can drag
  // the overall status down to 'fail'. The three unofficial ones never do —
  // they can only push toward 'uncertain' when something looks off, since a
  // broken scrape should never read as proof the candidate lied.
  const officialResults = results.filter(r => r.platform === 'codeforces');
  const hasOfficialFail = officialResults.some(r => r.status === 'fail');

  const passed = results.filter(r => r.status === 'pass').length;
  const overallStatus = hasOfficialFail ? 'fail'
    : passed === results.length ? 'pass'
    : passed > 0 ? 'partial' : 'uncertain';

  return { status: overallStatus, platforms: results };
}