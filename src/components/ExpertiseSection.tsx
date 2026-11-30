import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { EXPERTISE_ITEMS, type ExpertiseItem } from '../data/siteData';
import {
  EDITORIAL_EASE,
  MaskedLine,
  Reveal,
  SPRING_SCROLL,
} from './MotionPrimitives';

const MOBILE_DECK_SPRING = {
  stiffness: 95,
  damping: 26,
  mass: 0.7,
  restDelta: 0.0004,
} as const;

function ExpertiseIcon({ type }: { type: ExpertiseItem['icon'] }) {
  const commonProps = {
    viewBox: '0 0 28 28',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className:
      'w-6 h-6 text-[#d4b065] transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-0.5',
    'aria-hidden': true,
  };

  switch (type) {
    case 'agricultural':
      return (
        <svg {...commonProps}>
          <path d="M4 20l6-9 4.5 6 3.5-4.5L24 20H4z" />
          <path d="M8.5 14l2.5 2.5" />
        </svg>
      );
    case 'farmhouse':
      return (
        <svg {...commonProps}>
          <path d="M5 13l9-7 9 7" />
          <path d="M7.5 11.5V22h13V11.5" />
          <path d="M12 22v-5.5a2 2 0 0 1 4 0V22" />
        </svg>
      );
    case 'plots':
      return (
        <svg {...commonProps}>
          <rect x="5" y="5" width="18" height="18" />
          <path d="M14 5v18M5 14h18" />
        </svg>
      );
    case 'development':
      return (
        <svg {...commonProps}>
          <path d="M5 22V11.5L14 6l9 5.5V22H5z" />
          <path d="M10 22v-7h8v7" />
          <path d="M10 18h8" />
        </svg>
      );
  }
}

/**
 * Mobile 3D Sticky Card Deck Layer:
 * Each card enters from below in 3D perspective (rotateX + scale + y),
 * locks cleanly in view, then pitches back & recedes as the next card rises over it.
 */
