import { useEffect, useMemo, useRef, useState } from 'react';
import { PROJECTS, REPOSITORIES } from '../data/portfolioData';
import { ArrowRight, Command, Moon, Search, Sun, Terminal, X } from 'lucide-react';

interface CommandAction {
  id: string;
  label: string;
  category: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectBackdrop: (scene: 'mesh' | 'waves' | 'matrix') => void;
}

export function CommandPalette({
  open,
  onClose,
  isDark,
  onToggleTheme,
  onSelectBackdrop,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const scrollTo = (id: string) => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      onClose();
    };

    const base: CommandAction[] = [
      {
        id: 'nav-projects',
        label: 'Jump to Projects & Architecture',
        category: 'Navigation',
        keywords: 'projects case studies architecture filter',
        run: () => scrollTo('projects'),
      },
      {
        id: 'nav-sandbox',
        label: 'Open SQL & Cloud Scale Sandbox',
        category: 'Startup Tools',
        keywords: 'sql query runner estimator cost calculator startup',
        run: () => scrollTo('sandbox'),
      },
      {
        id: 'nav-analytics',
        label: 'Explore Interactive Telemetry Charts',
        category: 'Navigation',
        keywords: 'analytics charts cohort retention latency',
        run: () => scrollTo('analytics'),
      },
      {
        id: 'nav-repos',
        label: 'Browse Open Source Repositories',
        category: 'Navigation',
        keywords: 'code repositories github snippets',
        run: () => scrollTo('repositories'),
      },
      {
        id: 'nav-contact',
        label: 'Go to Secure Contact Form',
        category: 'Navigation',
        keywords: 'contact email nodemailer hire',
        run: () => scrollTo('contact'),
      },
      {
        id: 'toggle-theme',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        category: 'Appearance',
        keywords: 'theme dark light mode color',
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'reel-mesh',
        label: 'Background Reel: Mesh Flow',
        category: 'Motion Backdrop',
        keywords: 'video background mesh particles interactive',
        run: () => {
          onSelectBackdrop('mesh');
          onClose();
        },
      },
      {
        id: 'reel-waves',
        label: 'Background Reel: Telemetry Wave',
        category: 'Motion Backdrop',
        keywords: 'video background waves harmonic',
        run: () => {
          onSelectBackdrop('waves');
          onClose();
        },
      },
      {
        id: 'reel-matrix',
        label: 'Background Reel: Spatial Matrix',
        category: 'Motion Backdrop',
        keywords: 'video background spatial matrix grid',
        run: () => {
          onSelectBackdrop('matrix');
          onClose();
        },
      },
    ];

    const projectActions: CommandAction[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      label: `Project: ${p.title}`,
      category: p.discipline === 'software' ? 'Software Engineering' : 'Data Analytics',
      keywords: `${p.title} ${p.techStack.join(' ')}`,
      run: () => scrollTo('projects'),
    }));

    const repoActions: CommandAction[] = REPOSITORIES.map((r) => ({
      id: `repo-${r.id}`,
      label: `Repository: ${r.name} (${r.language})`,
      category: 'Code',
      keywords: `${r.name} ${r.language} ${r.topics.join(' ')}`,
      run: () => scrollTo('repositories'),
    }));

    return [...base, ...projectActions, ...repoActions];
  }, [isDark, onClose, onSelectBackdrop, onToggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Type a command, project, SQL sandbox, or theme..."
            className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                  className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.id === 'toggle-theme' ? (
                      isDark ? (
                        <Sun className="w-4 h-4 shrink-0" />
                      ) : (
                        <Moon className="w-4 h-4 shrink-0" />
                      )
                    ) : item.category === 'Code' ? (
                      <Terminal className="w-4 h-4 shrink-0" />
                    ) : (
                      <Command className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    )}
                    <span className="text-xs sm:text-sm font-medium truncate">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                      {item.category}
                    </span>
                    {active && <ArrowRight className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
          <span>↑↓ navigate · Enter run</span>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
}
