import {X} from 'lucide-react';
import {type InfoArticle} from '../data/thornfield';

interface ArticleDrawerProps {
  article: InfoArticle | null;
  onClose: () => void;
  onOpenCollections: () => void;
}

export function ArticleDrawer({
  article,
  onClose,
  onOpenCollections,
}: ArticleDrawerProps) {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <button
        type="button"
        aria-label="Close reading panel"
        onClick={onClose}
        className="absolute inset-0 bg-[#141512]/40 backdrop-blur-[2px]"
      />

      <div className="animate-slide-in-right relative z-10 flex h-full w-full max-w-[480px] flex-col bg-[#f5f5f2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#141512]/10 px-6 py-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#5c6156]">
            {article.kicker}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#3a3d36] transition-colors hover:bg-[#141512]/8"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-8">
          <h2 className="font-display text-[30px] font-bold leading-[1.08] tracking-[-0.032em] text-[#141512]">
            {article.title}
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.6] text-[#3a3d36]">
            {article.summary}
          </p>

          <div className="mt-8 space-y-7 border-t border-[#141512]/10 pt-8">
            {article.sections.map((section) => (
              <div key={section.heading}>
                <h3 className="font-display text-[17px] font-bold tracking-[-0.015em] text-[#141512]">
                  {section.heading}
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-[#4b4f46]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#141512]/10 bg-white px-6 py-5 sm:px-8">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCollections();
            }}
            className="w-full min-h-[44px] rounded-full bg-[#256b1c] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1c5415]"
          >
            See Collections
          </button>
        </div>
      </div>
    </div>
  );
}
