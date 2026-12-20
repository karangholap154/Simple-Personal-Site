import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import {
  GitCommit,
  BookOpen,
  GraduationCap,
  Clock,
  ExternalLink,
  FolderGit2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CommitDetail {
  sha: string;
  repoName: string;
  repoUrl: string;
  message: string;
  relativeTime: string;
  dateStr: string;
}

interface RepoSummary {
  repoName: string;
  summary: string;
}

interface SiteNowStatus {
  id: string;
  status_text: string;
  currently_learning?: string;
  currently_reading?: string;
  updated_at: string;
}

interface GitHubRepo {
  name: string;
}

interface GitHubRepoCommit {
  sha?: string;
  commit?: {
    message?: string;
    committer?: {
      date?: string;
    };
    author?: {
      date?: string;
    };
  };
}

interface CachedActivity {
  commits: CommitDetail[];
  timestamp: number;
}

interface ActivityData {
  commits: CommitDetail[];
  distinctRepos: string[];
  repoSummaries: RepoSummary[];
  latestTime: string | null;
}

const GITHUB_USERNAME = "karangholap154";
const CACHE_KEY = "github_last_5_commits_cache_v6";
const CACHE_TTL_MINUTES = 60;
const FALLBACK_REPOS = ["Simple-Personal-Site", "gymos-web", "gymos-api"];

// Clean and humanize raw git commit messages
const cleanCommitMessage = (msg: string): string => {
  if (!msg) return "";
  let clean = msg.split("\n")[0].trim();
  clean = clean.replace(/^(feat|fix|chore|docs|style|refactor|perf|test)(\([\w-]+\))?:\s*/i, "");
  if (clean.length > 0) {
    clean = clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return clean;
};

const safeRelativeTime = (dateStr?: string, fallback = "recently"): string => {
  if (!dateStr) return fallback;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return formatDistanceToNow(parsed, { addSuffix: true });
};

const readCachedCommits = (): CachedActivity | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedActivity>;
    if (Array.isArray(parsed.commits) && typeof parsed.timestamp === "number") {
      return { commits: parsed.commits, timestamp: parsed.timestamp };
    }
  } catch {
    // Ignore storage read / JSON errors
  }
  return null;
};

