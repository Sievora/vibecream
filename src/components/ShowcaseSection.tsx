import {ASSETS} from '../data/thornfield';
import {SafeImage} from './SafeImage';

interface ShowcaseSectionProps {
  onOpenCollections: () => void;
}

export function ShowcaseSection({onOpenCollections}: ShowcaseSectionProps) {
  return (
    <section
      id="journal"
      className="relative overflow-x-clip bg-[#eeefe9] py-16 md:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1160px] px-6 text-center md:px-10">
        <h2 className="relative z-20 mx-auto max-w-[760px] font-display text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#141512] text-balance">
          Formulated from what the earth takes years to make.
        </h2>

        <p className="relative z-20 mx-auto mt-5 max-w-[460px] text-[15px] leading-[1.55] text-[#3a3d36] md:text-[16px]">
          Three botanicals sourced from the places they grow best, combined into
          one formula your skin absorbs completely.
        </p>

        {/* Real photographed cupped hand over mossy wildflower mound */}
        <div className="relative mx-auto mt-8 aspect-[1376/768] w-full max-w-[960px] overflow-hidden md:mt-10">
          <SafeImage
            src={ASSETS.stageHandEmpty}
            alt="Real human hand softly cupped upward over a circular mound of green woodland moss dotted with delicate white wildflowers"
            fallbackLabel=""
            loading="eager"
            className="h-full w-full object-cover object-center brightness-[1.03] contrast-[1.03]"
          />

          {/* Pixel-verified 3D Jar Landing Anchor (bottom edge = exact palm hollow contact line) */}
          <div
            data-jar-anchor="hand"
            aria-hidden="true"
            className="pointer-events-none absolute left-[54%] top-[53%] aspect-[2/1.36] w-[18.5%] -translate-x-1/2 -translate-y-full"
          />

          {/* Seamless alabaster edge fades matching #eeefe9 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#eeefe9] via-[#eeefe9]/50 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#eeefe9] via-[#eeefe9]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#eeefe9] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#eeefe9] via-[#eeefe9]/75 to-transparent md:w-44"
          />
        </div>

        <div className="relative z-20 mt-8 md:mt-10">
          <button
            type="button"
            onClick={onOpenCollections}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#256b1c] px-8 py-2.5 text-[13.5px] font-medium text-white shadow-[0_8px_22px_rgba(37,107,28,0.2)] whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c5415] hover:shadow-[0_12px_28px_rgba(37,107,28,0.26)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
          >
            See Collections
          </button>
        </div>
      </div>
    </section>
  );
}
