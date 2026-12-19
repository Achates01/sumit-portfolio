import { ArrowDownRight } from 'lucide-react';

interface ProofAndTestimonialsProps {
  onSelectInquiry: (focusArea: string, subjectHint: string) => void;
}

const CAPABILITIES = [
  {
    index: '01.',
    title: 'Full-Stack & Distributed API Engineering',
    description:
      'Production TypeScript, Next.js, and Node.js services engineered with strict schema validation, ring-buffer batching, and predictable tail latency.',
    deliverable: 'Zero-downtime APIs · Observability · CI query gates',
    focusArea: 'Software Engineering',
    subjectHint: 'Distributed Backend / Full-Stack Engineering',
  },
  {
    index: '02.',
    title: 'Product Analytics & Attribution Modeling',
    description:
      'End-to-end SQL and Python pipelines uniting billing, CRM, and event streams into Markov-chain attribution and cohort retention models.',
    deliverable: 'Cohort Retention · A/B Experimentation · Executive BI',
    focusArea: 'Data Analytics',
    subjectHint: 'Product Data Analytics & Attribution Architecture',
  },
  {
    index: '03.',
    title: 'Interactive Data Apps & 3D Spatial UI',
    description:
      'Bespoke SVG telemetry workbenches and Three.js WebGL monitors that turn high-frequency datasets into responsive browser tools.',
    deliverable: '60 FPS WebGL · Interactive Dashboards · Accessibility',
    focusArea: 'Technical Consulting',
    subjectHint: 'Interactive Visualization & Frontend Architecture',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Before Sumit rebuilt our ingestion workers and PostgreSQL hypertables, P99 latency spikes took 40 minutes to diagnose. His ring-buffer gateway and live telemetry workbench cut triage time by 42% within the first sprint.',
    name: 'Ananya Deshmukh',
    role: 'VP of Engineering, Kestrel Cloud Analytics',
  },
  {
    quote:
      'Our growth team relied on conflicting spreadsheets for channel ROI. Sumit unified 4.8M touchpoints into an automated Markov attribution model that lifted marketing ROAS by 18.4% in two quarters.',
    name: 'Rohan Kulkarni',
    role: 'Head of Growth Analytics, Meridian Commerce Group',
  },
];

export function ProofAndTestimonials({ onSelectInquiry }: ProofAndTestimonialsProps) {
  return (
    <section className="py-20 border-t border-zinc-200 dark:border-zinc-800/80">
      <div className="mb-10">
        <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
          Startup Capabilities &amp; Impact
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
          Built for High-Velocity Engineering &amp; Data Teams
        </h2>
      </div>

      {/* Asymmetric Capabilities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {CAPABILITIES.map((cap, idx) => (
          <div
            key={cap.index}
            className={`${
              idx === 0 ? 'lg:col-span-6' : 'lg:col-span-3'
            } flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6`}
          >
            <div>
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                {cap.index}
              </span>
              <h3 className="mt-2 font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {cap.title}
              </h3>
              <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {cap.description}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3">
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                {cap.deliverable}
              </p>
              <button
                type="button"
                onClick={() => onSelectInquiry(cap.focusArea, cap.subjectHint)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Discuss This Track</span>
                <ArrowDownRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Attributable Testimonials */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {TESTIMONIALS.map((t) => (
          <figure
            key={t.name}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <blockquote className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            <figcaption className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.name}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.role}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
