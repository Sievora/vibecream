import {useState, type FormEvent} from 'react';
import {Check, X} from 'lucide-react';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function ContactModal({open, onClose, onNotify}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length < 8
    ) {
      setError('Please enter your name, a valid email, and a short message.');
      return;
    }
    setError('');
    setSent(true);
    onNotify('Your message has been sent to our Portland studio.');
  };

  const resetAndClose = () => {
    setSent(false);
    setError('');
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Thornfield Botanicals"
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
              Write to Thornfield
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
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-11 w-full rounded-lg border border-[#141512]/15 bg-white px-3.5 text-[14px] text-[#141512] focus:border-[#256b1c] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-[12.5px] font-medium text-[#3a3d36]">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="h-11 w-full rounded-lg border border-[#141512]/15 bg-white px-3.5 text-[14px] text-[#141512] focus:border-[#256b1c] focus:outline-none"
                />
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
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can our studio help?"
                className="w-full rounded-lg border border-[#141512]/15 bg-white px-3.5 py-2.5 text-[14px] text-[#141512] focus:border-[#256b1c] focus:outline-none"
              />
            </div>

            {error ? (
              <p role="alert" className="text-[13px] font-medium text-[#9f2c21]">
                {error}
              </p>
            ) : null}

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
