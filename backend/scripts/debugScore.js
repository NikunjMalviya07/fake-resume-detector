import 'dotenv/config';
import axios from 'axios';

const github = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
  }
});

// --- exact copies of githubService.js's private scoring functions, so we
// can see the REAL score instead of guessing ---
function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/https?:\/\//g, '').replace(/www\./g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function extractCodename(title) {
  const match = title.match(/^(.*?)\s*[—–:-]\s*/);
  return match ? normalizeText(match[1]) : '';
}
const STOPWORDS = new Set(['the','and','for','with','using','app','application','system','project','assistant','platform','web','based','live','an','a','to','of','is','in']);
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
    if (ratio >= 0.6) { score += 60; reasons.push('Repository homepage strongly referenced'); }
    else if (ratio >= 0.3) { score += 30; reasons.push('Repository homepage partially referenced'); }
  }
  const codename = extractCodename(title);
  if (codename && codename.length > 2 && repoDesc.includes(codename)) {
    score += 45; reasons.push(`Codename "${codename}" found in repo description`);
  }
  const normTitle = normalizeText(title);
  const titleWordSet = new Set(normTitle.split(' ').filter(Boolean));
  const repoNameWords = repoName.split(' ').filter(w => w.length > 2);
  if (normTitle && repoName === normTitle) { score += 50; reasons.push('Repo name exactly matches title'); }
  else if (repoNameWords.length === 1 && titleWordSet.has(repoNameWords[0])) { score += 50; reasons.push('Repo name matches a key word in title'); }
  else if (repoNameWords.length > 1 && repoNameWords.every(w => titleWordSet.has(w))) { score += 40; reasons.push('All repo name words appear in title'); }
  else if (normTitle && repoName.length > 3 && (repoName.includes(normTitle) || normTitle.includes(repoName))) { score += 20; reasons.push('Partial substring match'); }

  const titleWords = getWords(title);
  const repoTokens = new Set(`${repoName} ${repoDesc}`.split(' '));
  const matchedTitleWords = titleWords.filter(w => repoTokens.has(w));
  if (titleWords.length > 0 && matchedTitleWords.length > 0) {
    score += Math.round((matchedTitleWords.length / titleWords.length) * 25);
    reasons.push(`Matched ${matchedTitleWords.length}/${titleWords.length} title keywords: [${matchedTitleWords.join(', ')}]`);
  }
  const descWords = getWords(description).slice(0, 15);
  const matchedDescWords = descWords.filter(w => repoTokens.has(w));
  if (descWords.length > 0 && matchedDescWords.length >= 3) { score += 20; reasons.push(`Description overlap: [${matchedDescWords.join(', ')}]`); }

  return { score: Math.min(score, 100), reasons, repoDescUsed: repoDesc, titleWordsUsed: titleWords, descWordsUsed: descWords };
}

async function run() {
  const { data: repo } = await github.get('/repos/Discos1ty/MAGI');
  console.log('Real repo.description from GitHub:', JSON.stringify(repo.description));
  console.log('Real repo.homepage from GitHub:', JSON.stringify(repo.homepage));

  const project = {
    title: 'Hybrid Quantum Machine Learning for Disease Detection',
    description: 'Built the classical ML and data preprocessing stages of a hybrid quantum-classical pipeline. Explored benchmarking of XGBoost against a simulated Variational Quantum Classifier (VQC). Scope: Introductory exposure; not clinically validated or deployed.'
  };

  const result = scoreRepoMatch(project, repo);
  console.log('\nComputed score:', result.score);
  console.log('Reasons:', result.reasons);
  console.log('titleWords used:', result.titleWordsUsed);
  console.log('descWords used:', result.descWordsUsed);
}

run().catch(err => console.error('Failed:', err.response?.data || err.message));