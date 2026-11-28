import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SCOPE_ITEMS } from '../data/siteData';
import {
  EDITORIAL_EASE,
  HairlineRule,
  MaskedLine,
  Reveal,
  SPRING_SCROLL,
} from './MotionPrimitives';

const SCOPE_STEP_THEMES = [
  {
    tone: 'green' as const,
    label: 'STEP 01 — ACQUISITION',
    image: './images/rajasthan-farmland.jpg',
  },
  {
    tone: 'gold' as const,
    label: 'STEP 02 — DEMARCATION',
    image: './images/aravalli-alwar.jpg',
  },
  {
    tone: 'green' as const,
    label: 'STEP 03 — INFRASTRUCTURE',
    image: './images/bhangarh-fort.jpg',
  },
  {
    tone: 'gold' as const,
    label: 'STEP 04 — DELIVERY & ADVISORY',
    image: './images/moosi-chhatri.jpg',
  },
];

export function ScopeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, SPRING_SCROLL);

  // Automatically step 01 -> 02 -> 03 -> 04 on scroll (works on both mobile & desktop)
  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const idx = Math.min(
      SCOPE_ITEMS.length - 1,
      Math.max(0, Math.floor(v * SCOPE_ITEMS.length)),
    );
    if (idx !== activeStep) {
      setActiveStep(idx);
    }
  });

  const railScaleX = useTransform(smoothProgress, [0, 1], [0.08, 1]);

  const currentItem = SCOPE_ITEMS[activeStep];
  const theme = SCOPE_STEP_THEMES[activeStep];
  const isGreen = theme.tone === 'green';

  return (
    <section
      aria-labelledby="scope-heading"
      ref={sectionRef}
      className="relative h-[260svh] bg-[#f5f1e8] border-b border-[#173a2d]/10 overflow-x-clip"
    >
      <div className="sticky top-0 h-[100svh] flex flex-col justify-center pt-20 pb-8 md:py-24 overflow-hidden">
        <div className="max-w-[1320px] w-full mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <Reveal y={14}>
                <p className="section-label">OUR SCOPE</p>
              </Reveal>
              <h2
                id="scope-heading"
                className="font-serif font-normal text-[34px] sm:text-[44px] md:text-[54px] leading-[1.08] text-[#173a2d] mt-3"
              >
                <MaskedLine delay={0.06}>From raw land</MaskedLine>
                <MaskedLine delay={0.16}>to real value.</MaskedLine>
              </h2>
              <Reveal delay={0.2} y={14}>
                <p className="mt-4 md:mt-6 text-[14px] sm:text-[15px] leading-[1.68] text-[#173a2d]/70 max-w-[360px]">
                  Every stage from acquisition and plotting to internal
                  infrastructure and final handover unfolds one focused step at
                  a time as you scroll.
                </p>
              </Reveal>
            </div>

            {/* Single-focus animated stage: ONLY the active item is visible */}
            <div className="lg:col-span-7">
              <div className="relative min-h-[220px] sm:min-h-[260px] md:min-h-[280px] border border-[#173a2d]/15 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep}
                    initial={{ opacity: 0, y: 26, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -24, scale: 1.02 }}
                    transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                    className={`relative w-full h-full min-h-[220px] sm:min-h-[260px] md:min-h-[280px] p-7 sm:p-10 md:p-12 flex flex-col justify-between overflow-hidden ${
                      isGreen ? 'bg-[#173a2d]' : 'bg-[#d4b065]'
                    }`}
                  >
                    {/* Shaded green / gold regional photograph */}
                    <motion.img
                      src={theme.image}
                      alt=""
                      aria-hidden="true"
                      initial={{ scale: 1.08 }}
                      animate={{ scale: 1.01 }}
                      transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
                      className={`absolute inset-0 w-full h-full object-cover object-center ${
                        isGreen ? 'opacity-80' : 'opacity-75'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background: isGreen
                          ? 'linear-gradient(100deg, rgba(23,58,45,0.88) 0%, rgba(23,58,45,0.58) 55%, rgba(23,58,45,0.22) 100%)'
                          : 'linear-gradient(100deg, rgba(212,176,101,0.92) 0%, rgba(212,176,101,0.62) 55%, rgba(212,176,101,0.24) 100%)',
                      }}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <span
                        className={`text-[10.5px] font-bold tracking-[0.24em] uppercase ${
                          isGreen ? 'text-[#d4b065]' : 'text-[#173a2d]/80'
                        }`}
                      >
                        {theme.label}
                      </span>
                      <span
                        className={`font-serif text-[22px] sm:text-[26px] tabular-nums ${
                          isGreen ? 'text-[#d4b065]' : 'text-[#173a2d]'
                        }`}
                      >
                        0{activeStep + 1}
                      </span>
                    </div>

                    <p
                      className={`relative z-10 font-serif font-normal text-[26px] sm:text-[32px] md:text-[36px] leading-[1.2] max-w-[560px] mt-8 ${
                        isGreen ? 'text-[#f5f1e8]' : 'text-[#173a2d]'
                      }`}
                    >
                      {currentItem}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Minimal thin gold scroll progress hairline */}
              <div className="mt-5 relative w-full h-[2px] bg-[#173a2d]/12">
                <motion.div
                  style={{ scaleX: railScaleX }}
                  className="absolute inset-0 bg-[#d4b065] origin-left"
                />
              </div>
            </div>
          </div>

          <HairlineRule
            delay={0.2}
            className="h-[1px] w-full bg-[#173a2d]/10 mt-8 md:mt-12 mb-4"
          />

          <p className="text-[11.5px] sm:text-[12px] leading-[1.55] text-[#173a2d]/55">
            All activities are undertaken subject to applicable laws, statutory
            approvals and due diligence.
          </p>
        </div>
      </div>
    </section>
  );
}
