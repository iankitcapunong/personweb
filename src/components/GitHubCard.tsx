import { site } from "@/data/site";
import { getContributions, getRecentRepos, type Day } from "@/lib/github";
import Card from "./Card";
import Icon from "./Icon";
import Reveal from "./Reveal";

/** Shades for GitHub's five activity levels, kept to the site's two colours. */
const LEVELS = ["bg-fg/[0.07]", "bg-fg/25", "bg-fg/45", "bg-fg/70", "bg-fg"];

const DAY_LABELS: Record<number, string> = { 1: "Mon", 3: "Wed", 5: "Fri" };

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

const fmt = (date: string | Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(
    typeof date === "string" ? utc(date) : date,
  );

const plural = (n: number, word: string) =>
  `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

/** Splits the days into Sunday-first week columns, like GitHub's graph. */
function toWeeks(days: Day[]) {
  const offset = utc(days[0].date).getUTCDay();
  const cells: (Day | null)[] = [...Array(offset).fill(null), ...days];
  const weeks: (Day | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** A month label above the first week of each month, skipping cramped ones. */
function monthLabels(weeks: (Day | null)[][]) {
  const labels: { week: number; text: string }[] = [];
  let last = -1;
  weeks.forEach((week, index) => {
    const first = week.find(Boolean);
    if (!first) return;
    const month = utc(first.date).getUTCMonth();
    if (month !== last) {
      labels.push({ week: index, text: fmt(first.date, { month: "short" }) });
      last = month;
    }
  });
  return labels.filter((label, i) => {
    const next = labels[i + 1];
    return !next || next.week - label.week >= 3;
  });
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-fg/15 px-4 py-3">
      <p className="text-[17px] font-semibold tracking-tight">{value}</p>
      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-fg/45">
        {label}
      </p>
    </div>
  );
}

export default async function GitHubCard() {
  const [contributions, repos] = await Promise.all([
    getContributions(site.github),
    getRecentRepos(site.github, site.githubHiddenRepos),
  ]);
  if (!contributions) return null;

  const { total, days, activeDays, longestStreak, currentStreak, bestDay } =
    contributions;
  const weeks = toWeeks(days);
  const months = monthLabels(weeks);

  return (
    <Reveal>
      <Card
        title="GitHub Activity"
        icon="github"
        action={
          <a
            href={`https://github.com/${site.github}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-fg/50 transition-colors hover:text-fg"
          >
            @{site.github}
            <Icon name="external" className="h-3 w-3" />
          </a>
        }
      >
        <p className="text-[13.5px] text-fg/70">
          <span className="text-[22px] font-semibold tracking-tight text-fg">
            {total.toLocaleString("en-US")}
          </span>{" "}
          contributions in the last year
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat value={activeDays.toLocaleString("en-US")} label="Active days" />
          <Stat value={plural(longestStreak, "day")} label="Longest streak" />
          <Stat value={plural(currentStreak, "day")} label="Current streak" />
          <Stat
            value={bestDay ? bestDay.count.toLocaleString("en-US") : "—"}
            label={bestDay ? `Best day · ${fmt(bestDay.date, { month: "short", day: "numeric" })}` : "Best day"}
          />
        </div>

        {/* rtl wrapper: on narrow screens the graph opens scrolled to the latest weeks. */}
        <div dir="rtl" className="mt-6 overflow-x-auto pb-1">
          <div
            dir="ltr"
            role="img"
            aria-label={`Contribution graph: ${total.toLocaleString("en-US")} contributions over the last year.`}
            className="grid min-w-max gap-[3px] sm:min-w-0"
            style={{
              gridTemplateColumns: `28px repeat(${weeks.length}, minmax(10px, 1fr))`,
            }}
          >
            {months.map((m) => (
              <span
                key={m.week}
                aria-hidden
                style={{ gridColumn: m.week + 2, gridRow: 1 }}
                className="whitespace-nowrap pb-1 font-mono text-[9px] uppercase tracking-wider text-fg/45"
              >
                {m.text}
              </span>
            ))}

            {Object.entries(DAY_LABELS).map(([weekday, text]) => (
              <span
                key={text}
                aria-hidden
                style={{ gridColumn: 1, gridRow: Number(weekday) + 2 }}
                className="self-center font-mono text-[9px] uppercase leading-none tracking-wider text-fg/45"
              >
                {text}
              </span>
            ))}

            {weeks.map((week, w) =>
              week.map((day, d) =>
                day ? (
                  <span
                    key={day.date}
                    aria-hidden
                    title={`${plural(day.count, "contribution")} on ${fmt(day.date, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}`}
                    style={{ gridColumn: w + 2, gridRow: d + 2 }}
                    className={`aspect-square rounded-[3px] ${LEVELS[day.level]}`}
                  />
                ) : null,
              ),
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[9px] uppercase tracking-wider text-fg/45">
          Less
          {LEVELS.map((shade) => (
            <span key={shade} aria-hidden className={`h-2.5 w-2.5 rounded-[3px] ${shade}`} />
          ))}
          More
        </div>

        {repos.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-fg/40">
              Recently pushed
            </h3>
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {repos.map((repo) => (
                <li key={repo.name}>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-4 rounded-xl border border-fg/15 px-4 py-3 transition-colors hover:border-fg/40 hover:bg-fg/[0.04]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-semibold tracking-tight">
                        {repo.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-fg/55">
                        {repo.language && (
                          <>
                            <span aria-hidden className="h-2 w-2 rounded-full bg-fg/50" />
                            {repo.language}
                            <span aria-hidden>·</span>
                          </>
                        )}
                        {fmt(new Date(repo.pushedAt), {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </span>
                    <Icon name="external" className="h-3 w-3 shrink-0 text-fg/40" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </Reveal>
  );
}
