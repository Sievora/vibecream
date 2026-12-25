import {X} from 'lucide-react';
import {PRODUCTS, type Ingredient, type Product} from '../data/thornfield';
import {SafeImage} from './SafeImage';

interface IngredientModalProps {
  ingredient: Ingredient | null;
  onClose: () => void;
  onAddProduct: (product: Product) => void;
}

export function IngredientModal({
  ingredient,
  onClose,
  onAddProduct,
}: IngredientModalProps) {
  if (!ingredient) return null;

  const linkedProduct =
    PRODUCTS.find((p) => p.id === ingredient.featuredProductId) ?? PRODUCTS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${ingredient.name} monograph`}
    >
      <button
        type="button"
        aria-label="Close ingredient monograph"
        onClick={onClose}
        className="absolute inset-0 bg-[#141512]/45 backdrop-blur-[2px]"
      />

      <div className="animate-modal-rise relative z-10 grid w-full max-w-[820px] grid-cols-1 overflow-hidden rounded-[1.75rem] bg-[#f5f5f2] shadow-2xl md:grid-cols-12">
        <div className="relative h-64 bg-[#1d201b] md:col-span-5 md:h-auto">
          <SafeImage
            src={ingredient.image}
            alt={ingredient.name}
            fallbackLabel={ingredient.name}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden"
          />
        </div>

        <div className="flex max-h-[75vh] flex-col justify-between overflow-y-auto p-6 sm:p-8 md:col-span-7 md:max-h-[88vh]">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[12px] font-medium italic text-[#5c6156]">
                  {ingredient.botanicalName}
                </p>
                <h2 className="mt-1 font-display text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[#141512]">
                  {ingredient.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#3a3d36] transition-colors hover:bg-[#141512]/8"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 border-y border-[#141512]/10 py-4 text-[13px] sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[#6a6f63]">
                  Origin
                </span>
                <span className="mt-0.5 block text-[#141512]">{ingredient.origin}</span>
              </div>
              <div>
                <span className="block text-[11px] font-medium uppercase tracking-[0.05em] text-[#6a6f63]">
                  Extraction
                </span>
                <span className="mt-0.5 block text-[#141512]">{ingredient.extraction}</span>
              </div>
            </div>

            <p className="mt-5 text-[14.5px] leading-[1.6] text-[#33362f]">
              {ingredient.story}
            </p>

            <ul className="mt-5 space-y-2 text-[13.5px] text-[#33362f]">
              {ingredient.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#256b1c]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#141512]/10 pt-5">
            <div>
              <p className="text-[11.5px] text-[#5c6156]">Featured in</p>
              <p className="font-display text-[14.5px] font-bold text-[#141512]">
                {linkedProduct.name} ·{' '}
                <span className="tabular-nums">${linkedProduct.price}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onAddProduct(linkedProduct);
                onClose();
              }}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#256b1c] px-6 py-2 text-[13px] font-medium text-white whitespace-nowrap transition-colors hover:bg-[#1c5415]"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
