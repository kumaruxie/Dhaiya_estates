import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { WHY_DAHIYA_DATA, type WhySceneImage } from '../data/siteData';
import {
  EDITORIAL_EASE,
  HairlineRule,
  MaskedLine,
  Reveal,
  SPRING_SCROLL,
} from './MotionPrimitives';

function WhySceneLayer({
  scene,
  index,
  total,
  progress,
}: {
  scene: WhySceneImage;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const step = 1 / total;
  const center = index * step + step * 0.5;
  const enterStart = Math.max(0, center - step * 0.72);
  const enterEnd = Math.max(0, center - step * 0.18);
  const exitStart = Math.min(1, center + step * 0.18);
  const exitEnd = Math.min(1, center + step * 0.72);

  const opacity = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? [1, 1, 0]
      : index === total - 1
        ? [0, 1, 1]
        : [0, 1, 1, 0],
  );

  const scale = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? [1.0, 1.05, 1.1]
      : index === total - 1
        ? [0.94, 1.0, 1.05]
        : [0.94, 1.0, 1.05, 1.1],
  );

  return (
    <motion.div
      style={{ opacity, scale }}
      className="absolute inset-0 will-change-transform"
    >
      <img
        src={scene.src}
        alt={scene.alt}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    </motion.div>
  );
}

export function WhyDahiyaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scenes = WHY_DAHIYA_DATA.scenes;
  const [activePillar, setActivePillar] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, SPRING_SCROLL);

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const idx = Math.min(
      scenes.length - 1,
      Math.max(0, Math.floor(v * scenes.length)),
    );
    if (idx !== activePillar) {
      setActivePillar(idx);
    }
  });

  const activeScene = scenes[activePillar];
  const currentPillar = WHY_DAHIYA_DATA.pillars[activePillar];

  const jumpToPillar = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const totalScrollable = el.offsetHeight - window.innerHeight;
    if (totalScrollable <= 0) {
      setActivePillar(idx);
      return;
    }
    const targetTop =
      el.offsetTop + totalScrollable * ((idx + 0.35) / scenes.length);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  return (
    <section
      aria-labelledby="why-heading"
      ref={sectionRef}
      className="relative h-[240svh] lg:h-[220svh] bg-[#ebe4d6] overflow-x-clip"
    >
      {/* Sticky on BOTH mobile and desktop */}
      <div className="sticky top-0 h-[100svh] grid grid-cols-1 lg:grid-cols-2 grid-rows-[42svh_1fr] lg:grid-rows-1 items-stretch overflow-hidden">
        {/* Left/Top: Scroll-crossfading 3D depth architectural scene + frosted overlay card */}
        <div
          style={{ perspective: '1200px' }}
          className="relative h-full overflow-hidden bg-[#173a2d]"
        >
          {scenes.map((scene, idx) => (
            <WhySceneLayer
              key={scene.src}
              scene={scene}
              index={idx}
              total={scenes.length}
              progress={smoothProgress}
            />
          ))}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#102b21]/60 via-transparent to-transparent pointer-events-none"
          />

          <div className="absolute bottom-4 left-4 sm:bottom-7 sm:left-7 z-10 bg-[#173a2d]/86 backdrop-blur-md border border-white/15 px-5 py-4 sm:px-7 sm:py-6 max-w-[290px] sm:max-w-[330px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScene.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
              >
                <p className="font-serif font-normal text-[20px] sm:text-[24px] leading-[1.22] text-white">
                  {activeScene.title}
                </p>
                <p className="mt-1.5 text-[9.5px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase text-[#d4b065]">
                  {activeScene.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right/Bottom: Warm sand background with scroll-synced pillar focus */}
        <div className="bg-[#ebe4d6] px-6 sm:px-12 lg:px-16 xl:px-20 py-6 sm:py-10 lg:py-24 flex flex-col justify-center overflow-hidden">
          <div className="max-w-[540px] w-full">
            <Reveal y={14}>
              <p className="section-label">{WHY_DAHIYA_DATA.eyebrow}</p>
            </Reveal>

            <h2
              id="why-heading"
              className="font-serif font-normal text-[32px] sm:text-[42px] md:text-[54px] leading-[1.08] text-[#173a2d] mt-2 sm:mt-4"
            >
              <MaskedLine delay={0.06}>
                {WHY_DAHIYA_DATA.headingLine1}
              </MaskedLine>
              <MaskedLine delay={0.16}>
                {WHY_DAHIYA_DATA.headingLine2}
              </MaskedLine>
            </h2>

            {/* Mobile: Single-focus active pillar so mobile stays crisp inside 100svh */}
            <div className="lg:hidden mt-6">
              <div className="border-t border-[#173a2d]/15 pt-5 min-h-[120px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPillar.number}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    className="flex items-start gap-5"
                  >
                    <span className="font-serif text-[18px] text-[#173a2d] font-semibold tabular-nums">
                      {currentPillar.number}
                    </span>
                    <div>
                      <h3 className="text-[17px] font-semibold text-[#173a2d]">
                        {currentPillar.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-[1.6] text-[#173a2d]/78">
                        {currentPillar.description}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Desktop: Full 3-pillar list with active scroll highlight */}
            <div className="hidden lg:block mt-12">
              {WHY_DAHIYA_DATA.pillars.map((pillar, idx) => {
                const isActive = idx === activePillar;
                return (
                  <div key={pillar.number}>
                    <HairlineRule
                      delay={0.1 + idx * 0.08}
                      className="h-[1px] w-full bg-[#173a2d]/14"
                    />
                    <motion.div
                      animate={{
                        opacity: isActive ? 1 : 0.35,
                        x: isActive ? 8 : 0,
                      }}
                      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      onClick={() => jumpToPillar(idx)}
                      className="py-7 flex items-start gap-7 cursor-pointer"
                    >
                      <span
                        className={`font-serif text-[16px] pt-0.5 tabular-nums transition-colors duration-300 ${
                          isActive
                            ? 'text-[#173a2d] font-semibold'
                            : 'text-[#937b50]'
                        }`}
                      >
                        {pillar.number}
                      </span>
                      <div>
                        <h3 className="text-[16px] font-semibold text-[#173a2d] leading-snug">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-[14px] leading-[1.65] text-[#173a2d]/76">
                          {pillar.description}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
