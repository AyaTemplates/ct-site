"use client";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const ScrollToTopButton = () => {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScroll(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    showScroll && (
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-8 right-8 p-3 border border-[#ccc] 
                   bg-white/90 text-[#999] hover:text-[var(--zen-green)] transition z-40" aria-label="Scroll to top"
      >
        <ArrowUp className="size-6" />
      </button>
    )
  );
};

export default ScrollToTopButton;
