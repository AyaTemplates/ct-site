"use client";

import { useState } from "react";
import { useLocalization } from "../../context/LocalizationContext";

export default function NewsletterSignup() {
  const { newsletter } = useLocalization().homepage;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch("/api/newsletter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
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

          {status === "success" && <p className="mt-3 text-[var(--zen-green-dark)]">Thank you for subscribing!</p>}
          {status === "error" && <p className="mt-3 text-red-600">Subscription failed. Try again.</p>}
        </div>
      </div>
    </section>
  );
}
