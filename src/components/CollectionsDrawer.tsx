import {useEffect, useRef, useState, type FormEvent} from 'react';
import {Check, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {PRODUCTS, type Product} from '../data/thornfield';
import {ConfettiBurst, type ConfettiOrigin} from './ConfettiBurst';
import {SafeImage} from './SafeImage';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  size: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

interface CollectionsDrawerProps {
  open: boolean;
  initialTab?: 'catalog' | 'bag';
  cart: CartItem[];
  onClose: () => void;
  onAddToCart: (product: Product, sizeLabel: string, unitPrice: number) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onNotify: (message: string) => void;
}

const CATEGORIES = ['All', 'Body Care', 'Bath & Oil', 'Refills'] as const;
const FREE_SHIPPING_THRESHOLD = 75;

export function CollectionsDrawer({
  open,
  initialTab = 'catalog',
  cart,
  onClose,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNotify,
}: CollectionsDrawerProps) {
  const [tab, setTab] = useState<'catalog' | 'bag' | 'checkout' | 'confirmed'>(initialTab);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  const [orderRef, setOrderRef] = useState('');
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'name' | 'email' | 'address' | 'city' | 'postal', string>>
  >({});
  const [shakingFields, setShakingFields] = useState<
    Partial<Record<'name' | 'email' | 'address' | 'city' | 'postal', boolean>>
  >({});
  const [isConfirming, setIsConfirming] = useState(false);
  const [burstOrigin, setBurstOrigin] = useState<ConfettiOrigin | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setFieldErrors({});
      setShakingFields({});
      setIsConfirming(false);
    }
  }, [open, initialTab]);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    postal: '',
  });

  if (!open && !burstOrigin) return null;

  const filteredProducts =
    category === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 7;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const clearFieldError = (field: keyof typeof form) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = {...prev};
        delete next[field];
        return next;
      });
    }
    if (shakingFields[field]) {
      setShakingFields((prev) => ({...prev, [field]: false}));
    }
  };

  const handleCheckoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isConfirming) return;

    const errors: Partial<Record<keyof typeof form, string>> = {};
    if (!form.name.trim()) errors.name = 'Full name is required.';
    if (!form.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!form.address.trim()) errors.address = 'Street address is required.';
    if (!form.city.trim()) errors.city = 'City is required.';
    if (!form.postal.trim()) errors.postal = 'Postal code is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setShakingFields({});
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);

      const nextShake: Partial<Record<keyof typeof form, boolean>> = {};
      (Object.keys(errors) as Array<keyof typeof form>).forEach((k) => {
        nextShake[k] = true;
      });
      requestAnimationFrame(() => {
        setShakingFields(nextShake);
        shakeTimerRef.current = window.setTimeout(() => {
          setShakingFields({});
        }, 450);
      });

      const firstKey = (['name', 'email', 'address', 'city', 'postal'] as const).find(
        (k) => errors[k],
      );
      if (firstKey) {
        document.getElementById(`chk-${firstKey}`)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setShakingFields({});
    setIsConfirming(true);

    const btnRect = confirmBtnRef.current?.getBoundingClientRect();
    setBurstOrigin({
      x: btnRect ? btnRect.left + btnRect.width / 2 : window.innerWidth - 260,
      y: btnRect ? btnRect.top + btnRect.height / 2 : window.innerHeight - 60,
      id: Date.now(),
    });

    const ref = `IG-${Math.floor(1040 + Math.random() * 8900)}`;
    setOrderRef(ref);

    confirmTimerRef.current = window.setTimeout(() => {
      onClearCart();
      setIsConfirming(false);
      setTab('confirmed');
      onNotify(`Order ${ref} confirmed.`);
    }, 480);
  };

  if (!open) {
    return (
      <ConfettiBurst origin={burstOrigin} onComplete={() => setBurstOrigin(null)} />
    );
  }

  const inputClass = (field: keyof typeof form) =>
    `h-11 w-full rounded-lg border px-3.5 text-[14px] text-[#141512] transition-colors focus:outline-none ${
      fieldErrors[field]
        ? 'border-[#c62828] bg-[#fff8f8] ring-2 ring-[#c62828]/18 focus:border-[#c62828] focus:ring-[#c62828]/25'
        : 'border-[#141512]/15 bg-white focus:border-[#256b1c]'
    } ${shakingFields[field] ? 'animate-input-shake' : ''}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="iGow Collections and Bag"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close collections drawer"
        onClick={onClose}
        className="absolute inset-0 bg-[#141512]/40 backdrop-blur-[2px]"
      />

      {/* Drawer panel */}
      <div className="animate-slide-in-right relative z-10 flex h-full w-full max-w-[540px] flex-col bg-[#f5f5f2] shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#141512]/10 px-6 py-5">
          <div className="flex items-center gap-1 rounded-lg bg-[#e5e6e1] p-1">
            <button
              type="button"
              onClick={() => setTab('catalog')}
              className={`rounded-md px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                tab === 'catalog'
                  ? 'bg-white text-[#141512] shadow-sm'
                  : 'text-[#4b4f46] hover:text-[#141512]'
              }`}
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => setTab('bag')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                tab === 'bag' || tab === 'checkout' || tab === 'confirmed'
                  ? 'bg-white text-[#141512] shadow-sm'
                  : 'text-[#4b4f46] hover:text-[#141512]'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Bag</span>
              <span className="tabular-nums">({itemCount})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#3a3d36] transition-colors hover:bg-[#141512]/8 hover:text-[#141512]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === 'catalog' ? (
            <div>
              {/* Filter bar */}
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                      category === cat
                        ? 'bg-[#141512] text-white'
                        : 'bg-[#e6e7e2] text-[#3a3d36] hover:bg-[#dadbd5]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-6">
                {filteredProducts.map((product) => {
                  const sizeIndex = selectedSizes[product.id] ?? 0;
                  const activeSize = product.sizes[sizeIndex] ?? product.sizes[0];
                  const activePrice = product.price + activeSize.priceDelta;

                  return (
                    <article
                      key={product.id}
                      className="overflow-hidden rounded-2xl border border-[#141512]/8 bg-white transition-shadow hover:shadow-md"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12">
                        <div className="bg-[#eeefe9] sm:col-span-5">
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            fallbackLabel={product.name}
                            className="h-full min-h-[168px] w-full aspect-[4/3] object-cover sm:aspect-auto"
                          />
                        </div>
                        <div className="flex flex-col justify-between p-5 sm:col-span-7">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-[11.5px] font-medium text-[#5c6156]">
                                {product.category}
                              </p>
                              <p className="font-display text-[15px] font-bold tabular-nums text-[#141512]">
                                ${activePrice}
                              </p>
                            </div>
                            <h3 className="mt-1 font-display text-[16px] font-bold tracking-[-0.015em] text-[#141512]">
                              {product.name}
                            </h3>
                            <p className="mt-1.5 text-[13px] leading-[1.48] text-[#4b4f46]">
                              {product.subtitle}
                            </p>
                            <p className="mt-2 text-[11.5px] text-[#5c6156]">
                              {product.keyNotes}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-1.5">
                              {product.sizes.map((size, idx) => (
                                <button
                                  key={size.label}
                                  type="button"
                                  onClick={() =>
                                    setSelectedSizes((prev) => ({
                                      ...prev,
                                      [product.id]: idx,
                                    }))
                                  }
                                  className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                                    sizeIndex === idx
                                      ? 'bg-[#e6ece3] text-[#1e5317]'
                                      : 'bg-[#f2f2ee] text-[#4b4f46] hover:bg-[#e5e6e1]'
                                  }`}
                                >
                                  {size.label}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                onAddToCart(product, activeSize.label, activePrice);
                                setTab('bag');
                              }}
                              className="inline-flex min-h-[36px] items-center justify-center rounded-full bg-[#256b1c] px-4 py-1.5 text-[12.5px] font-medium text-white whitespace-nowrap transition-colors hover:bg-[#1c5415]"
                            >
                              Add to Bag
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {tab === 'bag' ? (
            <div>
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <ShoppingBag className="h-9 w-9 text-[#8a8f84]" strokeWidth={1.4} />
                  <h3 className="mt-4 font-display text-[19px] font-bold text-[#141512]">
                    Your bag is empty
                  </h3>
                  <p className="mt-1.5 max-w-[260px] text-[14px] text-[#4b4f46]">
                    Explore our slow-grown body creams, cold-pressed oils, and glass refills.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('catalog')}
                    className="mt-6 rounded-full bg-[#256b1c] px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1c5415]"
                  >
                    Browse Collections
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Free shipping indicator */}
                  <div className="rounded-xl bg-[#e9ede5] px-4 py-3 text-[13px] text-[#284523]">
                    {remainingForFree === 0
                      ? 'Your order qualifies for complimentary ground shipping.'
                      : `Add $${remainingForFree} more for complimentary ground shipping.`}
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#d3dccb]">
                      <div
                        style={{
                          width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                        }}
                        className="h-full rounded-full bg-[#256b1c] transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Line items */}
                  <div className="divide-y divide-[#141512]/10">
                    {cart.map((item) => (
                      <div key={item.key} className="flex gap-4 py-4">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          fallbackLabel={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl bg-[#eeefe9] object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-display text-[14.5px] font-bold text-[#141512]">
                                {item.name}
                              </h4>
                              <p className="text-[12px] text-[#5c6156]">{item.size}</p>
                            </div>
                            <p className="font-display text-[14.5px] font-bold tabular-nums text-[#141512]">
                              ${item.unitPrice * item.quantity}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-[#141512]/15 bg-white">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name}`}
                                onClick={() => onUpdateQty(item.key, -1)}
                                className="inline-flex h-8 w-8 items-center justify-center text-[#3a3d36] hover:bg-[#f2f2ee]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[28px] text-center text-[13px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name}`}
                                onClick={() => onUpdateQty(item.key, 1)}
                                className="inline-flex h-8 w-8 items-center justify-center text-[#3a3d36] hover:bg-[#f2f2ee]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => onRemoveItem(item.key)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5c6156] transition-colors hover:bg-[#9f2c21]/10 hover:text-[#9f2c21]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {tab === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[20px] font-bold text-[#141512]">
                  Delivery Details
                </h3>
                <button
                  type="button"
                  onClick={() => setTab('bag')}
                  className="text-[13px] font-medium text-[#256b1c] hover:underline"
                >
                  Edit bag
                </button>
              </div>
              <p className="text-[13.5px] text-[#4b4f46]">
                Dispatched within two business days in molded paper-pulp packaging.
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="chk-name" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                    Full name <span className="text-[#c62828]">*</span>
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    value={form.name}
                    onChange={(e) => {
                      setForm({...form, name: e.target.value});
                      clearFieldError('name');
                    }}
                    placeholder="Claire Bennett"
                    className={inputClass('name')}
                  />
                  {fieldErrors.name ? (
                    <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="chk-email" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                    Email <span className="text-[#c62828]">*</span>
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    value={form.email}
                    onChange={(e) => {
                      setForm({...form, email: e.target.value});
                      clearFieldError('email');
                    }}
                    placeholder="claire@example.com"
                    className={inputClass('email')}
                  />
                  {fieldErrors.email ? (
                    <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="chk-address" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                    Street address <span className="text-[#c62828]">*</span>
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.address)}
                    value={form.address}
                    onChange={(e) => {
                      setForm({...form, address: e.target.value});
                      clearFieldError('address');
                    }}
                    placeholder="418 NW Alder Street"
                    className={inputClass('address')}
                  />
                  {fieldErrors.address ? (
                    <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                      {fieldErrors.address}
                    </p>
                  ) : null}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-city" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                      City <span className="text-[#c62828]">*</span>
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.city)}
                      value={form.city}
                      onChange={(e) => {
                        setForm({...form, city: e.target.value});
                        clearFieldError('city');
                      }}
                      placeholder="Portland"
                      className={inputClass('city')}
                    />
                    {fieldErrors.city ? (
                      <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                        {fieldErrors.city}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="chk-postal" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                      Postal code <span className="text-[#c62828]">*</span>
                    </label>
                    <input
                      id="chk-postal"
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.postal)}
                      value={form.postal}
                      onChange={(e) => {
                        setForm({...form, postal: e.target.value});
                        clearFieldError('postal');
                      }}
                      placeholder="97209"
                      className={inputClass('postal')}
                    />
                    {fieldErrors.postal ? (
                      <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                        {fieldErrors.postal}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </form>
          ) : null}

          {tab === 'confirmed' ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#256b1c] text-white">
                <Check className="h-7 w-7" />
              </div>
              <p className="mt-5 text-[12px] font-medium uppercase tracking-[0.06em] text-[#256b1c]">
                Order Confirmed
              </p>
              <h3 className="mt-2 font-display text-[26px] font-bold tracking-[-0.025em] text-[#141512]">
                Thank you, {form.name.split(' ')[0] || 'friend'}.
              </h3>
              <p className="mt-2 max-w-[320px] text-[14.5px] leading-[1.55] text-[#4b4f46]">
                Order <span className="font-semibold tabular-nums text-[#141512]">#{orderRef}</span> is
                being prepared in our workshop. A receipt has been noted for{' '}
                <span className="text-[#141512]">{form.email}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTab('catalog');
                  onClose();
                }}
                className="mt-8 rounded-full bg-[#256b1c] px-7 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1c5415]"
              >
                Return to Store
              </button>
            </div>
          ) : null}
        </div>

        {/* Sticky footer summary inside Bag / Checkout */}
        {(tab === 'bag' && cart.length > 0) || tab === 'checkout' ? (
          <div className="border-t border-[#141512]/10 bg-white px-6 py-5">
            <div className="space-y-1.5 text-[14px]">
              <div className="flex justify-between text-[#4b4f46]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#141512]">${subtotal}</span>
              </div>
              <div className="flex justify-between text-[#4b4f46]">
                <span>Shipping</span>
                <span className="tabular-nums text-[#141512]">
                  {shipping === 0 ? 'Complimentary' : `$${shipping}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#141512]/8 pt-2 font-display text-[16px] font-bold text-[#141512]">
                <span>Total</span>
                <span className="tabular-nums">${total}</span>
              </div>
            </div>

            {tab === 'bag' ? (
              <button
                type="button"
                onClick={() => setTab('checkout')}
                className="mt-4 w-full min-h-[44px] rounded-full bg-[#256b1c] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1c5415]"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                ref={confirmBtnRef}
                type="submit"
                form="checkout-form"
                disabled={isConfirming}
                className={`mt-4 inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium text-white transition-all duration-200 ${
                  isConfirming
                    ? 'animate-confirm-pulse bg-[#1c5415] shadow-[0_8px_26px_rgba(37,107,28,0.38)]'
                    : 'bg-[#256b1c] hover:bg-[#1c5415] active:scale-[0.98]'
                }`}
              >
                {isConfirming ? (
                  <>
                    <Check className="h-4 w-4 text-[#9bc967]" />
                    <span>Order Confirmed!</span>
                  </>
                ) : (
                  <span>Confirm Order · ${total}</span>
                )}
              </button>
            )}
          </div>
        ) : null}
      </div>

      <ConfettiBurst origin={burstOrigin} onComplete={() => setBurstOrigin(null)} />
    </div>
  );
}
