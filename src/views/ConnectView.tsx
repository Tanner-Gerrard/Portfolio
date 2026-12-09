import React from 'react';
import { Instagram, Linkedin, FileText } from 'lucide-react';
import { ViewProps } from '../types';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { imgConnect } from '../constants';

const EXPERIENCE_LIST = [
  {
    role: 'Co-Founder & Designer',
    org: 'Static Labs · Utah',
    period: '2025 – Present',
  },
  {
    role: 'Product Designer',
    org: 'Young Automotive Group / ARID Offroad · Layton, UT',
    period: '2023 – 2024',
  },
  {
    role: 'Apparel Design Intern',
    org: 'KISKA Design Agency · Salzburg, Austria',
    period: '2022 – 2023',
  },
];

const CAPABILITIES = [
  'Concept Ideation & Refinement',
  'Technical Illustration',
  'Patternmaking',
  'Physical Prototyping',
  'Field Testing',
  'Product Commercialization',
  'Color Evaluation & Accuracy',
  'CLO3D · Rhino · Illustrator · Photoshop · Lightroom',
];

export const ConnectView = ({ view, navTo, isMenuOpen, setIsMenuOpen }: ViewProps) => (
  <div className="min-h-screen bg-surface font-sans selection:bg-dynasty/20 flex flex-col overflow-x-hidden">
    <Header view={view} navTo={navTo} isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} className="bg-surface/80 backdrop-blur-md" />

    <main className="flex-1 w-full max-w-[1600px] mx-auto px-8 md:px-10 lg:px-12 pb-16 grid sm:grid-cols-2 gap-12 lg:gap-24 items-start pt-6">
      <div className="space-y-8 min-w-0">
        <div className="space-y-2">
          <h2 className="text-technical-label text-dynasty tracking-[0.25em] uppercase">
            Utah // Softgoods &amp; Technical Apparel
          </h2>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight uppercase leading-[0.95]">
            Profile &amp; Inquiries
          </h1>
        </div>

        <div className="space-y-6 max-w-lg">
          <p className="text-base md:text-lg text-gray-700 leading-relaxed">
            Utah-based softgoods and technical apparel designer taking products from concept sketches and hand-sewn bench mockups through Illustrator tech packs, overseas sample reviews, and production.
          </p>

          <div className="pt-2 flex flex-col gap-5">
            <a
              href="mailto:tannerbgerrard@gmail.com"
              className="text-xl sm:text-2xl font-medium tracking-tight hover:text-dynasty transition-colors border-b border-outline pb-2 w-fit break-all"
            >
              tannerbgerrard@gmail.com
            </a>

            <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-1">
              <a
                href="/Tanner-Gerrard-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex gap-2 items-center px-5 py-2.5 bg-charcoal text-white text-technical-label hover:bg-dynasty transition-colors"
              >
                <FileText className="w-4 h-4" /> View Resume
              </a>

              <a
                href="https://www.linkedin.com/in/tanner-gerrard-8376241ba"
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-2 items-center font-sans text-sm font-medium text-charcoal hover:text-dynasty transition-colors"
              >
                <Linkedin className="w-4 h-4" /> LinkedIn
              </a>

              <a
                href="https://www.instagram.com/nihilalpine/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-2 items-center font-sans text-sm font-medium lowercase text-charcoal hover:text-dynasty transition-colors"
              >
                <Instagram className="w-4 h-4" /> @nihilalpine
              </a>
            </div>
          </div>
        </div>

        {/* Experience & Education */}
        <div className="pt-6 border-t border-outline space-y-5 max-w-lg">
          <h3 className="text-technical-label text-dynasty tracking-[0.25em]">
            Background &amp; Education
          </h3>

          <div className="space-y-3.5">
            {EXPERIENCE_LIST.map((item) => (
              <div key={item.org} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-outline/60 pb-3">
                <div>
                  <p className="text-sm font-semibold text-charcoal">{item.role}</p>
                  <p className="text-xs text-gray-500">{item.org}</p>
                </div>
                <span className="text-data-mono text-gray-400 shrink-0">{item.period}</span>
              </div>
            ))}

            <div className="pt-1">
              <p className="text-sm font-semibold text-charcoal">
                B.S. Outdoor Product Design &amp; Development (Design Emphasis)
              </p>
              <p className="text-xs text-gray-500">
                Utah State University · Summa Cum Laude
              </p>
            </div>
          </div>
        </div>

        {/* Core Workflow & Tools */}
        <div className="pt-6 border-t border-outline space-y-4 max-w-lg">
          <h3 className="text-technical-label text-dynasty tracking-[0.25em]">
            Core Capabilities
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CAPABILITIES.map((cap) => (
              <div key={cap} className="flex items-start gap-2.5 text-xs text-gray-600">
                <span className="w-1.5 h-1.5 bg-dynasty mt-1 shrink-0" />
                <span>{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="aspect-[3/4] lg:aspect-auto h-full max-h-[82vh] bg-surface-dim/30 relative overflow-hidden group w-full min-w-0">
        <img
          src={imgConnect}
          alt="Tanner Gerrard — Softgoods and Technical Apparel Designer in Utah"
          className="w-full h-full object-cover transition-all duration-700"
          loading="eager"
          fetchPriority="high"
        />
      </div>
    </main>

    <Footer navTo={navTo} showBackToIndex={true} className="border-t border-outline shrink-0" />
  </div>
);
