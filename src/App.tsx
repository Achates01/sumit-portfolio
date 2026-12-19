import { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from './data/portfolioData';
import { HeroScene3D } from './components/HeroScene3D';
import {
  BackdropScene,
  InteractiveMotionBackdrop,
} from './components/InteractiveMotionBackdrop';
import { CommandPalette } from './components/CommandPalette';
import { ProjectsSection } from './components/ProjectsSection';
import { AnalyticsWorkbench } from './components/AnalyticsWorkbench';
import { StartupFeaturesSection } from './components/StartupFeaturesSection';
import { RepositoriesSection } from './components/RepositoriesSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProofAndTestimonials } from './components/ProofAndTestimonials';
import { ContactSection } from './components/ContactSection';
import {
  ArrowDownRight,
  ArrowUpRight,
  Command,
  Download,
  Film,
  Menu,
  Moon,
  MousePointerClick,
  Pause,
  Play,
  Sun,
  X,
} from 'lucide-react';

function formatTimecode(sec: number): string {
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec % 1) * 10);
  return `0:${s.toString().padStart(2, '0')}.${tenths}`;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  // Interactive Background Video Reel Controls
  const [backdropScene, setBackdropScene] = useState<BackdropScene>('mesh');
  const [backdropPlaying, setBackdropPlaying] = useState(true);
  const [backdropSpeed, setBackdropSpeed] = useState<number>(1);
  const [cursorReactive, setCursorReactive] = useState(true);
  const [backdropVivid, setBackdropVivid] = useState(false);
  const [reelTime, setReelTime] = useState(0);
  const reelTimeRef = useRef<number>(0);

  // Capability -> Contact Form Prefill
  const [presetInquiry, setPresetInquiry] = useState<{
    focusArea: string;
    subjectHint: string;
    seq: number;
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      try {
        localStorage.setItem('portfolio_theme', 'dark');
      } catch {
        // Ignore storage errors
      }
    } else {
      root.classList.remove('dark');
      try {
        localStorage.setItem('portfolio_theme', 'light');
      } catch {
        // Ignore storage errors
      }
    }
  }, [isDark]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTimeUpdate = useCallback((seconds: number) => {
    setReelTime(seconds);
  }, []);

  const handleScrub = (nextTime: number) => {
    reelTimeRef.current = nextTime;
    setReelTime(nextTime);
  };

  const handleSelectInquiry = (focusArea: string, subjectHint: string) => {
    setPresetInquiry({ focusArea, subjectHint, seq: Date.now() });
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinks = [
    { href: '#projects', label: 'Projects' },
    { href: '#analytics', label: 'Analytics' },
    { href: '#sandbox', label: 'Sandbox' },
    { href: '#repositories', label: 'Repositories' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#07090D] text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/95 dark:bg-[#07090D]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap shrink-0"
          >
            {PROFILE.name}
          </a>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-zinc-900 dark:hover:text-zinc-50 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action (Dark / Light Mode Toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
              className="md:hidden p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] px-4 py-3 flex flex-wrap gap-4 text-sm font-medium"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileNavOpen(false)}
                className="text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Full-Bleed Hero Wrapper with Interactive Background Video Canvas */}
      <div id="top" className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800/80">
        <InteractiveMotionBackdrop
          isDark={isDark}
          scene={backdropScene}
          playing={backdropPlaying}
          speed={backdropSpeed}
          cursorReactive={cursorReactive}
          vivid={backdropVivid}
          timeRef={reelTimeRef}
          onTimeUpdate={handleTimeUpdate}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Typographic Hierarchy + Portrait */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <div className="flex items-center gap-3.5">
                  <img
                    src={PROFILE.portraitImage}
                    alt={`${PROFILE.name} portrait`}
                    className="w-14 h-14 rounded-xl object-cover object-top border border-zinc-200 dark:border-zinc-700 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {PROFILE.name}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400">
                      Software Engineer · Data Analyst
                    </p>
                  </div>
                </div>

                <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.08] text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
                  {PROFILE.heroTitle}
                </h1>

                <p className="mt-6 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-xl">
                  {PROFILE.heroSubtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore Projects</span>
                    <ArrowDownRight className="w-4 h-4" />
                  </a>

                  <a
                    href={PROFILE.resumePdfUrl}
                    download="Sumit_Kumar_Singh_Resume.pdf"
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white/90 dark:bg-[#0D1118]/90 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Resume PDF</span>
                  </a>

                  <a
                    href="#analytics"
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white/90 dark:bg-[#0D1118]/90 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Charts</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    className="inline-flex items-center gap-2 px-3.5 py-3 text-xs font-mono font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white/85 dark:bg-[#0D1118]/85 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Command className="w-3.5 h-3.5" />
                    <span>⌘K</span>
                  </button>
                </div>
              </div>

              {/* Clean Unboxed Socials + Location Row */}
              <div className="mt-10 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{PROFILE.location}</span>
                <div className="flex flex-wrap items-center gap-4">
                  {PROFILE.socials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
                    >
                      {soc.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Three.js 3D Viewport */}
            <div className="lg:col-span-6 flex">
              <HeroScene3D isDark={isDark} />
            </div>
          </div>

          {/* Interactive Background Motion Reel Transport & Control Bar */}
          <div className="mt-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-[#0D1118]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setBackdropPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                {backdropPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause Reel</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Play Reel</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                {(
                  [
                    { id: 'mesh', label: 'Mesh Flow' },
                    { id: 'waves', label: 'Telemetry Wave' },
                    { id: 'matrix', label: 'Spatial Matrix' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBackdropScene(item.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      backdropScene === item.id
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrubbable Video Timeline */}
            <div className="flex items-center gap-3 flex-1 min-w-[210px] max-w-sm">
              <Film className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <input
                type="range"
                min={0}
                max={30}
                step={0.1}
                value={reelTime}
                onChange={(e) => handleScrub(Number(e.target.value))}
                aria-label="Scrub background motion timeline"
                className="w-full accent-blue-600 cursor-pointer"
              />
              <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
                {formatTimecode(reelTime)} / 0:30.0
              </span>
            </div>

            {/* Speed & Cursor Interaction Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                {[0.5, 1, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setBackdropSpeed(spd)}
                    className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      backdropSpeed === spd
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCursorReactive((r) => !r)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  cursorReactive
                    ? 'border-blue-600/40 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <MousePointerClick className="w-3.5 h-3.5" />
                <span>Cursor Ripples</span>
              </button>

              <button
                type="button"
                onClick={() => setBackdropVivid((v) => !v)}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                {backdropVivid ? 'Intensity: High' : 'Intensity: Subtle'}
              </button>
            </div>
          </div>

          {/* Full-Width 4-Column Key Metrics Strip Below Hero Split */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-zinc-200/80 dark:border-zinc-800/80">
            {PROFILE.metrics.map((m) => (
              <div key={m.label}>
                <div className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
                  {m.value}
                </div>
                <div className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Startup Capabilities & Attributable Proof */}
        <ProofAndTestimonials onSelectInquiry={handleSelectInquiry} />

        {/* Filterable Projects by Tech Stack & Role + Distributed Architecture Viewer */}
        <ProjectsSection />

        {/* Interactive Data Analytics Charts */}
        <AnalyticsWorkbench />

        {/* Startup Developer & Analyst SQL + Scale Sandbox */}
        <StartupFeaturesSection />

        {/* Code Repositories & Snippet Inspector */}
        <RepositoriesSection />

        {/* Experience, Skills & Printable Resume */}
        <ExperienceSection />

        {/* Nodemailer Contact Form & Socials */}
        <ContactSection presetInquiry={presetInquiry} />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <p>
            © {new Date().getFullYear()} {PROFILE.name} · Software Engineer &amp; Data Analyst
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {PROFILE.socials.map((soc) => (
              <a
                key={soc.label}
                href={soc.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
              >
                {soc.label}
              </a>
            ))}
          </div>
        </div>
      </footer>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onSelectBackdrop={(scene) => setBackdropScene(scene)}
      />
    </div>
  );
}
