import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ViewProps } from '../types';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

const STATIC_LABS_URL = 'https://staticlabs.us/';

interface WorkMediaItem {
  id: string;
  src: string;
  section: string;
  title: string;
  caption: string;
  alt: string;
  aspect?: string;
  fit?: 'cover' | 'contain';
}

const PACK_HIGHLIGHTS = [
  'Flat Chest Profile — Sits flush against the body so casting mechanics stay unobstructed.',
  'One Main + Two Quick-Access — Stripped-down compartment geometry with zero wasted volume.',
  'No-Shift G-Hook Harness — Locks tension securely in heavy current without strap creep.',
  'Modular Attachment Grid — Engineered for dedicated magnetic net, tippet, floatant, and tether mounting.',
];

const STATIC_FIELD_FRAMES: WorkMediaItem[] = [
  {
    id: 'sl-field-2',
    src: '/images/work/static-labs/fp1-field-2.jpg',
    section: '01 · STATIC LABS // FIELD USE',
    title: 'On-Body Interface',
    caption: 'G-hook tensioning, stretch mesh access, and modular rigging validated in field testing.',
    alt: 'Static Labs FP1 Minimalist Chest Pack worn on-body showing G-hooks and stretch mesh pocket',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'sl-field-1',
    src: '/images/work/static-labs/fp1-field-1.jpg',
    section: '01 · STATIC LABS // FIELD USE',
    title: 'Built for Movement',
    caption: 'Low-profile chest geometry staying clear during long days wading in moving water.',
    alt: 'Angler wading in moving water wearing the Static Labs FP1 Minimalist Chest Pack',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'sl-gallery-2',
    src: '/images/work/static-labs/fp1-gallery-2.jpg',
    section: '01 · STATIC LABS // PRODUCTION',
    title: 'Subtractive Architecture',
    caption: 'Stripped-down gridstop construction with zero dead volume.',
    alt: 'Static Labs FP1 Minimalist Chest Pack white-grid ripstop flat-lay showing clean panel geometry',
    aspect: 'aspect-[3/4]',
  },
];

const STATIC_CALLOUT_ITEM: WorkMediaItem = {
  id: 'sl-callout',
  src: '/images/work/static-labs/fp1-feature-callout.webp',
  section: '01 · STATIC LABS // SYSTEM CALLOUT',
  title: 'FP1 Chest Pack & Modular Ecosystem',
  caption: 'Annotated production breakdown detailing the Mag-Net Holster, GINK1 floatant holder, TC1 tippet carry, magnetic nipper sleeve, zinger garages, breathable mesh phone pocket with PL1 leash, and removable harness.',
  alt: 'Static Labs FP1 Chest Pack annotated graphic calling out Mag-Net Holster, GINK1, TC1, magnetic nipper sleeve, zinger garages, and removable harness',
  aspect: 'aspect-[3/4]',
};

const STATIC_SKETCH_ITEMS: WorkMediaItem[] = [
  {
    id: 'sl-sketch-annotated',
    src: '/images/work/static-labs/fp1-sketch-annotated.webp',
    section: '01 · STATIC LABS // CONCEPT SKETCHES',
    title: 'Annotated Chest Pack Concept & Cord Mechanics',
    caption: 'Early engineering sketch mapping four-corner darts continuing into front mesh, bar-tack accessory spacing, surface-sewn forceps slot, and user-replaceable elastic cord loops.',
    alt: 'Hand-drawn fishing chest pack concept sketch with technical annotations for darts, bar-tacks, forceps slot, and replaceable elastic loops',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'sl-sketch',
    src: '/images/work/static-labs/fp1-sketches.webp',
    section: '01 · STATIC LABS // CONCEPT SKETCHES',
    title: 'Front & Back Architecture Thumbnails',
    caption: 'Quick front and rear silhouette studies locking in the flat-profile chest geometry, harness anchor tabs, and minimal pocket proportions.',
    alt: 'Static Labs FP1 front and back concept sketches on sticky notes',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'sl-pattern-drafting',
    src: '/images/work/static-labs/fp1-pattern-drafting.webp',
    section: '01 · STATIC LABS // PATTERNING',
    title: 'Vellum Pattern Drafting & Back-Mesh Assembly',
    caption: 'Translating sketch proportions into full-scale vellum pattern pieces alongside the sewn breathable back-mesh panel and elastic attachment loops.',
    alt: 'Vellum chest pack pattern drafting on green cutting mat next to sewn black mesh back panel',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'sl-proto-forceps',
    src: '/images/work/static-labs/fp1-proto-forceps.webp',
    section: '01 · STATIC LABS // SUB-ASSEMBLY',
    title: 'Front Pocket, Zipper & Forceps Fit Check',
    caption: 'Testing coated zipper clearance, stretch-mesh tension, corner darts, and front forceps/zinger retention directly on the cutting bench.',
    alt: 'Static Labs FP1 front panel sub-assembly on cutting mat with forceps and zinger attached',
    aspect: 'aspect-[4/3]',
  },
];

