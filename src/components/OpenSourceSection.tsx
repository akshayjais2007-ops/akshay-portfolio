"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Code2, GitPullRequest, Sparkles } from "lucide-react";
import { OPEN_SOURCE, OpenSourceItem, PROFILE } from "@/config/portfolio";

interface GitHubStats {
  publicRepos: number;
  followers: number;
  recentRepos: { name: string; url: string; language: string | null }[];
  livePrs: OpenSourceItem[];
}

interface RawSearchPr {
  title: string;
  html_url: string;
  number: number;
  repository_url: string;
  body?: string | null;
}

export function OpenSourceSection() {
  const [gh, setGh] = useState<GitHubStats | null>(null);

  useEffect(() => {
    let alive = true;
    const user = PROFILE.githubUsername;
    Promise.all([
      fetch(`https://api.github.com/users/${user}`).then((r) => (r.ok ? r.json() : null)),
      fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=3`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(
        `https://api.github.com/search/issues?q=author:${user}+type:pr+is:merged&sort=updated&per_page=4`
      ).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([profileData, reposData, prSearch]) => {
        if (!alive) return;
        const recentRepos = Array.isArray(reposData)
          ? reposData.slice(0, 3).map((repo: { name: string; html_url: string; language: string | null }) => ({
              name: repo.name,
              url: repo.html_url,
              language: repo.language,
            }))
          : [];

        // Auto-map live merged PRs from GitHub so future contributions appear automatically
        const rawItems: RawSearchPr[] = Array.isArray(prSearch?.items) ? prSearch.items : [];
        const livePrs: OpenSourceItem[] = rawItems
          .filter((pr) => !pr.repository_url.endsWith("/first-contributions"))
          .slice(0, 2)
          .map((pr) => {
            const repoFull = pr.repository_url.replace("https://api.github.com/repos/", "");
            const cleanBody = (pr.body || "")
              .replace(/[#*`>_~]/g, "")
              .replace(/\s+/g, " ")
              .trim();
            return {
              repo: repoFull,
              prLabel: `PR #${pr.number} · Merged`,
              title: pr.title,
              summary:
                cleanBody.length > 24
                  ? cleanBody.slice(0, 175) + (cleanBody.length > 175 ? "…" : "")
                  : `Merged pull request #${pr.number} into ${repoFull}, live-synced directly from GitHub.`,
              tags: ["Merged PR", "Live GitHub Sync"],
              url: pr.html_url,
              status: "Merged",
            };
          });

        setGh({
          publicRepos: typeof profileData?.public_repos === "number" ? profileData.public_repos : 0,
          followers: typeof profileData?.followers === "number" ? profileData.followers : 0,
          recentRepos,
          livePrs,
        });
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  // Merge newly merged GitHub PRs automatically ahead of curated highlights (deduped by URL)
  const displayItems: OpenSourceItem[] = (() => {
    if (!gh || gh.livePrs.length === 0) return OPEN_SOURCE;
    const seen = new Set(OPEN_SOURCE.map((i) => i.url));
    const fresh = gh.livePrs.filter((pr) => !seen.has(pr.url));
    return [...fresh, ...OPEN_SOURCE].slice(0, 4);
  })();

  return (
    <section
      id="opensource"
      className="relative z-20 mx-auto max-w-5xl px-6 py-20"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2563eb]">
            04 / Proof of Work
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-5xl">
            Open source & shipping.
          </h2>
        </div>

        <a
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-[#0f172a]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#0f172a] shadow-sm backdrop-blur-sm transition hover:border-[#2563eb] hover:text-[#2563eb]"
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>@{PROFILE.githubUsername}</span>
          {gh && (
            <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-bold text-[#1d4ed8]">
              {gh.publicRepos} repos
            </span>
          )}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Highlighted + Live-Synced Merged PR Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {displayItems.map((item) => (
          <a
            key={item.url + item.title}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-3xl border border-[#0f172a]/10 bg-white/92 p-6 shadow-md backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#2563eb]/45 hover:shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-3 py-1 text-[11px] font-bold text-[#1d4ed8]">
                  {item.status === "Merged" ? (
                    <GitPullRequest className="h-3 w-3" />
                  ) : (
                    <Sparkles className="h-3 w-3" />
                  )}
                  {item.prLabel}
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563eb]" />
              </div>

              <p className="mt-3 text-xs font-semibold text-[#64748b]">{item.repo}</p>
              <h3 className="mt-1 text-lg font-bold tracking-tight text-[#0f172a] group-hover:text-[#2563eb] transition">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                {item.summary}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {item.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-black/8 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#334155]"
                >
                  {t}
                </span>
              ))}
            </div>
          </a>
        ))}
      </div>

      {/* Live Recently Updated GitHub Repos Strip */}
      {gh && gh.recentRepos.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#0f172a]/8 bg-white/80 px-4 py-3 text-xs backdrop-blur-sm">
          <span className="font-bold uppercase tracking-[0.14em] text-[#2563eb]">
            Live GitHub Activity
          </span>
          <span className="text-slate-300">·</span>
          {gh.recentRepos.map((repo) => (
            <a
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100/90 px-3 py-1 font-medium text-[#0f172a] transition hover:bg-[#2563eb] hover:text-white"
            >
              <span>{repo.name}</span>
              {repo.language && (
                <span className="text-[10px] opacity-70">{repo.language}</span>
              )}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
