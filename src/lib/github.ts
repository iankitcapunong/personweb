/**
 * Live GitHub data for the Activity card.
 *
 * The contribution calendar comes from the same public page GitHub draws the
 * profile graph from, so the totals match the profile (including private
 * contributions, if "Private contributions" is switched on in GitHub settings).
 * Recent repositories come from the public REST API.
 *
 * Both are cached and refreshed in the background every few hours, so the
 * site stays up to date without a redeploy. If GitHub can't be reached, the
 * card simply hides itself.
 */

/** How often to refetch, in seconds. */
const REVALIDATE = 60 * 60 * 6;

const HEADERS = { "User-Agent": "personal-website" };

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

export type Contributions = {
  total: number;
  days: Day[];
  activeDays: number;
  longestStreak: number;
  currentStreak: number;
  bestDay: Day | null;
};

export type Repo = {
  name: string;
  url: string;
  language: string | null;
  pushedAt: string;
};

function attr(tag: string, name: string) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

export function parseContributions(html: string): Contributions | null {
  // Each day cell has a matching <tool-tip for="cell-id">N contributions on …</tool-tip>.
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const id = attr(m[1], "for");
    const n = m[2].trim().match(/^([\d,]+) contributions?/);
    if (id) counts.set(id, n ? Number(n[1].replace(/,/g, "")) : 0);
  }

  const days: Day[] = [];
  for (const m of html.matchAll(/<td\b[^>]*\sdata-date="[^"]*"[^>]*>/g)) {
    const date = attr(m[0], "data-date");
    const id = attr(m[0], "id");
    if (!date) continue;
    const level = Math.min(4, Math.max(0, Number(attr(m[0], "data-level")) || 0));
    days.push({
      date,
      level: level as Day["level"],
      count: id ? counts.get(id) ?? 0 : 0,
    });
  }
  if (days.length === 0) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));

  const heading = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  const total = heading
    ? Number(heading[1].replace(/,/g, ""))
    : days.reduce((sum, d) => sum + d.count, 0);

  let longestStreak = 0;
  let run = 0;
  let bestDay: Day | null = null;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
    if (day.count > 0 && (!bestDay || day.count > bestDay.count)) bestDay = day;
  }

  // Today isn't over yet, so an empty today doesn't break the current streak.
  let currentStreak = 0;
  let i = days.length - 1;
  if (days[i].count === 0) i--;
  for (; i >= 0 && days[i].count > 0; i--) currentStreak++;

  return {
    total,
    days,
    activeDays: days.filter((d) => d.count > 0).length,
    longestStreak,
    currentStreak,
    bestDay,
  };
}

export async function getContributions(user: string): Promise<Contributions | null> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: HEADERS,
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return null;
    return parseContributions(await res.text());
  } catch {
    return null;
  }
}

/** Most recently pushed public repositories, leaving out forks, archives and `hidden`. */
export async function getRecentRepos(
  user: string,
  hidden: string[] = [],
  limit = 6,
): Promise<Repo[]> {
  const skip = new Set(hidden.map((name) => name.toLowerCase()));
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(
      `https://api.github.com/users/${user}/repos?sort=pushed&per_page=30`,
      {
        headers: {
          ...HEADERS,
          Accept: "application/vnd.github+json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        next: { revalidate: REVALIDATE },
      },
    );
    if (!res.ok) return [];
    const data: {
      name: string;
      html_url: string;
      language: string | null;
      pushed_at: string;
      fork: boolean;
      archived: boolean;
    }[] = await res.json();
    return data
      .filter((r) => !r.fork && !r.archived && !skip.has(r.name.toLowerCase()))
      .slice(0, limit)
      .map((r) => ({
        name: r.name,
        url: r.html_url,
        language: r.language,
        pushedAt: r.pushed_at,
      }));
  } catch {
    return [];
  }
}
