import {ASSETS} from '../data/thornfield';
import {SafeImage} from './SafeImage';

interface HeroSectionProps {
  onOpenCollections: () => void;
}

const LINE_ONE = ['The', 'skin', 'remembers'];
const LINE_TWO = ['what', 'the', 'body', 'forgets.'];

export function HeroSection({onOpenCollections}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-x-clip bg-[#eeefe9] pt-5 sm:pt-7 lg:pt-5"
    >
      {/* Responsive headline + subcopy + CTA proportioned for mobile, tablet, and desktop */}
      <div className="relative z-20 mx-auto max-w-2xl px-5 text-center sm:px-8">
        <h1 className="font-display text-[clamp(1.75rem,8vw,2.35rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#141512] text-balance sm:text-[2.55rem] md:text-[2.85rem] lg:text-[2.95rem]">
          <span className="block">
            {LINE_ONE.map((word, idx) => (
              <span
                key={word}
                style={{animationDelay: `${idx * 70}ms`}}
                className="animate-word-reveal mr-[0.22em] inline-block last:mr-0"
              >
                {word}
              </span>
            ))}
          </span>
          <span className="block">
            {LINE_TWO.map((word, idx) => (
              <span
                key={word}
                style={{animationDelay: `${200 + idx * 75}ms`}}
                className="animate-word-reveal mr-[0.22em] inline-block last:mr-0"
              >
                {word}
              </span>
            ))}
          </span>
        </h1>

        <p
          style={{animationDelay: '420ms'}}
          className="animate-word-reveal mx-auto mt-3 max-w-[330px] text-[14px] leading-[1.52] text-[#3a3d36] sm:mt-3.5 sm:max-w-[460px] sm:text-[15px] md:max-w-[520px] md:text-[15.5px] lg:mt-2.5 lg:max-w-[470px] lg:text-[14px]"
        >
          A slow-absorbing cream built from sandalwood extract, vetiver root,
          and cold-pressed moss oil. Applies rich, settles light. Use after
          bathing on damp skin.
        </p>

        <div className="mt-5 flex justify-center lg:mt-4">
          <button
            type="button"
            onClick={onOpenCollections}
            style={{animationDelay: '520ms'}}
            className="animate-cta-expand inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#256b1c] px-7 py-2.5 text-[14px] font-medium tracking-[-0.005em] text-white shadow-[0_8px_22px_rgba(37,107,28,0.2)] whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c5415] hover:shadow-[0_12px_28px_rgba(37,107,28,0.26)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c] sm:px-8 lg:min-h-[40px] lg:px-7 lg:py-2 lg:text-[13px]"
          >
            See Collections
          </button>
        </div>
      </div>

      {/* Full-bleed edge-to-edge mossy branch plate spanning from viewport start to end */}
      <div
        style={{animationDelay: '160ms'}}
        className="animate-hero-lift relative mt-4 w-full sm:mt-3 lg:mt-0"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] md:aspect-[1.9/1] lg:aspect-[1376/524]">
          <SafeImage
            src={ASSETS.stageHeroWide}
            alt="Dark gnarled woodland tree branch carpeted in lush green moss, fern tips, and delicate white wildflowers"
            fallbackLabel=""
            className="h-full w-full object-cover object-center"
          />

          {/* Pixel-verified 3D Jar Landing Anchor (bottom edge = glass base line) */}
          <div
            data-jar-anchor="hero"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[46.5%] aspect-[2/1.36] w-[43%] -translate-x-1/2 -translate-y-full sm:w-[36%] md:w-[30.5%] lg:w-[22%]"
          />

          {/* Subtle top & bottom blends only so the branch reaches both viewport edges cleanly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#eeefe9] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#eeefe9]/85 to-transparent"
          />
        </div>
      </div>
    </section>
  );
}
