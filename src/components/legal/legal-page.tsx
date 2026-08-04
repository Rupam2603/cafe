import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface LegalSection {
  heading: string;
  body: React.ReactNode;
}

interface LegalPageProps {
  title: string;
  /** e.g. "03-08-2026" */
  lastUpdated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}

/**
 * Shared layout for India-focused legal pages (Terms, Privacy, Refunds,
 * Shipping). Renders in the warm Aura theme; the global header/footer are
 * applied automatically by HeaderGate/FooterGate in the root layout.
 */
export function LegalPage({ title, lastUpdated, intro, sections }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <div className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-20">
        {/* Header */}
        <div className="mb-10">
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#4b3621]">
            <ShieldCheck className="h-4 w-4" />
            India Legal & Trust
          </div>
          <h1 className="aura-display text-4xl font-bold tracking-tight text-[#33210d] md:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm text-[#7a7065]">
            Last updated: <span className="font-medium text-[#4e453d]">{lastUpdated}</span>
          </p>
        </div>

        {/* Intro */}
        <div className="mb-10 rounded-2xl border border-[#e8e4dd] bg-[#efe0cd]/40 p-6 text-sm leading-relaxed text-[#4e453d]">
          {intro}
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {sections.map((section, i) => (
            <section key={i}>
              <h2 className="mb-3 flex items-center gap-3 text-xl font-semibold text-[#33210d]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4b3621] text-xs font-bold text-[#efe0cd]">
                  {i + 1}
                </span>
                {section.heading}
              </h2>
              <div className="space-y-3 pl-10 text-sm leading-relaxed text-[#4e453d]">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        {/* Bottom note */}
        <div className="mt-14 rounded-2xl border border-[#e8e4dd] bg-[#f0ede9] p-6 text-center text-xs leading-relaxed text-[#7a7065]">
          For any questions about this policy, write to us at{' '}
          <span className="font-medium text-[#4e453d]">grievance@auraartisancafe.com</span> or
          call <span className="font-medium text-[#4e453d]">+91 98765 43210</span>. We typically
          respond within 48 hours.
        </div>
      </div>
    </div>
  );
}
