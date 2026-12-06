import type { Metadata } from "next";
import Image from "next/image";
import { getLocalization } from "../utils/getLocalization";

export const metadata = ((): Metadata => {
  const { about, siteName } = getLocalization();
  return {
    title: `${about.title} – ${siteName}`,
    description: about.content.split("\n")[0],
    alternates: { canonical: "/about/" },
  };
})();

export default function AboutPage() {
  const { about } = getLocalization();
  if (!about) return null;

  return (
    <section className="py-10">
      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        <h1 className="text-[34px] text-[var(--zen-heading)] mb-6">{about.title}</h1>
        <div className={`grid grid-cols-1 gap-10 items-start ${about.imagePath ? "md:grid-cols-[2fr_1fr]" : ""}`}>
          <div className="zen-content text-[17px] whitespace-pre-line">{about.content}</div>
          {about.imagePath && (
            <Image
              src={about.imagePath}
              alt={about.title}
              width={400}
              height={400}
              className="w-full max-w-[320px] h-auto mx-auto"
            />
          )}
        </div>
      </div>
    </section>
  );
}