const writeCachedCommits = (commits: CommitDetail[]) => {
  try {
    const payload: CachedActivity = { commits, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
};

// Call Google Gemini API to summarize the last 5 commits grouped per repository
const fetchGeminiSummaries = async (commits: CommitDetail[]): Promise<RepoSummary[]> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // Group commits by repository
  const reposMap = new Map<string, string[]>();
  commits.forEach((c) => {
    const list = reposMap.get(c.repoName) || [];
    list.push(c.message);
    reposMap.set(c.repoName, list);
  });

  const ruleBasedFallback = (): RepoSummary[] =>
    Array.from(reposMap.entries()).map(([repoName, msgs]) => ({
      repoName,
      summary: `Shipping updates: ${msgs.slice(0, 2).join(", ")}`,
    }));

  if (!apiKey || commits.length === 0) return ruleBasedFallback();

  const shaKey = `gemini_summary_${commits.map((c) => c.sha).join("_")}`;

  try {
    const cached = localStorage.getItem(shaKey);
    if (cached) {
      const parsedCache: unknown = JSON.parse(cached);
      if (Array.isArray(parsedCache) && parsedCache.length > 0) {
        return parsedCache as RepoSummary[];
      }
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const commitListText = commits
      .map((c) => `- Repo "${c.repoName}": ${c.message} (${c.relativeTime})`)
      .join("\n");

    const prompt = `Analyze these recent git commits:
${commitListText}

For EACH repository present in the commits list, generate a friendly 1-sentence developer activity summary.
Return ONLY a valid JSON array of objects with "repoName" and "summary" fields.
Format:
[
  { "repoName": "repository-name", "summary": "Summary of recent changes" }
]
Do not include any conversational response or extra markdown formatting outside the JSON array.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!res.ok) return ruleBasedFallback();
    const data = await res.json();
    let rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    rawText = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

    const parsed: unknown = JSON.parse(rawText);
    if (Array.isArray(parsed) && parsed.length > 0) {
      try {
        localStorage.setItem(shaKey, JSON.stringify(parsed));
      } catch {
        // Ignore quota errors
      }
      return parsed as RepoSummary[];
    }
    return ruleBasedFallback();
  } catch {
    return ruleBasedFallback();
  }
};

const buildActivityPayload = async (commits: CommitDetail[]): Promise<ActivityData> => {
  if (commits.length === 0) {
    return {
      commits: [],
      distinctRepos: [],
      repoSummaries: [],
      latestTime: null,
    };
  }

  const liveCommits = commits.map((c) => ({
    ...c,
    relativeTime: safeRelativeTime(c.dateStr, c.relativeTime),
  }));
  const repoSummaries = await fetchGeminiSummaries(liveCommits);
  const distinctRepos = Array.from(new Set(liveCommits.map((c) => c.repoName)));

  return {
    commits: liveCommits,
    distinctRepos,
    repoSummaries,
    latestTime: liveCommits[0]?.relativeTime || "recently",
  };
};

export const NowSection = () => {
  const [showCommits, setShowCommits] = useState(false);

  // 1. Fetch Supabase manual status (status_text, currently_learning, currently_reading)
  const { data: dbStatus, isLoading: loadingStatus } = useQuery<SiteNowStatus | null>({
    queryKey: ["site-now-status"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_now_status")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) return null;
      return data as SiteNowStatus | null;
    },
    staleTime: 1000 * 60 * 10,
  });

  // 2. Fetch recent public commits (top 3 pushed repos + 60m localStorage cache + stale fallback)
  const { data: activityData, isLoading: loadingGithub } = useQuery<ActivityData>({
    queryKey: ["github-last-5-commits-activity-v6"],
    queryFn: async () => {
      const cached = readCachedCommits();

      if (cached && cached.commits.length > 0) {
        const ageMinutes = (Date.now() - cached.timestamp) / (1000 * 60);
        if (ageMinutes < CACHE_TTL_MINUTES) {
          return buildActivityPayload(cached.commits);
        }
      }

      const freshCommits: CommitDetail[] = [];
      let isRateLimited = false;

      // Step A: Discover the 3 most recently pushed public repositories
      let targetRepos: string[] = FALLBACK_REPOS;
      try {
        const reposRes = await fetch(
          `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=3`
        );
        if (reposRes.status === 403) {
          isRateLimited = true;
        } else if (reposRes.ok) {
          const reposData = (await reposRes.json()) as GitHubRepo[];
          if (Array.isArray(reposData) && reposData.length > 0) {
            targetRepos = reposData.map((r) => r.name).filter(Boolean);
          }
        }
      } catch {
        // Fall back to known active repos
      }

      // Step B: Fetch recent commits for those repos (note: /events/public dropped payload.commits in Oct 2025)
      if (!isRateLimited) {
        const settled = await Promise.allSettled(
          targetRepos.slice(0, 3).map(async (repoName): Promise<CommitDetail[]> => {
            const repoRes = await fetch(
              `https://api.github.com/repos/${GITHUB_USERNAME}/${repoName}/commits?per_page=3`
            );
            if (!repoRes.ok) return [];
            const commitsList = (await repoRes.json()) as GitHubRepoCommit[];
            if (!Array.isArray(commitsList)) return [];

            return commitsList
              .map((c): CommitDetail | null => {
                const message = cleanCommitMessage(c.commit?.message || "");
                if (!message) return null;
                const dateStr = c.commit?.committer?.date || c.commit?.author?.date || "";
                return {
                  sha: c.sha?.slice(0, 7) || "commit",
                  repoName,
                  repoUrl: `https://github.com/${GITHUB_USERNAME}/${repoName}`,
                  message,
                  dateStr,
                  relativeTime: safeRelativeTime(dateStr),
                };
              })
              .filter((item): item is CommitDetail => item !== null);
          })
        );

        settled.forEach((result) => {
          if (result.status === "fulfilled") {
            freshCommits.push(...result.value);
          }
        });
      }

      if (freshCommits.length > 0) {
        freshCommits.sort(
          (a, b) => new Date(b.dateStr).getTime() - new Date(a.dateStr).getTime()
        );
        const topFive = freshCommits.slice(0, 5);
        writeCachedCommits(topFive);
        return buildActivityPayload(topFive);
      }

      // If rate-limited (403) or empty, reuse stale cache if we have real commits
      if (cached && cached.commits.length > 0) {
        return buildActivityPayload(cached.commits);
      }

      // Otherwise return empty so the real Supabase dbStatus.status_text renders
      return buildActivityPayload([]);
    },
    staleTime: 1000 * 60 * CACHE_TTL_MINUTES,
    gcTime: 1000 * 60 * 60 * 2,
    retry: false,
  });

  const isLoading = loadingGithub && loadingStatus;
  const hasCommits = Boolean(activityData && activityData.commits.length > 0);
  const headerTime =
    activityData?.latestTime ||
    (dbStatus?.updated_at ? safeRelativeTime(dbStatus.updated_at, "Updated recently") : "Updated recently");

  return (
    <section className="py-6">
      <div className="rounded-xl border border-border bg-secondary/20 p-5 relative overflow-hidden">
        {/* Header with Live Indicator */}
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <span>What I'm Doing Now</span>
            </h2>
          </div>
          <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
            <Clock size={12} />
            {headerTime}
          </span>
        </div>

        {/* Dynamic Activity Content */}
        {isLoading ? (
          <div className="space-y-2 py-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : (
          <div className="space-y-3">
            {hasCommits && activityData ? (
              <>
                {/* Direct Summaries per Repo */}
                <div className="space-y-2">
                  {activityData.repoSummaries.map((item) => (
                    <p key={item.repoName} className="text-sm text-muted-foreground leading-relaxed">
                      <strong className="text-foreground font-medium inline-flex items-center gap-1 mr-1.5">
                        <FolderGit2 size={13} className="text-primary shrink-0" />
                        {item.repoName}:
                      </strong>
                      {item.summary}
                    </p>
                  ))}
                </div>

                {/* Collapsible Commits Toggle & Feed */}
                <div className="pt-2 border-t border-border/40">
                  <button
                    type="button"
                    onClick={() => setShowCommits(!showCommits)}
                    className="flex items-center justify-between w-full text-xs text-muted-foreground hover:text-foreground transition-colors font-medium py-0.5 cursor-pointer group"
                    aria-expanded={showCommits}
                  >
                    <span className="flex items-center gap-1.5">
                      <GitCommit size={13} className="text-muted-foreground group-hover:text-primary transition-colors" />
                      <span>
                        Last {activityData.commits.length} Commit{activityData.commits.length > 1 ? "s" : ""} ({activityData.distinctRepos.length} project{activityData.distinctRepos.length > 1 ? "s" : ""})
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-mono text-muted-foreground group-hover:text-primary transition-colors">
                      {showCommits ? (
                        <>
                          <span>Hide</span>
                          <ChevronUp size={14} />
                        </>
                      ) : (
                        <>
                          <span>Show</span>
                          <ChevronDown size={14} />
                        </>
                      )}
                    </span>
                  </button>

                  {showCommits && (
                    <div className="space-y-1 mt-2.5 pt-1 text-xs">
                      {activityData.commits.map((commit, idx) => (
                        <div
                          key={`${commit.sha}-${idx}`}
                          className="flex items-center justify-between gap-2 py-1 px-2 rounded hover:bg-secondary/50 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] text-muted-foreground font-mono bg-background px-1 py-0.5 rounded border border-border/50 shrink-0">
                              {commit.sha}
                            </span>
                            <a
                              href={commit.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-foreground hover:text-primary transition-colors shrink-0 flex items-center gap-0.5"
                            >
                              {commit.repoName}
                              <ExternalLink size={10} className="opacity-60" />
                            </a>
                            <span className="truncate text-muted-foreground text-[11px]">
                              — {commit.message}
                            </span>
                          </div>
                          <span className="text-[11px] text-muted-foreground/70 shrink-0 font-mono">
                            {commit.relativeTime}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {dbStatus?.status_text ||
                    "Building & refining full-stack web products with React, TypeScript, and Supabase."}
                </p>

                {(dbStatus?.currently_learning || dbStatus?.currently_reading) && (
                  <div className="flex flex-wrap gap-2.5 pt-2 border-t border-border/40 text-xs">
                    {dbStatus.currently_learning && (
                      <div className="flex items-center gap-1.5 text-muted-foreground bg-secondary/60 px-2.5 py-1 rounded-md border border-border/40">
                        <GraduationCap size={14} className="text-primary shrink-0" />
                        <span>
                          Learning: <strong className="text-foreground font-medium">{dbStatus.currently_learning}</strong>
                        </span>
                      </div>
                    )}
                    {dbStatus.currently_reading && (
                      <div className="flex items-center gap-1.5 text-muted-foreground bg-secondary/60 px-2.5 py-1 rounded-md border border-border/40">
                        <BookOpen size={14} className="text-primary shrink-0" />
                        <span>
                          Reading: <strong className="text-foreground font-medium">{dbStatus.currently_reading}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default NowSection;
