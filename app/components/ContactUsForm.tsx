'use client';

import { useState, FormEvent } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { useLocalization } from '@/app/context/LocalizationContext';

export default function ContactUsForm() {
  const { contactForm } = useLocalization();
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!executeRecaptcha) {
      setStatus(contactForm.captchaError);
      return;
    }

    const token = await executeRecaptcha('contact_us');

    try {
      const res = await fetch('/api/contact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, token }),
      });

      if (!res.ok) throw new Error('Something went wrong');

      setName('');
      setEmail('');
      setMessage('');
      setStatus(contactForm.successMessage);
      setTimeout(() => setStatus(null), 5000);
    } catch {
      setStatus(contactForm.errorMessage);
    }
  };

  return (
    <section className="w-full py-10">
      <div className="max-w-[900px] mx-auto px-4 md:px-6">
        <h1 className="text-[34px] text-[var(--zen-heading)]">{contactForm.title}</h1>

        {status && <div className="mt-4 text-[var(--zen-green-dark)]">{status}</div>}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 mt-6"
        >
          {/* Name Field */}
          <div>
            <label className="block text-[#333] mb-2">
              {contactForm.nameLabel}
            </label>
            <input
              type="text"
              className="w-full border border-[#ccc] p-3 rounded focus:outline-none focus:border-[var(--zen-green)]"
              placeholder={contactForm.namePlaceholder}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-[#333] mb-2">
              {contactForm.emailLabel}
            </label>
            <input
              type="email"
              className="w-full border border-[#ccc] p-3 rounded focus:outline-none focus:border-[var(--zen-green)]"
              placeholder={contactForm.emailPlaceholder}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Message Field */}
          <div>
            <label className="block text-[#333] mb-2">
              {contactForm.messageLabel}
            </label>
            <textarea
              rows={6}
              className="w-full border border-[#ccc] p-3 rounded focus:outline-none focus:border-[var(--zen-green)]"
              placeholder={contactForm.messagePlaceholder}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-zen"
          >
            {contactForm.buttonText}
          </button>
        </form>
      </div>
    </section>
  );
}
