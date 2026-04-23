import type { VercelRequest, VercelResponse } from '@vercel/node';

const LEETCODE_API = 'https://leetcode.com/graphql';

const QUERY = `
  query getUserProfile($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      profile {
        ranking
      }
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

interface DifficultyCount {
  difficulty: string;
  count: number;
}

interface LeetCodeData {
  allQuestionsCount: DifficultyCount[];
  matchedUser: {
    profile: { ranking: number };
    submitStats: { acSubmissionNum: DifficultyCount[] };
  } | null;
}

const COLORS = {
  easy: '#00b8a3',
  medium: '#ffa116',
  hard: '#ef4743',
};

const THEMES = {
  dark: {
    bg: '#1a1a2e',
    border: '#2d2d4e',
    title: '#ffffff',
    subtitle: '#888888',
    text: '#cccccc',
    barBg: '#2d2d4e',
    rank: '#555555',
  },
  light: {
    bg: '#ffffff',
    border: '#e0e0e0',
    title: '#1a1a1a',
    subtitle: '#888888',
    text: '#444444',
    barBg: '#eeeeee',
    rank: '#aaaaaa',
  },
};

function bar(
  x: number,
  y: number,
  totalWidth: number,
  filled: number,
  total: number,
  color: string,
  bg: string,
): string {
  const fillWidth = total > 0 ? Math.round((filled / total) * totalWidth) : 0;
  return `
    <rect x="${x}" y="${y}" width="${totalWidth}" height="7" rx="3.5" fill="${bg}"/>
    <rect x="${x}" y="${y}" width="${fillWidth}" height="7" rx="3.5" fill="${color}"/>`;
}

function errorSVG(message: string): string {
  return `<svg width="400" height="80" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="80" rx="10" fill="#1a1a2e" stroke="#2d2d4e" stroke-width="1"/>
  <text x="200" y="35" font-family="ui-monospace,monospace" font-size="13" fill="#ef4743" text-anchor="middle">Error</text>
  <text x="200" y="55" font-family="ui-monospace,monospace" font-size="11" fill="#888" text-anchor="middle">${message}</text>
</svg>`;
}

function generateSVG(username: string, data: LeetCodeData, themeName: string): string {
  const { allQuestionsCount, matchedUser } = data;

  if (!matchedUser) return errorSVG(`User "${username}" not found`);

  const theme = THEMES[themeName === 'light' ? 'light' : 'dark'];
  const solved = matchedUser.submitStats.acSubmissionNum;
  const ranking = matchedUser.profile.ranking;

  const get = (arr: DifficultyCount[], d: string) =>
    arr.find((x) => x.difficulty === d)?.count ?? 0;

  const totalAll = get(allQuestionsCount, 'All');
  const totalEasy = get(allQuestionsCount, 'Easy');
  const totalMedium = get(allQuestionsCount, 'Medium');
  const totalHard = get(allQuestionsCount, 'Hard');

  const solvedAll = get(solved, 'All');
  const solvedEasy = get(solved, 'Easy');
  const solvedMedium = get(solved, 'Medium');
  const solvedHard = get(solved, 'Hard');

  const font = `font-family="'Segoe UI',ui-monospace,monospace"`;
  const BAR_X = 90;
  const BAR_W = 255;

  return `<svg width="400" height="195" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="195" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <text x="20" y="32" ${font} font-size="15" fill="${theme.title}" font-weight="600">LeetCode Stats</text>
  <text x="20" y="50" ${font} font-size="11" fill="${theme.subtitle}">@${username}</text>

  <line x1="20" y1="62" x2="380" y2="62" stroke="${theme.border}" stroke-width="1"/>

  <text x="20" y="85" ${font} font-size="12" fill="${theme.text}">Total Solved</text>
  <text x="380" y="85" ${font} font-size="12" fill="${theme.title}" text-anchor="end" font-weight="600">${solvedAll} / ${totalAll}</text>

  <text x="20" y="110" ${font} font-size="11" fill="${COLORS.easy}" font-weight="500">Easy</text>
  ${bar(BAR_X, 100, BAR_W, solvedEasy, totalEasy, COLORS.easy, theme.barBg)}
  <text x="380" y="110" ${font} font-size="11" fill="${COLORS.easy}" text-anchor="end">${solvedEasy} / ${totalEasy}</text>

  <text x="20" y="135" ${font} font-size="11" fill="${COLORS.medium}" font-weight="500">Medium</text>
  ${bar(BAR_X, 125, BAR_W, solvedMedium, totalMedium, COLORS.medium, theme.barBg)}
  <text x="380" y="135" ${font} font-size="11" fill="${COLORS.medium}" text-anchor="end">${solvedMedium} / ${totalMedium}</text>

  <text x="20" y="160" ${font} font-size="11" fill="${COLORS.hard}" font-weight="500">Hard</text>
  ${bar(BAR_X, 150, BAR_W, solvedHard, totalHard, COLORS.hard, theme.barBg)}
  <text x="380" y="160" ${font} font-size="11" fill="${COLORS.hard}" text-anchor="end">${solvedHard} / ${totalHard}</text>

  <text x="20" y="185" ${font} font-size="10" fill="${theme.rank}">Global Ranking</text>
  <text x="380" y="185" ${font} font-size="10" fill="${theme.rank}" text-anchor="end">#${ranking.toLocaleString()}</text>
</svg>`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const username = req.query.username as string;
  const theme = (req.query.theme as string) ?? 'dark';

  res.setHeader('Content-Type', 'image/svg+xml');

  if (!username) {
    return res.status(400).send(errorSVG('Missing ?username= parameter'));
  }

  try {
    const response = await fetch(LEETCODE_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0',
      },
      body: JSON.stringify({ query: QUERY, variables: { username } }),
    });

    const json = (await response.json()) as { data: LeetCodeData };
    const svg = generateSVG(username, json.data, theme);

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=1800');
    return res.status(200).send(svg);
  } catch {
    return res.status(500).send(errorSVG('Failed to fetch LeetCode data'));
  }
}
