/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useState} from 'react';
import {Check} from 'lucide-react';
import {ArticleDrawer} from './components/ArticleDrawer';
import {BotanicaSection} from './components/BotanicaSection';
import {CollectionsDrawer, type CartItem} from './components/CollectionsDrawer';
import {ContactModal} from './components/ContactModal';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {IngredientModal} from './components/IngredientModal';
import {IngredientsSection} from './components/IngredientsSection';
import {Preloader} from './components/Preloader';
import {ScrollJar3D} from './components/ScrollJar3D';
import {ShowcaseSection} from './components/ShowcaseSection';
import {
  INFO_ARTICLES,
  type Ingredient,
  type InfoArticle,
  type Product,
} from './data/thornfield';

const CART_STORAGE_KEY = 'thornfield_cart_v1';

export default function App() {
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [collectionsTab, setCollectionsTab] = useState<'catalog' | 'bag'>('catalog');
  const [contactOpen, setContactOpen] = useState(false);
  const [activeIngredient, setActiveIngredient] = useState<Ingredient | null>(null);
  const [activeArticle, setActiveArticle] = useState<InfoArticle | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const anyOpen =
      collectionsOpen || contactOpen || Boolean(activeIngredient) || Boolean(activeArticle);
    if (!anyOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCollectionsOpen(false);
        setContactOpen(false);
        setActiveIngredient(null);
        setActiveArticle(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [collectionsOpen, contactOpen, activeIngredient, activeArticle]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openCollections = (tab: 'catalog' | 'bag' = 'catalog') => {
    setCollectionsTab(tab);
    setCollectionsOpen(true);
  };

  const handleAddToCart = (product: Product, sizeLabel?: string, priceOverride?: number) => {
    const resolvedSize = sizeLabel ?? product.sizes[0].label;
    const resolvedPrice = priceOverride ?? product.price;
    const key = `${product.id}__${resolvedSize}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? {...item, quantity: item.quantity + 1} : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          size: resolvedSize,
          unitPrice: resolvedPrice,
          quantity: 1,
          image: product.image,
        },
      ];
    });

    notify(`Added ${product.name} (${resolvedSize}) to bag.`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? {...item, quantity: item.quantity + delta} : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOpenArticle = (id: string) => {
    const article = INFO_ARTICLES[id];
    if (article) setActiveArticle(article);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="relative min-h-screen bg-[#eeefe9] text-[#141512]">
      <Preloader />

      {/* Fixed 3D iGow jar gliding across hero, botanica slab, and hand stages */}
      <ScrollJar3D />

      <Header
        onOpenContact={() => setContactOpen(true)}
        onOpenJournal={() => handleOpenArticle('journal')}
        onOpenCollections={() => openCollections(cartCount > 0 ? 'bag' : 'catalog')}
        cartCount={cartCount}
      />

      <main>
        <HeroSection onOpenCollections={() => openCollections('catalog')} />

        <BotanicaSection
          onOpenCollections={() => openCollections('catalog')}
          onInspectFormula={() => handleOpenArticle('journal')}
        />

        <IngredientsSection
          onOpenCollections={() => openCollections('catalog')}
          onSelectIngredient={(ingredient) => setActiveIngredient(ingredient)}
        />

        <ShowcaseSection onOpenCollections={() => openCollections('catalog')} />
      </main>

      <Footer
        onOpenCollections={() => openCollections('catalog')}
        onOpenContact={() => setContactOpen(true)}
        onOpenArticle={handleOpenArticle}
        onSelectIngredient={(ingredient) => setActiveIngredient(ingredient)}
        onNotify={notify}
      />

      {/* Interactive Drawers & Modals */}
      <CollectionsDrawer
        open={collectionsOpen}
        initialTab={collectionsTab}
        cart={cart}
        onClose={() => setCollectionsOpen(false)}
        onAddToCart={(product, size, price) => handleAddToCart(product, size, price)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onNotify={notify}
      />

      <IngredientModal
        ingredient={activeIngredient}
        onClose={() => setActiveIngredient(null)}
        onAddProduct={(product) => {
          handleAddToCart(product);
          openCollections('bag');
        }}
      />

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        onNotify={notify}
      />

      <ArticleDrawer
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
        onOpenCollections={() => openCollections('catalog')}
      />

      {/* Quiet Toast Feedback */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-rise fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#141512] px-5 py-2.5 text-[13px] font-medium text-white shadow-xl whitespace-nowrap"
        >
          <Check className="h-3.5 w-3.5 text-[#9bc967]" />
          <span>{toast}</span>
        </div>
      ) : null}
    </div>
  );
}
