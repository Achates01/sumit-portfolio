import { FormEvent, useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Mail,
  Send,
} from 'lucide-react';

interface SubmitStatus {
  type: 'idle' | 'submitting' | 'success' | 'error';
  message: string;
  mode?: 'smtp' | 'preview';
  previewUrl?: string;
}

interface ContactSectionProps {
  presetInquiry?: { focusArea: string; subjectHint: string; seq: number } | null;
}

export function ContactSection({ presetInquiry }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState('Software Engineering');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot
  const [status, setStatus] = useState<SubmitStatus>({ type: 'idle', message: '' });

  useEffect(() => {
    if (presetInquiry) {
      setInquiryType(presetInquiry.focusArea);
      setSubject(presetInquiry.subjectHint);
    }
  }, [presetInquiry]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status.type === 'submitting') return;

    setStatus({ type: 'submitting', message: 'Sending your message...' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          inquiryType,
          subject: subject.trim(),
          message: message.trim(),
          website: companyWebsite,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setStatus({
          type: 'error',
          message: data?.error || 'Could not send message. Please verify your entries and try again.',
        });
        return;
      }

      setStatus({
        type: 'success',
        message:
          data?.message || 'Thank you! Your message has been processed securely via Nodemailer.',
        mode: data?.mode,
        previewUrl: data?.previewUrl,
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus({
        type: 'error',
        message: 'Network error while reaching the contact server. Please try again shortly.',
      });
    }
  };

  return (
    <section
      id="contact"
      className="py-20 border-t border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Info & Social Media Links */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
              Get in Touch
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
              Let&apos;s Build Reliable Software &amp; Clear Analytics
            </h2>
            <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Available for full-time Software Engineering or Data Analyst roles, technical consulting, and open-source collaborations. Messages are validated and delivered securely through the Nodemailer backend.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <a
                href={`mailto:${PROFILE.email}`}
                className="font-mono text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {PROFILE.email}
              </a>
            </div>
            <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
              {PROFILE.phone} · {PROFILE.location}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {PROFILE.availability}
            </p>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <h3 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 mb-4">
              Social Profiles
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {PROFILE.socials.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {soc.label}
                    </div>
                    <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {soc.handle}
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Nodemailer Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8 space-y-5"
          >
            {/* Hidden Honeypot against automated bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-type"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Focus Area
                </label>
                <select
                  id="contact-type"
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                >
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Data Analytics">Data Analytics &amp; BI</option>
                  <option value="Full-Time Opportunity">Full-Time Role</option>
                  <option value="Technical Consulting">Technical Consulting</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Analytics pipeline or SWE role"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                minLength={10}
                maxLength={3000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about your team, project scope, or dataset challenges..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40 resize-y"
              />
            </div>

            {status.type === 'success' && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-900 dark:text-emerald-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium">{status.message}</p>
                  {status.previewUrl && (
                    <a
                      href={status.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline font-medium"
                    >
                      <span>View Nodemailer Ethereal Test Message</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {status.type === 'error' && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-xs text-red-900 dark:text-red-200"
              >
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <p className="font-medium">{status.message}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Protected by server-side validation &amp; rate limiting.
              </p>

              <button
                type="submit"
                disabled={status.type === 'submitting'}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{status.type === 'submitting' ? 'Sending...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
