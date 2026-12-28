import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_DIR = path.join(__dirname, 'data');
const OUT_PATH = path.join(DATA_DIR, 'github.json');

const HEADERS = {
  'User-Agent': 'Akshatbhati31-Profile-README-Generator',
  Accept: 'application/vnd.github+json'
};
if (process.env.GITHUB_TOKEN) {
  HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function fetchContributions(username) {
  const res = await fetch(`https://github.com/users/${username}/contributions`, {
    headers: { 'User-Agent': HEADERS['User-Agent'] }
  });
  if (!res.ok) throw new Error(`Contributions HTTP ${res.status}`);
  const html = await res.text();

  const days = [];
  const countMap = new Map();
  const idToDate = new Map();

  // Match each <td> regardless of attribute order
  const tdAllRegex = /<td\b[^>]*>/g;
  let m;
  const rawCells = [];
  while ((m = tdAllRegex.exec(html)) !== null) {
    const tag = m[0];
    if (!tag.includes('ContributionCalendar-day')) continue;
    const dateMatch = tag.match(/data-date="([^"]+)"/);
    const levelMatch = tag.match(/data-level="([0-4])"/);
    const idMatch = tag.match(/id="([^"]+)"/);
    if (!dateMatch || !levelMatch) continue;
    const date = dateMatch[1];
    const level = Number(levelMatch[1]);
    if (idMatch) idToDate.set(idMatch[1], date);
    rawCells.push({ date, level });
  }

  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  while ((m = tipRegex.exec(html)) !== null) {
    const date = idToDate.get(m[1]);
    if (!date) continue;
    const text = m[2].trim();
    const numMatch = text.match(/^([\d,]+)\s+contribution/);
    countMap.set(date, numMatch ? Number(numMatch[1].replace(/,/g, '')) : 0);
  }

  for (const cell of rawCells) {
    const count = countMap.has(cell.date) ? countMap.get(cell.date) : cell.level;
    days.push({ date: cell.date, level: cell.level, count });
  }

  if (days.length === 0) {
    throw new Error('Could not parse contribution calendar cells');
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/i);
  const totalFromHeading = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null;
  const totalFromDays = days.reduce((sum, d) => sum + d.count, 0);

  // Current streak (ending today or yesterday)
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].level > 0) {
      currentStreak++;
    } else if (i === days.length - 1) {
      continue; // allow today to be empty without breaking streak
    } else {
      break;
    }
  }

  // Longest streak
  let longestStreak = 0;
  let running = 0;
  for (const d of days) {
    if (d.level > 0) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Busiest day
  let busiest = { date: null, count: 0 };
  for (const d of days) {
    if (d.count > busiest.count) busiest = { date: d.date, count: d.count };
  }

  return {
    totalContributions: totalFromHeading ?? totalFromDays,
    currentStreak,
    longestStreak,
    busiestDay: busiest,
    days
  };
}

function makeFallbackCalendar() {
  const days = [];
  const now = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const weight = (i * 37 + (i % 7) * 13) % 10;
    const level = weight > 8 ? 4 : weight > 6 ? 3 : weight > 4 ? 2 : weight > 2 ? 1 : 0;
    days.push({ date: iso, level, count: level * 2 });
  }
  return days;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username;
  await fs.mkdir(DATA_DIR, { recursive: true });

  let user = { public_repos: 8, followers: 1, following: 0 };
  let repos = [];
  let contributions = {
    totalContributions: 0,
    currentStreak: 0,
    longestStreak: 0,
    busiestDay: { date: null, count: 0 },
    days: makeFallbackCalendar()
  };

  try {
    user = await fetchJson(`https://api.github.com/users/${username}`);
    repos = await fetchJson(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`);
    console.log(`Fetched user @${username}: ${user.public_repos} public repos, ${repos.length} listed.`);
  } catch (err) {
    console.warn(`GitHub API fetch warning: ${err.message}`);
  }

  try {
    contributions = await fetchContributions(username);
    console.log(
      `Fetched contributions: ${contributions.totalContributions} total, streak ${contributions.currentStreak}d (longest ${contributions.longestStreak}d).`
    );
  } catch (err) {
    console.warn(`Contributions fetch warning: ${err.message} (using fallback pattern)`);
  }

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  // Aggregate real language bytes across original (non-fork, non-profile) repos
  const langBytes = {};
  const projectRepos = repos.filter((r) => !r.fork && r.name !== username);
  for (const r of projectRepos) {
    try {
      const lb = await fetchJson(`https://api.github.com/repos/${username}/${r.name}/languages`);
      for (const [lang, bytes] of Object.entries(lb)) {
        langBytes[lang] = (langBytes[lang] || 0) + bytes;
      }
    } catch {
      if (r.language) langBytes[r.language] = (langBytes[r.language] || 0) + 1;
    }
  }
  const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const languageBreakdown = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: Number(((bytes / totalBytes) * 100).toFixed(1))
    }));

  const payload = {
    fetchedAt: new Date().toISOString(),
    username,
    publicRepos: user.public_repos ?? repos.length,
    originalRepos: projectRepos.length,
    liveDeployments: projectRepos.filter((r) => r.homepage && r.homepage.trim().length > 0).length,
    followers: user.followers ?? 0,
    following: user.following ?? 0,
    totalStars,
    totalForks,
    languages: langBytes,
    languageBreakdown,
    totalContributions: contributions.totalContributions,
    currentStreak: contributions.currentStreak,
    longestStreak: contributions.longestStreak,
    busiestDay: contributions.busiestDay,
    days: contributions.days
  };

  await fs.writeFile(OUT_PATH, JSON.stringify(payload, null, 2));
  console.log(`Saved ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
