import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, ViewProps } from '../types';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { PROJECTS, BASE_IMAGE } from '../constants';

const COMMERCIAL_PREVIEW_IMAGE = '/images/work/static-labs/fp1-hero.jpg';

export const IndexView = ({ view, navTo, isMenuOpen, setIsMenuOpen, showMobileHero, setShowMobileHero, hoveredProject, setHoveredProject, handleProjectClick }: ViewProps & {
  showMobileHero: boolean,
  setShowMobileHero: (show: boolean) => void,
  hoveredProject: Project | null,
  setHoveredProject: (project: Project | null) => void,
  handleProjectClick: (project: Project) => void
}) => {
  const [hoveredCommercial, setHoveredCommercial] = useState(false);

  const previewKey = hoveredCommercial
    ? 'commercial'
    : hoveredProject
    ? hoveredProject.id
    : 'base';

  const previewSrc = hoveredCommercial
    ? COMMERCIAL_PREVIEW_IMAGE
    : hoveredProject
    ? hoveredProject.image
    : BASE_IMAGE;

  const previewAlt = hoveredCommercial
    ? 'Commercial Work — Static Labs, ARID Offroad, and KISKA'
    : hoveredProject
    ? `${hoveredProject.title} — ${hoveredProject.subtitle}`
    : 'Tanner Gerrard — Softgoods and Technical Apparel Designer';

  return (
    <div className="flex flex-col min-[480px]:flex-row h-screen min-[480px]:h-screen overflow-hidden bg-surface font-sans selection:bg-dynasty/20">
      <AnimatePresence>
        {showMobileHero && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'circOut' }}
            onClick={() => setShowMobileHero(false)}
            className="min-[480px]:hidden fixed inset-0 z-[100] bg-charcoal cursor-pointer flex items-center justify-center overflow-hidden"
            style={{
              backgroundImage: `url(${BASE_IMAGE})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="relative z-10">
              <motion.p
                initial={{ opacity: 0.35, fontWeight: 600 }}
                animate={{ opacity: 1, fontWeight: 900 }}
                transition={{
                  duration: 2.25,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                }}
                className="text-white text-[15.8px] uppercase tracking-[0.15em] text-center"
              >
                Tap to enter
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full min-[480px]:w-[45%] min-[1250px]:w-[48%] min-[1440px]:w-[52%] 2xl:w-[55%] flex flex-col h-full border-r border-outline overflow-y-auto font-sans">
        <Header view={view} navTo={navTo} isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} className="w-full lg:static lg:w-auto lg:border-0" />

        <main className="flex-grow flex flex-col justify-center px-8 md:px-10 lg:px-12 py-8 lg:py-0">
          <div className="mb-10">
            <p className="text-technical-label text-dynasty mb-2">selected works // 2026</p>
            <h1 className="text-3xl md:text-4xl lg:text-4xl font-semibold tracking-tight uppercase leading-tight max-w-lg text-charcoal">
              Softgoods and Technical Apparel
            </h1>
          </div>

          <nav
            className="flex flex-col space-y-0 border-t border-outline"
            aria-label="Selected Works"
            onMouseLeave={() => {
              setHoveredProject(null);
              setHoveredCommercial(false);
            }}
          >
            {/* Primary Lead Entry: Commercial Work */}
            <a
              href="/professional-work"
              onMouseEnter={() => {
                setHoveredProject(null);
                setHoveredCommercial(true);
              }}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  navTo('work');
                }
              }}
              className="block group w-full text-left py-5 border-b border-charcoal/20 transition-all duration-300"
            >
              <div className="flex items-center justify-between relative z-10 w-full min-w-0 gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-data-mono text-dynasty">00</span>
                    <h2 className="text-xl font-semibold tracking-tight uppercase transition-colors group-hover:text-dynasty">
                      Commercial Work
                    </h2>
                  </div>
                  <p className="text-technical-label text-gray-500 truncate pr-4">
                    Static Labs · ARID Offroad · KISKA
                  </p>
                </div>
              </div>
            </a>

            {PROJECTS.map((project) => (
              <a
                key={project.id}
                href={`/project/${project.id}`}
                onMouseEnter={() => {
                  setHoveredCommercial(false);
                  setHoveredProject(project);
                }}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    handleProjectClick(project);
                  }
                }}
                className="block group w-full text-left py-5 border-b border-outline transition-all duration-300"
              >
                <div className="flex items-center justify-between relative z-10 w-full min-w-0">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-data-mono text-gray-300">{project.id}</span>
                      <h2 className="text-xl font-medium tracking-tight uppercase transition-colors group-hover:text-dynasty">
                        {project.title}
                      </h2>
                    </div>
                    <p className="text-technical-label text-gray-400 truncate pr-4">
                      {project.subtitle}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </nav>
        </main>

        <Footer navTo={navTo} showBackToIndex={false} className="shrink-0 border-t border-outline" />
      </div>

      <div className="hidden min-[480px]:block flex-grow relative bg-charcoal overflow-hidden group">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={previewKey}
            className={`absolute inset-0 ${hoveredProject || hoveredCommercial ? 'cursor-pointer' : 'cursor-default'}`}
            onClick={() => {
              if (hoveredCommercial) {
                navTo('work');
              } else if (hoveredProject) {
                handleProjectClick(hoveredProject);
              }
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          >
            <img
              src={previewSrc}
              alt={previewAlt}
              className="w-full h-full object-cover transition-all duration-700"
              style={{ objectPosition: hoveredProject?.objectPosition || 'center' }}
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-charcoal/20 z-10 mix-blend-overlay pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent z-20 pointer-events-none" />
          </motion.div>
        </AnimatePresence>

        {hoveredCommercial && (
          <div className="absolute bottom-12 right-12 z-30 flex flex-col items-end gap-8 text-white pointer-events-none">
            <div className="flex flex-col items-end">
              <p className="text-technical-label opacity-40 mb-1">Brands</p>
              <p className="text-data-mono text-lg text-right">Static Labs · ARID · KISKA</p>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-technical-label opacity-40 mb-1">Scope</p>
              <p className="text-data-mono text-lg text-right">Tech Packs · Sample Reviews</p>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-technical-label opacity-40 mb-1">Stage</p>
              <p className="text-data-mono text-lg text-right">Commercial Production</p>
            </div>
          </div>
        )}

        {hoveredProject && !hoveredCommercial && (
          <div className="absolute bottom-12 right-12 z-30 flex flex-col items-end gap-8 text-white pointer-events-none">
            <div className="flex flex-col items-end">
              <p className="text-technical-label opacity-40 mb-1">Movement</p>
              <p className="text-data-mono text-lg text-right">{hoveredProject.specs.movement}</p>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-technical-label opacity-40 mb-1">Weight</p>
              <p className="text-data-mono text-lg text-right">{hoveredProject.specs.weight}</p>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-technical-label opacity-40 mb-1">Material</p>
              <p className="text-data-mono text-lg text-right">{hoveredProject.specs.material}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
