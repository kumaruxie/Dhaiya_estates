import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { HERITAGE_DATA, type HeritageFrame } from '../data/siteData';
import { EDITORIAL_EASE } from './MotionPrimitives';

const CINEMA_SPRING = {
  stiffness: 62,
  damping: 24,
  mass: 1.05,
  restDelta: 0.0004,
} as const;

function FullBleedFrameLayer({
  frame,
  index,
  total,
  progress,
  hoveredIndex,
}: {
  frame: HeritageFrame;
  index: number;
  total: number;
  progress: MotionValue<number>;
  hoveredIndex: number | null;
}) {
  const step = 1 / total;
  const center = index * step + step * 0.5;
  const enterStart = Math.max(0, center - step * 0.8);
  const enterEnd = Math.max(0, center - step * 0.22);
  const exitStart = Math.min(1, center + step * 0.22);
  const exitEnd = Math.min(1, center + step * 0.8);

  const scrollOpacity = useTransform(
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
      ? [1.02, 1.07, 1.13]
      : index === total - 1
        ? [1.1, 1.02, 1.06]
        : [1.1, 1.02, 1.07, 1.13],
  );

  const x = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? ['0%', '-1.2%', '-3.5%']
      : index === total - 1
        ? ['3.5%', '0%', '-1%']
        : ['3.5%', '0%', '-1.2%', '-3.5%'],
  );

  const rotateY = useTransform(
    progress,
    index === 0
      ? [0, exitStart, exitEnd]
      : index === total - 1
        ? [enterStart, enterEnd, 1]
        : [enterStart, enterEnd, exitStart, exitEnd],
    index === 0
      ? [0, -0.8, -2.5]
      : index === total - 1
        ? [2.5, 0, -0.6]
        : [2.5, 0, -0.8, -2.5],
  );

  const isHoverPreview = hoveredIndex === index;
  const isOtherHovered = hoveredIndex !== null && hoveredIndex !== index;

  return (
    <motion.div
      style={
        hoveredIndex === null
          ? {
              opacity: scrollOpacity,
              scale,
              x,
              rotateY,
              transformOrigin: 'center center',
            }
          : {
              transformOrigin: 'center center',
            }
      }
      animate={
        hoveredIndex !== null
          ? {
              opacity: isHoverPreview ? 1 : 0,
              scale: isHoverPreview ? 1.03 : 1.08,
              x: isHoverPreview ? '0%' : isOtherHovered ? '-2.5%' : '0%',
            }
          : undefined
      }
      transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
      className="absolute inset-0 will-change-transform"
    >
      <img
        src={frame.src}
        alt={frame.alt}
        className="w-full h-full object-cover object-center"
      />
    </motion.div>
  );
}

export function HeritageSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frames = HERITAGE_DATA.frames;
  const [scrollIndex, setScrollIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, CINEMA_SPRING);

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const idx = Math.min(
      frames.length - 1,
      Math.max(0, Math.floor(v * frames.length)),
    );
    if (idx !== scrollIndex) {
      setScrollIndex(idx);
    }
  });

  // Gentle full-viewport 3D pointer parallax on mouse move
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const panX = useSpring(useTransform(mouseX, [-0.5, 0.5], [14, -14]), {
    stiffness: 90,
    damping: 26,
  });
  const panY = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 90,
    damping: 26,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredIndex(null);
  };

  const jumpToFrame = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const totalScrollable = el.offsetHeight - window.innerHeight;
    const targetProgress = (idx + 0.35) / frames.length;
    const targetTop = el.offsetTop + totalScrollable * targetProgress;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const activeIndex = hoveredIndex ?? scrollIndex;
  const activeFrame = frames[activeIndex];
  const progressBarScaleY = useTransform(smoothProgress, [0, 1], [0.06, 1]);

  return (
    <section
      aria-labelledby="heritage-heading"
      ref={sectionRef}
      className="relative h-[360svh] bg-[#173a2d] text-white overflow-x-clip"
    >
      {/* Full-Bleed Sticky 100svh 3D Cinema Stage */}
      <div
        style={{ perspective: '1600px' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="sticky top-0 h-[100svh] w-full flex items-end md:items-center overflow-hidden bg-[#173a2d]"
      >
        {/* Full-screen sliding & cross-dissolving image layers with subtle pointer pan */}
        <motion.div
          style={{ x: panX, y: panY }}
          className="absolute inset-[-24px] will-change-transform"
        >
          {frames.map((frame, idx) => (
            <FullBleedFrameLayer
              key={frame.number}
              frame={frame}
              index={idx}
              total={frames.length}
              progress={smoothProgress}
              hoveredIndex={hoveredIndex}
            />
          ))}
        </motion.div>

        {/* Rich directional editorial dark green vignette so full-screen photos & text pair cleanly */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(95deg, rgba(13, 36, 27, 0.90) 0%, rgba(16, 44, 33, 0.72) 40%, rgba(16, 44, 33, 0.24) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(13, 36, 27, 0.45) 0%, rgba(13, 36, 27, 0) 28%, rgba(13, 36, 27, 0.65) 100%)',
          }}
        />

        {/* Editorial Content Overlay */}
        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-6 md:px-12 pt-24 pb-10 md:py-20 flex flex-col justify-end md:justify-center">
          <div className="max-w-[540px]">
            <p className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.26em] text-[#d4b065] uppercase">
              {HERITAGE_DATA.eyebrow}
            </p>
            <h2
              id="heritage-heading"
              className="font-serif font-normal text-[34px] sm:text-[48px] md:text-[56px] leading-[1.06] text-white mt-2.5 sm:mt-3"
            >
              {HERITAGE_DATA.headingLine1}{' '}
              <span className="text-[#d4b065]">{HERITAGE_DATA.headingLine2}</span>
            </h2>

            {/* Active Chapter Narrative */}
            <div className="mt-5 sm:mt-7 min-h-[108px] sm:min-h-[120px] border-l border-[#d4b065]/55 pl-4 sm:pl-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFrame.number}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                >
                  <p className="text-[10px] sm:text-[10.5px] font-bold tracking-[0.22em] text-[#d4b065] uppercase">
                    {activeFrame.number} — {activeFrame.tag}
                  </p>
                  <h3 className="font-serif font-normal text-[22px] sm:text-[29px] text-white mt-1">
                    {activeFrame.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] sm:text-[14.5px] leading-[1.6] sm:leading-[1.68] text-white/84">
                    {activeFrame.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive Chapter List (hover previews smoothly, click jumps) */}
            <div className="mt-6 sm:mt-8 flex items-stretch gap-5">
              <div className="relative w-[2px] bg-white/20 shrink-0 hidden sm:block">
                <motion.div
                  style={{ scaleY: progressBarScaleY }}
                  className="absolute inset-0 bg-[#d4b065] origin-top"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 w-full">
                {frames.map((frame, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={frame.number}
                      type="button"
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={() => jumpToFrame(idx)}
                      className={`text-left flex items-center gap-3 py-1 transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'text-white translate-x-1.5'
                          : 'text-white/55 hover:text-white/90'
                      }`}
                    >
                      <span
                        className={`text-[10.5px] font-bold tracking-[0.18em] ${
                          isActive ? 'text-[#d4b065]' : ''
                        }`}
                      >
                        {frame.number}
                      </span>
                      <span className="text-[13px] font-medium truncate">
                        {frame.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
