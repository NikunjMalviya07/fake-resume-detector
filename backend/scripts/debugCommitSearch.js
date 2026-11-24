import dotenv from 'dotenv';
dotenv.config();
import axios from 'axios';

const USERNAME = 'R4ZEROMAN';

const github = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
  }
});

async function run() {
  try {
    const { data } = await github.get('/search/commits', {
      params: { q: `author:${USERNAME}`, per_page: 100 }
    });
    console.log(`Total commits found by search API: ${data.total_count}`);
    const magiCommits = data.items.filter(i => i.repository?.full_name?.toLowerCase().includes('magi'));
    console.log(`\nCommits in a "magi"-named repo: ${magiCommits.length}`);
    magiCommits.forEach(c => console.log(`  - ${c.repository.full_name} | ${c.sha.slice(0,7)} | ${c.commit.message.split('\n')[0]}`));
    console.log('\nAll repos found via search:');
    [...new Set(data.items.map(i => i.repository?.full_name))].forEach(r => console.log(`  - ${r}`));
  } catch (err) {
    console.error('Search failed:', err.response?.status, err.response?.data || err.message);
  }
}

run();