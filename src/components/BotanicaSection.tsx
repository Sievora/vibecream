import {ArrowRight} from 'lucide-react';
import {ASSETS} from '../data/thornfield';
import {SafeImage} from './SafeImage';

interface BotanicaSectionProps {
  onOpenCollections: () => void;
  onInspectFormula: () => void;
}

export function BotanicaSection({
  onOpenCollections,
  onInspectFormula,
}: BotanicaSectionProps) {
  return (
    <section
      id="about"
      className="relative overflow-x-clip bg-[#eeefe9] py-16 md:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <p className="mb-10 text-[14px] font-medium tracking-[-0.01em] text-[#2a2c27] md:mb-14">
          Botanica
        </p>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left editorial headline + CTA */}
          <div className="relative z-20 lg:col-span-4 lg:pr-6">
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#141512] text-balance">
              Slow-grown.
              <br />
              Applied daily.
            </h2>

            <p className="mt-5 max-w-[290px] text-[15.5px] leading-[1.52] text-[#3a3d36]">
              Body care made from what takes years to form.
            </p>

            <div className="mt-7">
              <button
                type="button"
                onClick={onOpenCollections}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#256b1c] px-7 py-2.5 text-[13.5px] font-medium text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c5415] hover:shadow-[0_10px_24px_rgba(37,107,28,0.2)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
              >
                See Collections
              </button>
            </div>
          </div>

          {/* Right real photographed limestone slab stage with pixel-verified landing anchor */}
          <div className="relative lg:col-span-8 lg:-mr-6">
            <div className="group relative mx-auto aspect-[1200/896] w-full max-w-[820px] overflow-hidden">
              <SafeImage
                src={ASSETS.stageBotanicaEmpty}
                alt="Real rough-cut limestone slab holding sandalwood bark, fresh green woodland moss, and three glistening golden jojoba droplets"
                fallbackLabel=""
                loading="eager"
                className="h-full w-full object-cover object-center brightness-[1.11] contrast-[1.05] saturate-[1.05]"
              />

              {/* Pixel-verified 3D Jar Landing Anchor (bottom edge = exact stone contact line) */}
              <div
                data-jar-anchor="botanica"
                aria-hidden="true"
                className="pointer-events-none absolute left-[68.5%] top-[67.5%] aspect-[2/1.36] w-[26.5%] -translate-x-1/2 -translate-y-full"
              />

              {/* Seamless alabaster edge blends matching #eeefe9 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#eeefe9] via-[#eeefe9]/80 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#eeefe9] via-[#eeefe9]/70 to-transparent md:w-44"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#eeefe9] via-[#eeefe9]/40 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#eeefe9] via-[#eeefe9]/50 to-transparent"
              />

              {/* Signature dark-pine circular arrow affordance */}
              <button
                type="button"
                onClick={onInspectFormula}
                aria-label="Inspect Santal and Moss Body Cream formulation notes"
                className="absolute bottom-8 right-6 z-20 inline-flex h-11 w-14 items-center justify-center rounded-full bg-[#114229] text-white shadow-[0_8px_20px_rgba(17,66,41,0.28)] transition-all duration-200 hover:scale-105 hover:bg-[#195737] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#114229] md:bottom-12 md:right-10"
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