const STATIC_PROTO_ITEMS: WorkMediaItem[] = [
  {
    id: 'sl-proto-front',
    src: '/images/work/static-labs/fp1-proto-front.webp',
    section: '01 · STATIC LABS // BENCH PROTOTYPE',
    title: 'Cut-and-Sew Chest Pack Mockup',
    caption: 'Refined bench prototype testing pocket proportions, bar-tack spacing, and gridstop fabric hand before factory sampling.',
    alt: 'Static Labs FP1 physical cut-and-sew prototype on green cutting mat',
    aspect: 'aspect-[3/4]',
  },
  {
    id: 'sl-proto-harness',
    src: '/images/work/static-labs/fp1-proto-harness.webp',
    section: '01 · STATIC LABS // BENCH PROTOTYPE',
    title: 'Harness & Cord Rigging Prototype',
    caption: 'Hands-on testing of low-profile strap routing, anchor angles, and quick-release hardware tensioning.',
    alt: 'Static Labs FP1 prototype showing harness webbing and cord routing on cutting mat',
    aspect: 'aspect-[3/4]',
  },
];

const STATIC_SR_ITEMS: WorkMediaItem[] = [
  {
    id: 'sl-sr-passthrough',
    src: '/images/work/static-labs/fp1-sr-passthrough.webp',
    section: '01 · STATIC LABS // SAMPLE REVIEW S0-01',
    title: 'Pass-Through Geometry Revision',
    caption: 'Factory sample audit comparing measured 42mm pass-through openings against updated 53mm Illustrator vector specifications.',
    alt: 'Static Labs FP1 Sample Review S0-01 page showing 42mm ruler photo and 53mm vector pass-through revision',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'sl-sr-bartacks',
    src: '/images/work/static-labs/fp1-sr-bartacks.webp',
    section: '01 · STATIC LABS // SAMPLE REVIEW S0-01',
    title: 'Bar-Tack & Bridge Length Spec',
    caption: 'Reducing bar-tack density and widening pass-through clearance from 20mm to 30mm with explicit 33mm bridge fabric length callout.',
    alt: 'Static Labs FP1 Sample Review page showing bar-tack width reduction and 33mm bridge fabric diagram',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'sl-sr-harness',
    src: '/images/work/static-labs/fp1-sr-harness-angle.webp',
    section: '01 · STATIC LABS // SAMPLE REVIEW S0-01',
    title: 'Harness Angle & Anti-Curl Correction',
    caption: 'On-body fit review diagnosing harness curling under accessory load; adjusting strap geometry from 45° to 35° with center tack.',
    alt: 'Static Labs FP1 Sample Review page showing harness strap angle adjustment from 45 degrees to 35 degrees',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'sl-sr-daisy',
    src: '/images/work/static-labs/fp1-sr-daisy-chain.webp',
    section: '01 · STATIC LABS // SAMPLE REVIEW S0-01',
    title: 'Daisy Chain Spacing & Offset Spec',
    caption: 'Refining daisy-chain bar-tack spacing to 38mm (40mm webbing loop) and tightening mesh clearance from 5mm down to 1mm.',
    alt: 'Static Labs FP1 Sample Review page showing daisy chain 38mm spacing and 1mm mesh offset technical flat',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
];

const ARID_PRODUCTION_ITEMS: WorkMediaItem[] = [
  {
    id: 'arid-mens',
    src: '/images/work/arid-offroad/wind-jacket-lifestyle.webp',
    section: '02 · ARID OFFROAD // PRODUCTION',
    title: 'Hooded Wind Jacket — Men’s',
    caption: 'Commercialized wind shell taken from initial concept, Illustrator tech pack, and 4 rounds of factory sample reports to production.',
    alt: 'ARID Offroad Men’s Hooded Wind Jacket finished production garment',
    aspect: 'aspect-square',
  },
  {
    id: 'arid-womens',
    src: '/images/work/arid-offroad/wind-jacket-womens.webp',
    section: '02 · ARID OFFROAD // PRODUCTION',
    title: 'Hooded Wind Jacket — Women’s Colorway',
    caption: 'Seasonal colorway development and Pantone TCX color evaluation across men’s and women’s production fits.',
    alt: 'ARID Offroad Women’s Hooded Wind Jacket in rust burgundy colorway',
    aspect: 'aspect-square',
  },
];

const ARID_PROTO_ITEMS: WorkMediaItem[] = [
  {
    id: 'arid-proto-wind-flat',
    src: '/images/work/arid-offroad/proto-wind-flat.webp',
    section: '02 · ARID OFFROAD // FACTORY SAMPLE',
    title: 'Hooded Wind Jacket — Pre-Production Sample',
    caption: 'Early high-visibility sample evaluated for seam puckering, zipper tape tension, hood volume, and pattern balance.',
    alt: 'ARID Offroad Hooded Wind Jacket lime pre-production factory sample laid flat',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'arid-proto-wind-packed',
    src: '/images/work/arid-offroad/proto-wind-packed.webp',
    section: '02 · ARID OFFROAD // FACTORY SAMPLE',
    title: 'Self-Stow Pocket Packability Test',
    caption: 'Verifying chest-pocket stow volume, reversible zipper puller operation, and packed footprint during sample review.',
    alt: 'ARID Offroad Hooded Wind Jacket packed into self-stow pocket',
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'arid-proto-bandit',
    src: '/images/work/arid-offroad/proto-bandit-pant.webp',
    section: '02 · ARID OFFROAD // FACTORY SAMPLE',
    title: 'Bandit Pant — Sample Construction Check',
    caption: 'Bench inspection of back yoke seam alignment, sewn-in 13mm nylon webbing belt loops, and concealed pocket execution.',
    alt: 'ARID Offroad Bandit Pant factory sample on green cutting mat',
    aspect: 'aspect-[4/3]',
  },
];

const ARID_TECHPACK_ITEMS: WorkMediaItem[] = [
  {
    id: 'arid-tp-style',
    src: '/images/work/arid-offroad/tp-insulated-style.webp',
    section: '02 · ARID OFFROAD // TECH PACK V2',
    title: 'Insulated Jacket — Front & Back Flats',
    caption: 'Clean Adobe Illustrator orthographic technical drawings defining seam architecture, hood shaping, and hem sweep.',
    alt: 'ARID Offroad Insulated Hooded Jacket front and back Illustrator technical flats',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-tp-bom',
    src: '/images/work/arid-offroad/tp-insulated-bom.webp',
    section: '02 · ARID OFFROAD // MATERIAL BOM',
    title: '100% Recycled Material & Colorway BOM',
    caption: 'Color-coded fabric map specifying 100% Recycled 6.6 Nylon shell/liner and 100% Recycled Climashield Apex continuous filament insulation.',
    alt: 'ARID Offroad Insulated Jacket BOM specifying 100 percent recycled 6.6 nylon and Climashield Apex insulation',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-tp-ann',
    src: '/images/work/arid-offroad/tp-insulated-annotations.webp',
    section: '02 · ARID OFFROAD // CONSTRUCTION SPEC',
    title: 'YKK Hardware & Pocket Annotations',
    caption: 'Factory construction callouts specifying Vislon #3 and Reverse Coil 3C YKK zippers, pocket bag positioning behind insulation, and cuff finishes.',
    alt: 'ARID Offroad Insulated Jacket annotated Illustrator flat with YKK zipper and pocket dimensions',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-pant-ann',
    src: '/images/work/arid-offroad/tp-bandit-pant-annotations.webp',
    section: '02 · ARID OFFROAD // PATTERN SPEC',
    title: 'Bandit Pant — Gusset & Seam-Bulk Callouts',
    caption: 'Inseam engineering specifying a 7cm diamond crotch gusset, 6cm knee dart apex, 13mm nylon webbing loops, and offset seam allowances.',
    alt: 'ARID Offroad Bandit Pant tech pack showing diamond crotch gusset and knee articulation darts',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-pant-pom',
    src: '/images/work/arid-offroad/tp-bandit-pant-pom.webp',
    section: '02 · ARID OFFROAD // MEASUREMENT CHART',
    title: 'Graded PoM Table & Tolerance Diagram',
    caption: 'Points-of-Measure (PoM) chart with millimeter/centimeter tolerances keyed directly to flat reference markers for factory QC.',
    alt: 'ARID Offroad Bandit Pant Point of Measure chart and visual tolerance diagram',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-sr-overview',
    src: '/images/work/arid-offroad/sr-wind-hoodie-overview.webp',
    section: '02 · ARID OFFROAD // SAMPLE REPORT V4',
    title: 'Wind Jacket — Sample Report V4 Index',
    caption: 'Structured revision summary tracking 7 targeted pre-production updates across neck labeling, zippers, pullers, cordlocks, and hangloops.',
    alt: 'ARID Offroad Hooded Wind Jacket Sample Report V4 overview flat with numbered revisions',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-sr-zipper',
    src: '/images/work/arid-offroad/sr-wind-hoodie-zipper.webp',
    section: '02 · ARID OFFROAD // SAMPLE REPORT V4',
    title: 'Hardware Audit — YKK 3C Slider Upgrade',
    caption: 'Side-by-side factory sample inspection replacing generic semi-autolock sliders with specified YKK 3C hardware.',
    alt: 'ARID Offroad Sample Report comparing current zipper slider against requested YKK 3C hardware with ruler',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
  {
    id: 'arid-sr-cordlock',
    src: '/images/work/arid-offroad/sr-wind-hoodie-cordlock.webp',
    section: '02 · ARID OFFROAD // SAMPLE REPORT V4',
    title: 'Trim Engineering — Grosgrain Cordlock Spec',
    caption: 'Detailed vector assembly diagram and macro reference specifying 6mm grosgrain webbing length (12mm) and reinforced bar-tacks.',
    alt: 'ARID Offroad Sample Report detailing 6mm grosgrain webbing and bar-tack cordlock attachment',
    aspect: 'aspect-[10/7]',
    fit: 'contain',
  },
];

const KISKA_ITEMS: WorkMediaItem[] = [
  {
    id: 'kiska-flats',
    src: '/images/work/kiska/ktm-terra-flats.webp',
    section: '03 · KISKA DESIGN AGENCY // KTM TERRA',
    title: 'Color-Coded Material & Protection Map',
    caption: 'Technical flat breakdown mapping multi-zone abrasion fabrics, ventilation panels, stretch gussets, and high-visibility trim placements.',
    alt: 'KTM Terra Adventure Jacket technical front and back flats with color-coded material zones',
    aspect: 'aspect-[16/10]',
    fit: 'contain',
  },
  {
    id: 'kiska-detail',
    src: '/images/work/kiska/ktm-terra-detail.webp',
    section: '03 · KISKA DESIGN AGENCY // KTM TERRA',
    title: 'Glove-Friendly Trim & Hardware Execution',
    caption: 'Close-up functional trim execution pairing high-contrast orange pullers and abrasion panels for gloved operation.',
    alt: 'KTM Terra Adventure Jacket close-up of gloved hand operating high-contrast front pull tab',
    aspect: 'aspect-[16/10]',
  },
  {
    id: 'kiska-action',
    src: '/images/work/kiska/ktm-terra-action.webp',
    section: '03 · KISKA DESIGN AGENCY // KTM TERRA',
    title: 'Adventure Field Validation',
    caption: 'Commercial protective outerwear engineered within KISKA’s multidisciplinary studio in Salzburg for rugged multi-day adventure travel.',
    alt: 'Rider testing KTM Terra Adventure Jacket in rugged wet backcountry terrain',
    aspect: 'aspect-[16/10]',
  },
  {
    id: 'kiska-replica',
    src: '/images/work/kiska/ktm-replica-team.webp',
    section: '03 · KISKA DESIGN AGENCY // RED BULL KTM',
    title: 'Red Bull KTM Replica Team Collection',
    caption: 'Global teamwear and travel apparel line requiring precise multi-factory color evaluation and brand DNA consistency.',
    alt: 'Red Bull KTM Replica Team Collection commercial travel and teamwear lookbook',
    aspect: 'aspect-[16/10]',
  },
];

const ECOSYSTEM_ITEMS = [
  'FP1 Minimalist Chest Pack',
  'NH1 Mag-Net Holster',
  'TC1 Tippet Cinch',
  'PL1 Utility Tether',
  'GINK1 Floatant Holder',
];

const ALL_LIGHTBOX_ITEMS: WorkMediaItem[] = [
  {
    id: 'sl-hero',
    src: '/images/work/static-labs/fp1-hero.jpg',
    section: '01 · STATIC LABS // COMMERCIAL LAUNCH',
    title: 'FP1 Minimalist Chest Pack & Modular System',
    caption: 'Commercial fly-fishing chest pack and modular carry accessories developed in partnership with Caid Lunt.',
    alt: 'Static Labs FP1 Minimalist Chest Pack flat-lay with modular fly fishing accessories',
  },
  STATIC_CALLOUT_ITEM,
  ...STATIC_SKETCH_ITEMS,
  ...STATIC_PROTO_ITEMS,
  ...STATIC_SR_ITEMS,
  ...STATIC_FIELD_FRAMES,
  ...ARID_PRODUCTION_ITEMS,
  ...ARID_PROTO_ITEMS,
  ...ARID_TECHPACK_ITEMS,
  ...KISKA_ITEMS,
];

export const ProfessionalWorkView = ({
  view,
  navTo,
  isMenuOpen,
  setIsMenuOpen,
}: ViewProps) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const openLightboxById = (id: string) => {
    const idx = ALL_LIGHTBOX_ITEMS.findIndex((item) => item.id === id);
    if (idx >= 0) setExpandedIndex(idx);
  };

  useEffect(() => {
    if (expandedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setExpandedIndex((prev) =>
          prev === null ? null : (prev - 1 + ALL_LIGHTBOX_ITEMS.length) % ALL_LIGHTBOX_ITEMS.length
        );
      } else if (e.key === 'ArrowRight') {
        setExpandedIndex((prev) =>
          prev === null ? null : (prev + 1) % ALL_LIGHTBOX_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedIndex]);

  const activeMedia = expandedIndex !== null ? ALL_LIGHTBOX_ITEMS[expandedIndex] : null;

  return (
    <div className="min-h-screen bg-surface font-sans selection:bg-dynasty/20 flex flex-col overflow-x-hidden">
      <Header
        view={view}
        navTo={navTo}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        className="bg-surface/80 backdrop-blur-md"
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto pt-4 pb-28">
        {/* Commercial Overview & Chapter Index */}
        <section className="px-8 md:px-10 lg:px-12 pb-10 border-b border-outline">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-technical-label text-dynasty tracking-[0.25em]">
                Commercial Experience // Concept to Production
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
                Commercial Work
              </h1>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed pt-1">
                Commercial packs, technical apparel, Illustrator tech packs, material BOMs, and overseas factory sample reviews across brand launches and studio teams in Utah and Austria.
              </p>
            </div>

            <nav aria-label="Commercial work chapters" className="flex flex-wrap gap-3 sm:gap-6">
              <a
                href="#static-labs"
                className="text-technical-label text-charcoal hover:text-dynasty border-b border-outline hover:border-dynasty pb-1 transition-colors"
              >
                01 · Static Labs
              </a>
              <a
                href="#arid-offroad"
                className="text-technical-label text-charcoal hover:text-dynasty border-b border-outline hover:border-dynasty pb-1 transition-colors"
              >
                02 · ARID Offroad
              </a>
              <a
                href="#kiska"
                className="text-technical-label text-charcoal hover:text-dynasty border-b border-outline hover:border-dynasty pb-1 transition-colors"
              >
                03 · KISKA / KTM
              </a>
            </nav>
          </div>
        </section>

        {/* CHAPTER 01: STATIC LABS */}
        <section id="static-labs" className="pt-14 px-8 md:px-10 lg:px-12 scroll-mt-24">
          <div className="lg:hidden mb-8 pb-6 border-b border-outline">
            <p className="text-technical-label text-dynasty mb-2">
              01 · Commercial Softgoods · 2025–2026
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
              Static Labs
            </h2>
            <p className="text-sm md:text-base text-gray-500 uppercase tracking-wide leading-relaxed mt-2">
              FP1 Minimalist Chest Pack &amp; Modular Carry
            </p>
            <p className="text-xs text-gray-400 mt-3">Co-Founder &amp; Designer · In partnership with Caid Lunt</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="w-full"
            >
              <div
                onClick={() => openLightboxById('sl-hero')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openLightboxById('sl-hero')}
                aria-label="Inspect Static Labs FP1 hero image"
                className="block aspect-[4/5] bg-surface-dim/30 overflow-hidden group relative w-full cursor-zoom-in"
              >
                <img
                  src="/images/work/static-labs/fp1-hero.jpg"
                  alt="Static Labs FP1 Minimalist Chest Pack flat-lay with modular fly fishing accessories"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
            </motion.div>

            <div className="flex flex-col h-full justify-between">
              <div className="flex flex-col">
                <div className="hidden lg:block pb-6 border-b border-outline">
                  <p className="text-technical-label text-dynasty mb-2">
                    01 · Commercial Softgoods · 2025–2026
                  </p>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
                    Static Labs
                  </h2>
                  <p className="text-sm md:text-base text-gray-500 uppercase tracking-wide leading-relaxed mt-2">
                    FP1 Minimalist Chest Pack &amp; Modular Carry
                  </p>
                  <p className="text-xs text-gray-400 mt-3">
                    Co-Founder &amp; Designer · In partnership with Caid Lunt · Utah
                  </p>
                </div>

                <div className="py-6 border-b border-outline space-y-4">
                  <h3 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                    Role &amp; Commercialization
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                    Built backward from everything that gets in the way on the water — catching zippers, creeping straps, and oversized pockets that interrupt a cast. We reduced the FP1 down to pure intention: one main compartment, two quick-access pockets, and no-shift G-hooks that hold flat against the chest.
                  </p>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                    Owned physical bench prototyping, pattern refinement, Illustrator technical specifications, and millimeter-level factory sample reviews (S0-01) through commercial launch and retail wholesale.
                  </p>
                </div>

                <div className="py-6 border-b border-outline">
                  <h3 className="text-xs font-semibold tracking-wider uppercase text-charcoal mb-4">
                    FP1 Architecture
                  </h3>
                  <ul className="space-y-3">
                    {PACK_HIGHLIGHTS.map((highlight, idx) => (
                      <li key={idx} className="flex gap-3 items-start text-sm text-gray-600">
                        <span className="w-1.5 h-1.5 bg-dynasty mt-1.5 shrink-0" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-8 lg:mt-auto space-y-3">
                <a
                  href={STATIC_LABS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-charcoal text-white text-technical-label hover:bg-dynasty transition-colors whitespace-nowrap group"
                >
                  <span>Visit staticlabs.us</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <p className="text-xs text-gray-500">
                  Ecosystem: {ECOSYSTEM_ITEMS.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* Static Labs: FP1 System Callout Graphic (1/3 text + 2/3 uncropped 3:4) */}
          <div className="mt-16 pt-12 border-t border-outline">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-1 space-y-4">
                <div>
                  <p className="text-technical-label text-dynasty mb-2">
                    System Callout // Production Graphic
                  </p>
                  <h3 className="text-xl md:text-2xl font-semibold tracking-tight uppercase text-charcoal">
                    {STATIC_CALLOUT_ITEM.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {STATIC_CALLOUT_ITEM.caption}
                </p>
              </div>
              <div className="lg:col-span-2">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openLightboxById(STATIC_CALLOUT_ITEM.id)}
                  onKeyDown={(e) => e.key === 'Enter' && openLightboxById(STATIC_CALLOUT_ITEM.id)}
                  className="inline-block max-w-full overflow-hidden cursor-zoom-in group shadow-sm"
                >
                  <img
                    src={STATIC_CALLOUT_ITEM.src}
                    alt={STATIC_CALLOUT_ITEM.alt}
                    className="block w-auto max-w-full max-h-[82vh] h-auto transition-transform duration-500 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Static Labs: Sketches, Patterning & Bench Prototypes (2x2 4:3 + 2x 3:4) */}
          <div className="mt-16 pt-12 border-t border-outline">
            <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-technical-label text-dynasty mb-2">
                  Concept to Factory Sample Review (S0-01)
                </p>
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight uppercase text-charcoal">
                  Sketches, Patterning, Bench Mockups &amp; Redlines
                </h3>
              </div>
              <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                Click any image to inspect full-resolution specs
              </p>
            </div>

            {/* Concept Sketches & Patterning (2x2 clean 4:3 grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 pb-12 border-b border-outline/60">
              {STATIC_SKETCH_ITEMS.map((item) => (
                <div key={item.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(item.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                    className="aspect-[4/3] bg-surface-dim/30 overflow-hidden cursor-zoom-in group w-full"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl">
              {STATIC_PROTO_ITEMS.map((item) => (
                <div key={item.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(item.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                    className="aspect-[3/4] bg-surface-dim/30 overflow-hidden cursor-zoom-in group w-full"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Static Labs: Sample Review S0-01 Spreads (true 10:7 uncropped) */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              {STATIC_SR_ITEMS.map((item) => (
                <div key={item.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(item.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                    className="aspect-[10/7] bg-white border border-outline overflow-hidden cursor-zoom-in group w-full"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Static Labs: Field Gallery (true 3:4 portrait) */}
          <div className="mt-14 pt-10 border-t border-outline/60">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
              {STATIC_FIELD_FRAMES.map((frame) => (
                <div key={frame.id} className="group space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(frame.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(frame.id)}
                    className="aspect-[3/4] bg-surface-dim/30 overflow-hidden w-full cursor-zoom-in"
                  >
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {frame.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{frame.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 02: ARID OFFROAD / YOUNG AUTOMOTIVE GROUP */}
        <section id="arid-offroad" className="mt-24 pt-16 px-8 md:px-10 lg:px-12 border-t-2 border-charcoal/15 scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="pb-6 border-b border-outline">
                <p className="text-technical-label text-dynasty mb-2">
                  02 · Product Designer · 2023–2024
                </p>
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
                  ARID Offroad
                </h2>
                <p className="text-sm md:text-base text-gray-500 uppercase tracking-wide mt-2">
                  Young Automotive Group · Layton, UT
                </p>
              </div>

              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                Led product design and technical development for an in-house outdoor and powersports apparel brand—owning market research, seasonal color palettes, Adobe Illustrator tech packs, material BOMs, graded measurement charts, and factory sample reports through commercialization.
              </p>

              <ul className="space-y-3 pt-2">
                <li className="flex gap-3 items-start text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 bg-dynasty mt-1.5 shrink-0" />
                  <span>
                    <strong className="font-semibold text-charcoal">Responsible Material Specs</strong> — Specified 100% recycled 6.6 nylon shells, 100% recycled Climashield Apex insulation, and 350gsm Kraft paper + natural twine packaging.
                  </span>
                </li>
                <li className="flex gap-3 items-start text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 bg-dynasty mt-1.5 shrink-0" />
                  <span>
                    <strong className="font-semibold text-charcoal">Full Illustrator Tech Packs</strong> — Authored ortho flats, exploded pattern approximations, YKK hardware &amp; bar-tack annotations, Pantone TCX colorways, and PoM tolerance charts.
                  </span>
                </li>
                <li className="flex gap-3 items-start text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 bg-dynasty mt-1.5 shrink-0" />
                  <span>
                    <strong className="font-semibold text-charcoal">Sample Review &amp; Cost Alignment</strong> — Evaluated multi-round overseas factory samples, resolving trim, zipper, cordlock, and fit discrepancies while presenting line direction to executive leadership.
                  </span>
                </li>
              </ul>
            </div>

            {/* Production Shots (true 1:1 square, zero crop) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {ARID_PRODUCTION_ITEMS.map((item) => (
                <div key={item.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(item.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                    className="aspect-square bg-surface-dim/30 overflow-hidden cursor-zoom-in group"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ARID Physical Samples & Prototypes (true 4:3, zero crop) */}
          <div className="mt-16 pt-12 border-t border-outline">
            <div className="mb-8">
              <p className="text-technical-label text-dynasty mb-2">
                Physical Samples &amp; Construction Review
              </p>
              <h3 className="text-xl md:text-2xl font-semibold tracking-tight uppercase text-charcoal">
                Pre-Production Prototypes
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {ARID_PROTO_ITEMS.map((item) => (
                <div key={item.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(item.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                    className="aspect-[4/3] bg-surface-dim/30 overflow-hidden cursor-zoom-in group"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ARID Tech Pack & Sample Report Grid (true 10:7 uncropped) */}
          <div className="mt-16 pt-12 border-t border-outline">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-technical-label text-dynasty mb-2">
                  Illustrator Tech Packs &amp; Factory Sample Reports
                </p>
                <h3 className="text-xl md:text-2xl font-semibold tracking-tight uppercase text-charcoal">
                  Technical Drawings, BOMs &amp; Revision Audits
                </h3>
              </div>
              <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">
                Click any sheet to inspect details
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {ARID_TECHPACK_ITEMS.map((item) => (
                <div key={item.id} className="space-y-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openLightboxById(item.id)}
                    onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                    className="aspect-[10/7] bg-white border border-outline overflow-hidden cursor-zoom-in group"
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="w-full h-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 03: KISKA DESIGN AGENCY */}
        <section id="kiska" className="mt-24 pt-16 px-8 md:px-10 lg:px-12 border-t-2 border-charcoal/15 scroll-mt-24">
          <div className="mb-12 max-w-3xl space-y-4">
            <p className="text-technical-label text-dynasty">
              03 · Apparel Design Intern · Aug 2022 – Jan 2023
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight uppercase leading-tight text-charcoal">
              KISKA Design Agency
            </h2>
            <p className="text-sm md:text-base text-gray-500 uppercase tracking-wide">
              Anif, Salzburg, Austria · KTM &amp; Multidisciplinary Protective Gear
            </p>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed pt-2">
              Collaborated inside an international studio across road cycling apparel, motorcycle &amp; MTB protective equipment, lifestyle travel wear, and arborist PPE. Contributed technical drawings, multi-fabric zone maps, cross-factory color evaluation, and direct manufacturer prototype negotiation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {KISKA_ITEMS.map((item) => (
              <div key={item.id} className="space-y-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openLightboxById(item.id)}
                  onKeyDown={(e) => e.key === 'Enter' && openLightboxById(item.id)}
                  className={`${item.aspect || 'aspect-[16/10]'} ${
                    item.fit === 'contain' ? 'bg-[#d4d4d4] border border-outline' : 'bg-surface-dim/30'
                  } overflow-hidden cursor-zoom-in group`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    className={`w-full h-full ${
                      item.fit === 'contain' ? 'object-contain p-2' : 'object-cover'
                    } transition-transform duration-700 group-hover:scale-[1.03]`}
                    loading="lazy"
                  />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold tracking-wider uppercase text-charcoal">
                    {item.title}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer
        navTo={navTo}
        showBackToIndex={true}
        className="border-t border-outline shrink-0"
      />

      {/* Lightbox Modal for Full-Res Tech Packs & Photos */}
      <AnimatePresence>
        {expandedIndex !== null && activeMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setExpandedIndex(null)}
            className="fixed inset-0 z-[500] bg-black/95 backdrop-blur-md overflow-hidden cursor-zoom-out select-none flex flex-col items-center justify-center"
          >
            <div className="fixed top-6 left-6 right-6 flex justify-between items-center z-50 pointer-events-none">
              <span className="text-xs font-mono tracking-widest text-white/50 uppercase pointer-events-auto">
                ARCHIVE // [ {(expandedIndex + 1).toString().padStart(2, '0')} / {ALL_LIGHTBOX_ITEMS.length.toString().padStart(2, '0')} ]
              </span>
              <button
                type="button"
                onClick={() => setExpandedIndex(null)}
                className="text-white/70 hover:text-white transition-colors p-2 pointer-events-auto"
              >
                <span className="text-xs font-mono tracking-widest uppercase">Close // Esc</span>
              </button>
            </div>

            <div className="h-full w-full flex items-center justify-center p-4 pt-16">
              <div className="relative w-[95vw] h-[88vh] flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
                <div
                  className="relative flex-grow min-w-0 flex items-center justify-center w-full max-h-[74vh] md:max-h-[84vh]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setExpandedIndex((prev) =>
                        prev === null ? null : (prev - 1 + ALL_LIGHTBOX_ITEMS.length) % ALL_LIGHTBOX_ITEMS.length
                      )
                    }
                    className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 p-3 text-white/75 hover:text-white bg-black/50 hover:bg-black/80 transition-colors"
                  >
                    <ChevronLeft className="w-7 h-7" />
                  </button>

                  <img
                    src={activeMedia.src}
                    alt={activeMedia.alt}
                    onClick={() => setExpandedIndex(null)}
                    className={`max-w-full max-h-[74vh] md:max-h-[84vh] object-contain cursor-zoom-out shadow-2xl ${
                      activeMedia.fit === 'contain' ? 'bg-white' : ''
                    }`}
                  />

                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setExpandedIndex((prev) =>
                        prev === null ? null : (prev + 1) % ALL_LIGHTBOX_ITEMS.length
                      )
                    }
                    className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 p-3 text-white/75 hover:text-white bg-black/50 hover:bg-black/80 transition-colors"
                  >
                    <ChevronRight className="w-7 h-7" />
                  </button>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full md:w-[300px] lg:w-[340px] shrink-0 text-center md:text-left px-4 md:px-0 md:pl-8 select-text border-t border-white/10 md:border-t-0 md:border-l md:border-white/10 pt-4 md:pt-0"
                >
                  <p className="text-[10px] sm:text-xs font-mono text-dynasty tracking-widest uppercase mb-2">
                    {activeMedia.section}
                  </p>
                  <h4 className="text-white text-base sm:text-lg font-bold uppercase tracking-tight mb-2">
                    {activeMedia.title}
                  </h4>
                  <p className="text-white/70 text-xs sm:text-sm leading-relaxed font-light">
                    {activeMedia.caption}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
