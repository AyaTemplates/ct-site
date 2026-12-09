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
      <div className="max-w- mx-auto px-4 text-center">
        <h2 className="text-">{newsletter.title}</h2>
        <p className="text-[#555] mt-2">{newsletter.description}</p>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row justify-center gap-2 max-w- mx-auto">
          <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder={newsletter.placeholder} required className="px-4 py-2.5 w-full sm:w-80 border rounded" />
          <button type="submit" disabled={status==="loading"} className="btn">{status==="loading" ? "Processing..." : newsletter.buttonText}</button>
        </form>
        <div className="mt-3 max-w- mx-auto text-left">
          <label className="flex gap-2 text- text-[#555]">
            <input type="checkbox" checked={consent} onChange={(e)=>setConsent(e.target.checked)} required />
            <span>Съгласен съм с <a href="/privacy-policy/" target="_blank" className="underline">Privacy Policy</a> *</span>
          </label>
        </div>
        {status==="success" && <p className="mt-3 text-green-700">Thank you for subscribing!</p>}
        {status==="error" && <p className="mt-3 text-red-600">Please check the consent box.</p>}
      </div>
    </section>
  );
}
