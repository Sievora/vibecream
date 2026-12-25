import {ArrowUpRight} from 'lucide-react';
import {INGREDIENTS, type Ingredient} from '../data/thornfield';
import {SafeImage} from './SafeImage';

interface IngredientsSectionProps {
  onOpenCollections: () => void;
  onSelectIngredient: (ingredient: Ingredient) => void;
}

export function IngredientsSection({
  onOpenCollections,
  onSelectIngredient,
}: IngredientsSectionProps) {
  const featured = INGREDIENTS.filter((item) => item.showInGrid);

  return (
    <section
      id="ingredients"
      className="relative z-10 bg-[#eeefe9] pb-16 pt-12 md:pb-24 md:pt-16 lg:pb-28"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        {/* Section header row */}
        <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end md:mb-14">
          <div className="max-w-[440px]">
            <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#141512]">
              What&apos;s inside
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.52] text-[#3a3d36]">
              Each ingredient was chosen because it works. Not because it looks
              good on a label.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCollections}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#256b1c] px-7 py-2.5 text-[13.5px] font-medium text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c5415] hover:shadow-[0_10px_24px_rgba(37,107,28,0.2)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
          >
            See Collections
          </button>
        </div>

        {/* 3-Column Rounded Ingredient Cards matching reference architecture */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5 lg:gap-6">
          {featured.map((ingredient) => (
            <button
              key={ingredient.id}
              type="button"
              onClick={() => onSelectIngredient(ingredient)}
              className="group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-[2rem] bg-[#1e211c] text-left transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#256b1c] lg:rounded-[2.5rem]"
            >
              <SafeImage
                src={ingredient.image}
                alt={`${ingredient.name} botanical macro photograph`}
                fallbackLabel={ingredient.name}
                loading="eager"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Crisp dark contrast scrim ensuring >= 4.5:1 text legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/32 to-transparent transition-opacity duration-300 group-hover:from-black/88"
              />

              {/* Top-right white square-rounded arrow badge matching reference */}
              <span
                aria-hidden="true"
                className="absolute right-6 top-6 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1d4c17] shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:bg-[#256b1c] group-hover:text-white md:right-7 md:top-7"
              >
                <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.1} />
              </span>

              {/* Bottom text block */}
              <div className="relative z-10 p-7 md:p-8 lg:p-9">
                <h3 className="font-display text-[22px] font-bold tracking-[-0.02em] text-white md:text-[24px]">
                  {ingredient.name}
                </h3>
                <p className="mt-2.5 max-w-[300px] text-[14.5px] leading-[1.48] text-white/90">
                  {ingredient.shortDesc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
