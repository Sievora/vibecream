import {useEffect, useRef, useState, type FormEvent} from 'react';
import {ArrowRight, Check, Globe, Instagram, Play} from 'lucide-react';
import {ASSETS, INGREDIENTS, type Ingredient} from '../data/thornfield';
import {SafeImage} from './SafeImage';

interface FooterProps {
  onOpenCollections: () => void;
  onOpenContact: () => void;
  onOpenArticle: (articleId: string) => void;
  onSelectIngredient: (ingredient: Ingredient) => void;
  onNotify: (message: string) => void;
}

export function Footer({
  onOpenCollections,
  onOpenContact,
  onOpenArticle,
  onSelectIngredient,
  onNotify,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);
  const [subscribed, setSubscribed] = useState(() => {
    try {
      return localStorage.getItem('thornfield_newsletter') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(
        !trimmed ? 'Email address is required.' : 'Please enter a valid email address.',
      );
      setShaking(false);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      requestAnimationFrame(() => {
        setShaking(true);
        shakeTimerRef.current = window.setTimeout(() => setShaking(false), 450);
      });
      document.getElementById('newsletter-email')?.focus();
      return;
    }
    setError('');
    setShaking(false);
    setSubscribed(true);
    setEmail('');
    try {
      localStorage.setItem('thornfield_newsletter', 'true');
    } catch {
      // ignore storage errors
    }
    onNotify('Thank you for joining the iGow journal.');
  };

  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const pickIngredient = (id: Ingredient['id']) => {
    const found = INGREDIENTS.find((item) => item.id === id);
    if (found) onSelectIngredient(found);
  };

  return (
    <footer className="relative z-20 overflow-hidden bg-[#eeefe9] pt-16 md:pt-24">
      <div className="mx-auto max-w-[1380px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left brand + newsletter + social tiles */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              className="font-display text-[36px] font-bold tracking-[-0.04em] text-[#141512] md:text-[42px]"
            >
              iGow
            </a>

            <form
              onSubmit={handleSubscribe}
              noValidate
              className="mt-6 max-w-[340px]"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="relative flex items-center">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  aria-invalid={Boolean(error)}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                    if (shaking) setShaking(false);
                  }}
                  placeholder={subscribed ? 'you are subscribed' : 'type your email'}
                  disabled={subscribed}
                  className={`h-11 w-full rounded-[6px] border pl-4 pr-11 text-[14px] text-[#141512] placeholder:text-[#5d6257] transition-colors focus:outline-none disabled:opacity-70 ${
                    error
                      ? 'border-[#c62828] bg-[#fff8f8] ring-2 ring-[#c62828]/18 focus:border-[#c62828]'
                      : 'border-transparent bg-[#e2e3de] focus:bg-[#dadcd6] focus:border-[#256b1c]'
                  } ${shaking ? 'animate-input-shake' : ''}`}
                />
                <button
                  type="submit"
                  disabled={subscribed}
                  aria-label="Subscribe to newsletter"
                  className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-[#3a3d36] transition-colors hover:bg-[#256b1c] hover:text-white disabled:text-[#256b1c]"
                >
                  {subscribed ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
              {error ? (
                <p role="alert" className="mt-2 text-xs font-medium text-[#9f2c21]">
                  {error}
                </p>
              ) : subscribed ? (
                <p className="mt-2 text-xs text-[#256b1c]">
                  Subscribed to seasonal harvest dispatches.
                </p>
              ) : null}
            </form>

            {/* Three soft sage-green rounded-square social buttons matching screenshot */}
            <div className="mt-7 flex items-center gap-2.5">
              {[
                {label: 'iGow on Web Journal', icon: Globe, note: 'Field notes opened in journal view.'},
                {label: 'iGow on Instagram', icon: Instagram, note: '@igowbotanicals copied to view.'},
                {label: 'iGow Film Archive', icon: Play, note: 'Harvest short films coming this season.'},
              ].map(({label, icon: Icon, note}) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => onNotify(note)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] bg-[#9bc967] text-[#182914] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#256b1c] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </button>
              ))}
            </div>

            <p className="mt-4 text-[12px] text-[#4b4f46]">
              &copy; 2026 iGow. Rooted in nature, formulated for skin.
            </p>
          </div>

          {/* Right 3 link columns */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-7 lg:pl-12">
            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#141512]">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-[#3a3d36]">
                <li>
                  <button
                    type="button"
                    onClick={onOpenCollections}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Collections
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenCollections}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Body Cream
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#ingredients')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Ingredients
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenArticle('journal')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Journal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#about')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#141512]">
                Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-[#3a3d36]">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenArticle('shipping')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Shipping &amp; Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenArticle('care')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Care Guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenArticle('refill')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Refill Program
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenArticle('stockists')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Stockists
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#141512]">
                Botanical Focus
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-[#3a3d36]">
                <li>
                  <button
                    type="button"
                    onClick={() => pickIngredient('santal')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Heartwood Santal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => pickIngredient('moss')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Wild Moss Extract
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => pickIngredient('jojoba')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Cold-Pressed Jojoba
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => pickIngredient('vetiver')}
                    className="transition-colors hover:text-[#256b1c]"
                  >
                    Vetiver Root
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Edge-to-edge lush mossy botanical border along footer bottom */}
      <div className="relative mt-14 w-full overflow-hidden md:mt-20">
        <SafeImage
          src={ASSETS.footerMossHorizon}
          alt="Fresh woodland moss, fern fronds, and tiny white wildflowers along a dark branch"
          fallbackLabel=""
          loading="eager"
          className="h-[120px] w-full object-cover object-top sm:h-[155px] md:h-[185px] lg:h-[210px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#eeefe9] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#191d14]/45 to-transparent"
        />
      </div>
    </footer>
  );
}
