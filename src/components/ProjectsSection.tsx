import { useMemo, useState } from 'react';
import {
  PROJECTS,
  ProjectItem,
  RoleDiscipline,
  TECH_FILTERS,
} from '../data/portfolioData';
import { ArchitectureDiagramViewer } from './ArchitectureDiagramViewer';
import { ArrowUpRight, ExternalLink, Network, Search, X } from 'lucide-react';

export function ProjectsSection() {
  const [roleFilter, setRoleFilter] = useState<RoleDiscipline>('all');
  const [selectedTech, setSelectedTech] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [modalTab, setModalTab] = useState<'overview' | 'architecture'>('overview');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const distributedProjects = useMemo(
    () => PROJECTS.filter((p) => p.discipline === 'software' && Boolean(p.architecture)),
    []
  );
  const [inlineArchId, setInlineArchId] = useState<string>(
    () => distributedProjects[0]?.id ?? ''
  );

  const inlineArchProject = useMemo(
    () => distributedProjects.find((p) => p.id === inlineArchId) ?? distributedProjects[0],
    [distributedProjects, inlineArchId]
  );

  const openProjectModal = (
    project: ProjectItem,
    tab: 'overview' | 'architecture' = 'overview'
  ) => {
    setActiveProject(project);
    setModalTab(tab === 'architecture' && project.architecture ? 'architecture' : 'overview');
  };

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      if (roleFilter !== 'all' && p.discipline !== roleFilter) return false;
      if (selectedTech !== 'All' && !p.techStack.includes(selectedTech)) return false;
      if (q) {
        const haystack = `${p.title} ${p.summary} ${p.role} ${p.techStack.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [roleFilter, selectedTech, query]);

  return (
    <section
      id="projects"
      className="py-20 border-t border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
            Selected Works
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
            Engineering Systems &amp; Analytical Case Studies
          </h2>
        </div>

        {/* Discipline Switcher */}
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start"
          role="group"
          aria-label="Filter projects by discipline"
        >
          {(
            [
              { id: 'all', label: 'All Work' },
              { id: 'software', label: 'Software Engineering' },
              { id: 'data', label: 'Data Analytics' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                roleFilter === tab.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tech Stack Filtering Bar + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 mb-8 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by tech stack">
          {TECH_FILTERS.map((tech) => {
            const active = selectedTech === tech;
            return (
              <button
                key={tech}
                type="button"
                onClick={() => setSelectedTech(tech)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                    : 'bg-white dark:bg-[#0D1118] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {tech}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
          />
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="tabular-nums">
          Showing {filteredProjects.length} of {PROJECTS.length} projects
        </span>
        {(roleFilter !== 'all' || selectedTech !== 'All' || query) && (
          <button
            type="button"
            onClick={() => {
              setRoleFilter('all');
              setSelectedTech('All');
              setQuery('');
            }}
            className="text-blue-600 dark:text-blue-400 hover:underline font-medium whitespace-nowrap shrink-0"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-12 text-center">
          <p className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            No matching projects found
          </p>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Try clearing your search query or selecting a broader technology filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const hasImage = Boolean(project.image) && !failedImages[project.id];
            return (
              <article
                key={project.id}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] overflow-hidden transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
              >
                <div>
                  {project.image && (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                      {hasImage ? (
                        <img
                          src={project.image}
                          alt={project.imageAlt || project.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-6 bg-zinc-100 dark:bg-zinc-900 text-center">
                          <span className="font-display text-sm font-medium text-zinc-500 dark:text-zinc-400">
                            {project.title}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="p-6">
                    {/* Clean Unboxed Metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-blue-600 dark:text-blue-400">
                        {project.discipline === 'software'
                          ? 'Software Engineering'
                          : 'Data Analytics'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.role}</span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {project.summary}
                    </p>

                    <p className="mt-4 text-xs font-mono font-medium text-zinc-800 dark:text-zinc-200 tabular-nums">
                      {project.impactMetric}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col gap-4">
                  {/* Unboxed Tech Stack List */}
                  <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    {project.techStack.join(' · ')}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openProjectModal(project, 'overview')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Inspect Case Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      {project.architecture && (
                        <button
                          type="button"
                          onClick={() => openProjectModal(project, 'architecture')}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline transition-colors whitespace-nowrap shrink-0"
                        >
                          <Network className="w-3.5 h-3.5" />
                          <span>System Diagram</span>
                        </button>
                      )}
                    </div>

                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Inline Interactive Distributed System Architecture Viewer */}
      {inlineArchProject?.architecture && roleFilter !== 'data' && (
        <div className="mt-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
                Distributed Architecture Viewer
              </p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {inlineArchProject.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                {inlineArchProject.architecture.subtitle} · Click any service node to inspect protocol, throughput, and latency
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start"
              role="tablist"
              aria-label="Select distributed software architecture"
            >
              {distributedProjects.map((dp) => (
                <button
                  key={dp.id}
                  type="button"
                  role="tab"
                  aria-selected={dp.id === inlineArchProject.id}
                  onClick={() => setInlineArchId(dp.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    dp.id === inlineArchProject.id
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {dp.title.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <ArchitectureDiagramViewer
            key={inlineArchProject.id}
            diagram={inlineArchProject.architecture}
            projectTitle={inlineArchProject.title}
          />
        </div>
      )}

      {/* Case Study Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-medium text-blue-600 dark:text-blue-400">
                    {activeProject.discipline === 'software'
                      ? 'Software Engineering'
                      : 'Data Analytics'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeProject.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.role}</span>
                </div>
                <h3
                  id="modal-project-title"
                  className="mt-2 font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50"
                >
                  {activeProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close case study"
                className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeProject.architecture && (
              <div className="pt-4 flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 pb-4">
                <button
                  type="button"
                  onClick={() => setModalTab('overview')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    modalTab === 'overview'
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  Case Study Overview
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('architecture')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    modalTab === 'architecture'
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>System Architecture Diagram</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 py-5 border-b border-zinc-200 dark:border-zinc-800">
              {activeProject.outcomes.map((o) => (
                <div key={o.label}>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">{o.label}</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                    {o.value}
                  </div>
                </div>
              ))}
            </div>

            {modalTab === 'architecture' && activeProject.architecture ? (
              <div className="py-5">
                <ArchitectureDiagramViewer
                  key={`modal-${activeProject.id}`}
                  diagram={activeProject.architecture}
                  projectTitle={activeProject.title}
                />
              </div>
            ) : (
              <div className="py-5 space-y-5">
                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                    Overview
                  </h4>
                  <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {activeProject.summary}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                    Architecture &amp; Methodology
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                    {activeProject.architectureHighlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="font-mono text-xs text-blue-600 dark:text-blue-400 mt-1">
                          0{idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                    Technology Stack
                  </h4>
                  <p className="mt-2 text-xs font-mono text-zinc-700 dark:text-zinc-300">
                    {activeProject.techStack.join(' · ')}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-end gap-3">
              <a
                href={activeProject.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Repository</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
