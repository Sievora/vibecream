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
      className="relative overflow-x-clip bg-[#eeefe9] pt-3 md:pt-5"
    >
      {/* Compact headline + subcopy + CTA so full 3D jar & branch show cleanly above the fold */}
      <div className="relative z-20 mx-auto max-w-2xl px-6 text-center">
        <h1 className="font-display text-[clamp(1.85rem,3.4vw,2.9rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#141512] text-balance">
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
          className="animate-word-reveal mx-auto mt-2.5 max-w-[460px] text-[13.5px] leading-[1.5] text-[#3a3d36] md:text-[14px]"
        >
          A slow-absorbing cream built from sandalwood extract, vetiver root,
          and cold-pressed moss oil. Applies rich, settles light. Use after
          bathing on damp skin.
        </p>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onOpenCollections}
            style={{animationDelay: '520ms'}}
            className="animate-cta-expand inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#256b1c] px-7 py-2 text-[13px] font-medium tracking-[-0.005em] text-white shadow-[0_8px_22px_rgba(37,107,28,0.2)] whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c5415] hover:shadow-[0_12px_28px_rgba(37,107,28,0.26)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
          >
            See Collections
          </button>
        </div>
      </div>

      {/* Exact aspect-locked wide mossy branch plate — full 3D jar hovers cleanly above */}
      <div
        style={{animationDelay: '160ms'}}
        className="animate-hero-lift relative mt-1 w-full md:mt-0"
      >
        <div className="relative mx-auto aspect-[1376/524] max-w-[1060px] overflow-hidden">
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
            className="pointer-events-none absolute left-1/2 top-[46.5%] aspect-[2/1.36] w-[22%] -translate-x-1/2 -translate-y-full"
          />

          {/* Seamless edge fades matching #eeefe9 canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#eeefe9] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#eeefe9] to-transparent md:w-16"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#eeefe9] to-transparent md:w-16"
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
