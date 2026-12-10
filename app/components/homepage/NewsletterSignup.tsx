"use client";
import { useState } from "react";
import { useLocalization } from "../../context/LocalizationContext";

export default function NewsletterSignup() {
  const { newsletter } = useLocalization().homepage;
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) { setStatus("error"); return; }
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: true, consentDate: new Date().toISOString() }),
      });
      if (res.ok) { setStatus("success"); setEmail(""); setConsent(false); }
      else { setStatus("error"); }
    } catch { setStatus("error"); }
  };

  return (
    <section className="py-12">
      <div className="max-w-[1180px] mx-auto px-4">
        <div className="bg-[var(--zen-lavender)] text-center px-6 py-10">
          <h2 className="text-[28px] text-[var(--zen-heading)]">{newsletter.title}</h2>
          <p className="text-[#555] mt-2">{newsletter.description}</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row justify-center gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={newsletter.placeholder}
              required
              className="px-4 py-2.5 w-full sm:w-80 border border-[#ccc] bg-white rounded focus:outline-none focus:border-[var(--zen-green)]"
            />
            <button type="submit" className="btn-zen" disabled={status === "loading"}>
              {status === "loading" ? "Processing..." : newsletter.buttonText}
            </button>
          </form>

          {/* GDPR consent: centred under the form */}
          <div className="mt-4 max-w-[600px] mx-auto">
            <label className="block text-center text-[14px] leading-relaxed text-[#555] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
                className="mr-2 align-middle"
              />
              <span className="align-middle">
                Съгласен съм с{" "}
                <a href="/privacy-policy/" target="_blank" className="underline">
                  Privacy Policy
                </a>{" "}
                *
              </span>
            </label>
          </div>

          {status === "success" && <p className="mt-3 text-[var(--zen-green-dark)]">Thank you for subscribing!</p>}
          {status === "error" && <p className="mt-3 text-red-600">Please check the consent box.</p>}
        </div>
      </div>
    </section>
  );
}
