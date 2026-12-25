import {useEffect, useRef, useState, type FormEvent} from 'react';
import {Check, X} from 'lucide-react';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

type ContactField = 'name' | 'email' | 'message';

export function ContactModal({open, onClose, onNotify}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order Inquiry');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [shakingFields, setShakingFields] = useState<Partial<Record<ContactField, boolean>>>({});
  const [sent, setSent] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  if (!open) return null;

  const clearError = (field: ContactField) => {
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: Partial<Record<ContactField, string>> = {};
    if (!name.trim()) errors.name = 'Name is required.';
    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!message.trim()) {
      errors.message = 'Please enter a message.';
    } else if (message.trim().length < 8) {
      errors.message = 'Please write at least a short sentence.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setShakingFields({});
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);

      const nextShake: Partial<Record<ContactField, boolean>> = {};
      (Object.keys(errors) as ContactField[]).forEach((k) => {
        nextShake[k] = true;
      });
      requestAnimationFrame(() => {
        setShakingFields(nextShake);
        shakeTimerRef.current = window.setTimeout(() => {
          setShakingFields({});
        }, 450);
      });

      const firstKey = (['name', 'email', 'message'] as const).find((k) => errors[k]);
      if (firstKey) {
        document.getElementById(`contact-${firstKey}`)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setShakingFields({});
    setSent(true);
    onNotify('Your message has been sent to our Portland studio.');
  };

  const resetAndClose = () => {
    setSent(false);
    setFieldErrors({});
    setShakingFields({});
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  const fieldClass = (field: ContactField, multiline = false) =>
    `${multiline ? 'w-full py-2.5' : 'h-11 w-full'} rounded-lg border px-3.5 text-[14px] text-[#141512] transition-colors focus:outline-none ${
      fieldErrors[field]
        ? 'border-[#c62828] bg-[#fff8f8] ring-2 ring-[#c62828]/18 focus:border-[#c62828] focus:ring-[#c62828]/25'
        : 'border-[#141512]/15 bg-white focus:border-[#256b1c]'
    } ${shakingFields[field] ? 'animate-input-shake' : ''}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Contact iGow"
    >
      <button
        type="button"
        aria-label="Close contact dialog"
        onClick={resetAndClose}
        className="absolute inset-0 bg-[#141512]/45 backdrop-blur-[2px]"
      />

      <div className="animate-modal-rise relative z-10 w-full max-w-[500px] rounded-[1.5rem] bg-[#f5f5f2] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-[#5c6156]">Studio Correspondence</p>
            <h2 className="mt-1 font-display text-[26px] font-bold tracking-[-0.03em] text-[#141512]">
              Write to iGow
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#3a3d36] transition-colors hover:bg-[#141512]/8"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="py-10 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#256b1c] text-white">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-[20px] font-bold text-[#141512]">
              Message received
            </h3>
            <p className="mx-auto mt-2 max-w-[300px] text-[14px] text-[#4b4f46]">
              Thank you, {name.trim()}. Our formulation studio replies within one business day.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 rounded-full bg-[#256b1c] px-7 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1c5415]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                  Name <span className="text-[#c62828]">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError('name');
                  }}
                  placeholder="Your name"
                  className={fieldClass('name')}
                />
                {fieldErrors.name ? (
                  <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                  Email <span className="text-[#c62828]">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError('email');
                  }}
                  placeholder="you@domain.com"
                  className={fieldClass('email')}
                />
                {fieldErrors.email ? (
                  <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label htmlFor="contact-topic" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#141512]/15 bg-white px-3.5 text-[14px] text-[#141512] focus:border-[#256b1c] focus:outline-none"
              >
                <option>Order Inquiry</option>
                <option>Stockists &amp; Wholesale</option>
                <option>Refill Returns</option>
                <option>Botanical Sourcing</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                Message <span className="text-[#c62828]">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                aria-invalid={Boolean(fieldErrors.message)}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  clearError('message');
                }}
                placeholder="How can our studio help?"
                className={fieldClass('message', true)}
              />
              {fieldErrors.message ? (
                <p role="alert" className="mt-1 text-[11.5px] font-medium text-[#b42318]">
                  {fieldErrors.message}
                </p>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-full px-5 py-2 text-[13.5px] font-medium text-[#4b4f46] hover:text-[#141512]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-[#256b1c] px-7 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1c5415]"
              >
                Send Message
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
