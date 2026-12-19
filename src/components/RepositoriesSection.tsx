import { useMemo, useState } from 'react';
import { REPOSITORIES, RepositoryItem } from '../data/portfolioData';
import { Code2, Copy, Check, ExternalLink, GitFork, Star, X } from 'lucide-react';

export function RepositoriesSection() {
  const [langFilter, setLangFilter] = useState<'All' | 'TypeScript' | 'Python' | 'SQL'>('All');
  const [sortBy, setSortBy] = useState<'stars' | 'name'>('stars');
  const [inspectedRepo, setInspectedRepo] = useState<RepositoryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleRepos = useMemo(() => {
    const list = REPOSITORIES.filter(
      (r) => langFilter === 'All' || r.language === langFilter
    );
    return [...list].sort((a, b) =>
      sortBy === 'stars' ? b.stars - a.stars : a.name.localeCompare(b.name)
    );
  }, [langFilter, sortBy]);

  const handleCopySnippet = async (repo: RepositoryItem) => {
    try {
      await navigator.clipboard.writeText(repo.codeSnippet);
      setCopiedId(repo.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <section
      id="repositories"
      className="py-20 border-t border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
            Open Source &amp; Tooling
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
            Code Repositories &amp; Snippets
          </h2>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Production libraries, statistical modeling scripts, and SQL profilers. Inspect implementation snippets directly or browse the source repositories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {(['All', 'TypeScript', 'Python', 'SQL'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLangFilter(lang)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  langFilter === lang
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'stars' | 'name')}
            aria-label="Sort repositories"
            className="px-3 py-2 text-xs font-medium rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
          >
            <option value="stars">Sort: Most Stars</option>
            <option value="name">Sort: Name (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleRepos.map((repo) => {
          const maxCommit = Math.max(...repo.commitSeries);
          const sparkPoints = repo.commitSeries
            .map((val, idx) => {
              const x = (idx / (repo.commitSeries.length - 1)) * 110;
              const y = 26 - (val / maxCommit) * 22;
              return `${x},${y}`;
            })
            .join(' ');

          return (
            <div
              key={repo.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                        {repo.language}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {repo.discipline === 'software' ? 'Systems' : 'Analytics'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{repo.updatedAt}</span>
                    </div>

                    <h3 className="mt-2 font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                      {repo.name}
                    </h3>
                  </div>

                  {/* 12-week Commit Activity Sparkline */}
                  <div className="shrink-0" aria-label="Commit activity sparkline">
                    <svg width="110" height="28" viewBox="0 0 110 28" className="overflow-visible">
                      <polyline
                        fill="none"
                        stroke={repo.languageColor}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={sparkPoints}
                      />
                    </svg>
                  </div>
                </div>

                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {repo.description}
                </p>

                <p className="mt-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {repo.topics.join(' · ')}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    <span>{repo.stars}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="w-3.5 h-3.5" />
                    <span>{repo.forks}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setInspectedRepo(repo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Inspect Code</span>
                  </button>

                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Code Snippet Inspector Modal */}
      {inspectedRepo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="repo-modal-title"
          onClick={() => setInspectedRepo(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h3
                  id="repo-modal-title"
                  className="font-mono text-base font-semibold text-zinc-900 dark:text-zinc-50"
                >
                  {inspectedRepo.name} — {inspectedRepo.snippetFilename}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {inspectedRepo.language} · {inspectedRepo.stars} stars · {inspectedRepo.forks} forks
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopySnippet(inspectedRepo)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedId === inspectedRepo.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedRepo(null)}
                  aria-label="Close code snippet"
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 bg-zinc-950 text-zinc-100 overflow-x-auto">
              <pre className="text-xs sm:text-[13px] font-mono leading-relaxed">
                <code>{inspectedRepo.codeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
