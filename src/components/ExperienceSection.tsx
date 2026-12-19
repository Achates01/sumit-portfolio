import { useState } from 'react';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  SKILL_MATRIX,
} from '../data/portfolioData';
import { Download, FileText, GraduationCap, Printer, X } from 'lucide-react';

export function ExperienceSection() {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeViewMode, setResumeViewMode] = useState<'pdf' | 'structured'>('pdf');

  return (
    <section
      id="experience"
      className="py-20 border-t border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Editorial Profile Column */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
              Background &amp; Resume
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
              Where Systems Engineering Meets Data Rigor
            </h2>
            <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {PROFILE.heroSubtitle}
            </p>
          </div>

          <div className="aspect-square max-w-sm rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
            {!portraitFailed ? (
              <img
                src={PROFILE.portraitImage}
                alt={`${PROFILE.name} — Software Engineer and Data Analyst`}
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center">
                <span className="font-display text-lg font-semibold text-zinc-600 dark:text-zinc-400">
                  {PROFILE.name}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={PROFILE.resumePdfUrl}
              download="Sumit_Kumar_Singh_Resume.pdf"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Resume PDF</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setResumeViewMode('pdf');
                setShowResumeModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0D1118] text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4" />
              <span>View Resume</span>
            </button>
          </div>
        </div>

        {/* Right Timeline, Education, Certifications & Skills Matrix */}
        <div className="lg:col-span-7 space-y-12">
          <div>
            <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-6">
              Experience Timeline
            </h3>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {EXPERIENCES.map((exp) => (
                <div key={exp.id} className="py-6">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div>
                      <h4 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                        {exp.role}
                      </h4>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                        {exp.company} · {exp.location}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
                      {exp.period}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {exp.highlights.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    {exp.stack.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Certifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-6 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h3 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-3 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Education</span>
              </h3>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {EDUCATION.degree}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                {EDUCATION.institution}
              </p>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
                {EDUCATION.location} · Graduated {EDUCATION.graduated}
              </p>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-3">
                Certifications
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {CERTIFICATIONS.join(' · ')}
              </p>
            </div>
          </div>

          {/* Skills Competency Bars */}
          <div>
            <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-6">
              Technical Competency Matrix
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {SKILL_MATRIX.map((group) => (
                <div key={group.category} className="space-y-4">
                  <h4 className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                    {group.category}
                  </h4>
                  <div className="space-y-4">
                    {group.items.map((skill) => (
                      <div key={skill.name}>
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">
                            {skill.name}
                          </span>
                          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                            {skill.level}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                          {skill.context}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Resume Preview Modal (PDF Embed + Photo-Enhanced Structured View) */}
      {showResumeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          onClick={() => setShowResumeModal(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800 no-print">
              <div className="flex items-center gap-3.5">
                <img
                  src={PROFILE.portraitImage}
                  alt={PROFILE.name}
                  className="w-12 h-12 rounded-xl object-cover object-top border border-zinc-200 dark:border-zinc-700 shrink-0"
                />
                <div>
                  <h3
                    id="resume-modal-title"
                    className="font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50"
                  >
                    {PROFILE.name} — Resume
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {PROFILE.headline} · {PROFILE.phone} · {PROFILE.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setResumeViewMode('pdf')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      resumeViewMode === 'pdf'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    PDF Document
                  </button>
                  <button
                    type="button"
                    onClick={() => setResumeViewMode('structured')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      resumeViewMode === 'structured'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    Printable View
                  </button>
                </div>

                <a
                  href={PROFILE.resumePdfUrl}
                  download="Sumit_Kumar_Singh_Resume.pdf"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>

                {resumeViewMode === 'structured' && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowResumeModal(false)}
                  aria-label="Close resume preview"
                  className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {resumeViewMode === 'pdf' ? (
              <div className="pt-5">
                <iframe
                  src={PROFILE.resumePdfUrl}
                  title="Sumit Kumar Singh Resume PDF"
                  className="w-full h-[68vh] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50"
                />
              </div>
            ) : (
              <div className="py-6 space-y-6 text-sm text-zinc-700 dark:text-zinc-300">
                <div className="flex items-center gap-5 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                  <img
                    src={PROFILE.portraitImage}
                    alt={PROFILE.name}
                    className="w-20 h-20 rounded-xl object-cover object-top border border-zinc-200 dark:border-zinc-700 shrink-0"
                  />
                  <div>
                    <h4 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
                      {PROFILE.name}
                    </h4>
                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                      {PROFILE.headline}
                    </p>
                    <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
                      {PROFILE.phone} · {PROFILE.email} · {PROFILE.location}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50">
                    Summary
                  </h4>
                  <p className="mt-2 leading-relaxed">{PROFILE.heroSubtitle}</p>
                </div>

                <div>
                  <h4 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50 mb-3">
                    Professional Experience
                  </h4>
                  <div className="space-y-4">
                    {EXPERIENCES.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-baseline justify-between gap-2">
                          <strong className="text-zinc-900 dark:text-zinc-100">
                            {exp.role} — {exp.company}
                          </strong>
                          <span className="font-mono text-xs text-zinc-500 tabular-nums">
                            {exp.period}
                          </span>
                        </div>
                        <ul className="mt-1.5 list-disc pl-5 space-y-1">
                          {exp.highlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                    Education
                  </h4>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {EDUCATION.degree}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {EDUCATION.institution}, {EDUCATION.location} · Graduated {EDUCATION.graduated}
                  </p>
                </div>

                <div>
                  <h4 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                    Certifications &amp; Core Stack
                  </h4>
                  <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {CERTIFICATIONS.join(' · ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