function Mobile3DCard({
  item,
  index,
  total,
  progress,
}: {
  item: ExpertiseItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const seg = 1 / total;
  const enterStart = Math.max(0, (index - 0.85) * seg);
  const enterEnd = Math.min(1, index * seg + seg * 0.15);
  const exitStart = Math.min(1, (index + 0.65) * seg);
  const exitEnd = Math.min(1, (index + 1.25) * seg);

  const y = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? ['0%', '-4%', '-14%']
      : index === total - 1
        ? ['95%', '0%', '0%']
        : ['95%', '0%', '-4%', '-14%'],
  );

  const scale = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? [1, 0.94, 0.86]
      : index === total - 1
        ? [0.92, 1, 1]
        : [0.92, 1, 0.94, 0.86],
  );

  const rotateX = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? [0, -5, -12]
      : index === total - 1
        ? [14, 0, 0]
        : [14, 0, -5, -12],
  );

  const opacity = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, Math.min(1, enterStart + 0.08), enterEnd, 1]
        : [enterStart, Math.min(1, enterStart + 0.08), exitStart, exitEnd],
    index === 0
      ? [1, 0.45, 0]
      : index === total - 1
        ? [0, 1, 1, 1]
        : [0, 1, 0.45, 0],
  );

  return (
    <motion.article
      style={{
        y,
        scale,
        rotateX,
        opacity,
        zIndex: index + 1,
        transformOrigin: 'center bottom',
      }}
      className="absolute inset-0 bg-[#173a2d] border border-white/18 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)] flex flex-col justify-between overflow-hidden will-change-transform"
    >
      <div className="relative aspect-[16/9.5] overflow-hidden bg-[#102b21] border-b border-white/12 shrink-0">
        <img
          src={item.image}
          alt={item.imageAlt}
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#173a2d]/85 via-[#173a2d]/20 to-transparent"
        />
        <span className="absolute top-3.5 right-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#d4b065] bg-[#173a2d]/85 backdrop-blur-sm px-2.5 py-1 border border-[#d4b065]/40">
          {item.number}
        </span>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <ExpertiseIcon type={item.icon} />
          <span className="h-[1px] flex-1 ml-4 bg-[#d4b065]/35" />
        </div>

        <div className="mt-4">
          <h3 className="font-serif font-normal text-[24px] leading-[1.2] text-white">
            {item.title}
          </h3>
          <p className="mt-2.5 text-[13.5px] leading-[1.62] text-white/78">
            {item.description}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Desktop 3D Sequential Depth Card:
 * Sweeps forward sequentially from angled 3D perspective as the user scrolls
 * through the sticky viewport, then stays crisp for hover exploration.
 */
function Desktop3DCard({
  item,
  index,
  total,
  progress,
}: {
  item: ExpertiseItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * 0.58;
  const end = Math.min(0.88, start + 0.34);

  const opacity = useTransform(progress, [start, end], [0.28, 1]);
  const y = useTransform(progress, [start, end], [46, 0]);
  const scale = useTransform(progress, [start, end], [0.92, 1]);
  const rotateX = useTransform(progress, [start, end], [14, 0]);
  const rotateY = useTransform(
    progress,
    [start, end],
    [index < 2 ? -7 : 7, 0],
  );

  return (
    <motion.article
      style={{
        opacity,
        y,
        scale,
        rotateX,
        rotateY,
        transformOrigin: 'center center',
      }}
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className="relative flex flex-col justify-between group transition-colors duration-400 ease-out hover:bg-white/[0.06] will-change-transform"
    >
      {/* Top gold hairline sweep */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[2px] bg-[#d4b065] scale-x-0 origin-left transition-transform duration-500 ease-out group-hover:scale-x-100 z-10"
      />

      {/* Authentic regional photo preview */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#102b21] border-b border-white/12">
        <img
          src={item.image}
          alt={item.imageAlt}
          loading="lazy"
          className="w-full h-full object-cover opacity-88 transition-all duration-700 ease-out will-change-transform group-hover:opacity-100 group-hover:scale-[1.07]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#173a2d]/80 via-[#173a2d]/20 to-transparent"
        />
        <span className="absolute top-3.5 right-4 text-[11px] font-semibold tracking-[0.16em] text-white/85 bg-[#173a2d]/75 backdrop-blur-sm px-2.5 py-1 border border-white/15 transition-colors duration-300 group-hover:text-[#d4b065] group-hover:border-[#d4b065]/50">
          {item.number}
        </span>
      </div>

      <div className="p-7 xl:p-8 flex-1 flex flex-col justify-between">
        <div className="mb-6">
          <ExpertiseIcon type={item.icon} />
        </div>

        <div>
          <h3 className="font-serif font-normal text-[23px] leading-[1.25] text-white transition-transform duration-300 ease-out group-hover:translate-x-1">
            {item.title}
          </h3>
          <p className="mt-3 text-[13.5px] leading-[1.68] text-white/72 transition-colors duration-300 group-hover:text-white/90">
            {item.description}
          </p>
        </div>
      </div>

      {/* Bottom subtle gold accent */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-7 right-7 h-[1px] bg-[#d4b065]/45 scale-x-0 origin-center transition-transform duration-500 ease-out group-hover:scale-x-100"
      />
    </motion.article>
  );
}

export function ExpertiseSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const mobileProgress = useSpring(scrollYProgress, MOBILE_DECK_SPRING);

  const { scrollYProgress: desktopRawProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'end 0.92'],
  });
  const desktopProgress = useSpring(desktopRawProgress, SPRING_SCROLL);

  const mobileBarScaleX = useTransform(mobileProgress, [0, 1], [0.08, 1]);

  return (
    <section
      id="expertise"
      aria-labelledby="expertise-heading"
      ref={sectionRef}
      className="relative h-[320svh] lg:h-[200svh] bg-[#173a2d] text-white overflow-x-clip"
    >
      <div className="sticky top-0 h-[100svh] flex flex-col justify-center pt-20 pb-8 lg:py-24 overflow-hidden">
        <div className="max-w-[1320px] w-full mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 sm:mb-8 lg:mb-12">
            <div>
              <Reveal y={14}>
                <p className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.26em] text-[#d4b065] uppercase">
                  WHAT WE DO
                </p>
              </Reveal>
              <h2
                id="expertise-heading"
                className="font-serif font-normal text-[34px] sm:text-[42px] md:text-[52px] leading-[1.08] text-white mt-2 sm:mt-3"
              >
                <MaskedLine delay={0.08}>Our expertise</MaskedLine>
              </h2>
            </div>

            <Reveal delay={0.14} y={16} className="max-w-[300px]">
              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.6] text-white/70">
                A considered portfolio across the full land and real estate
                lifecycle.
              </p>
            </Reveal>
          </div>

          {/* Mobile & Tablet (< lg): True 3D Sticky Scroll Card Deck */}
          <div className="lg:hidden">
            <div
              style={{ perspective: '1200px' }}
              className="relative h-[415px] sm:h-[445px] w-full max-w-[440px] mx-auto"
            >
              {EXPERTISE_ITEMS.map((item, idx) => (
                <Mobile3DCard
                  key={item.number}
                  item={item}
                  index={idx}
                  total={EXPERTISE_ITEMS.length}
                  progress={mobileProgress}
                />
              ))}
            </div>

            {/* Clean thin gold scroll rail */}
            <div className="mt-5 max-w-[440px] mx-auto relative h-[2px] bg-white/15">
              <motion.div
                style={{ scaleX: mobileBarScaleX }}
                className="absolute inset-0 bg-[#d4b065] origin-left"
              />
            </div>
          </div>

          {/* Desktop (>= lg): 4-Column 3D Perspective Sequential Depth Grid */}
          <div
            style={{ perspective: '1400px' }}
            className="hidden lg:grid grid-cols-4 border border-white/15 divide-x divide-white/15"
          >
            {EXPERTISE_ITEMS.map((item, idx) => (
              <Desktop3DCard
                key={item.number}
                item={item}
                index={idx}
                total={EXPERTISE_ITEMS.length}
                progress={desktopProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
