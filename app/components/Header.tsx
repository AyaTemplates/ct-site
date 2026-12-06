import Link from "next/link";
import Image from "next/image";
import MobileMenu from "./MobileMenu";
import { getLocalization } from "../utils/getLocalization";

export default function Header() {
  const content = getLocalization();

  return (
    <>
      {/* MAIN HEADER: logo + site title on the left, navigation on the right (CustomizableThemes layout) */}
      <header className="bg-white relative z-50">
        <div className="max-w-[1180px] mx-auto px-4 pt-4 pb-2 flex flex-col relative">
          <Link href="/" aria-label={content.siteName} className="flex items-center gap-3 self-center md:self-start">
            {content.logoPath && (
              <Image
                src={content.logoPath}
                alt={content.siteName}
                width={100}
                height={100}
                priority
                className="w-[70px] md:w-[100px] h-auto"
              />
            )}
            <span className="block">
              <span className="block text-[22px] md:text-[26px] leading-tight text-[#aaaaaa]">{content.siteName}</span>
              <span className="block text-[14px] text-[#555]">{content.siteTagline}</span>
            </span>
          </Link>

          <MobileMenu menuItems={content.menu} />
        </div>
      </header>

      {/* PROMO BAND */}
      {content.promoBanner && content.promoBanner.lines.length > 0 && (
        <div className="max-w-[1180px] mx-auto px-4">
          <div className="bg-[var(--zen-lavender)] py-6 px-4 text-center">
            {content.promoBanner.lines.map((line) => (
              <p key={line} className="text-lg md:text-xl text-[var(--zen-heading)]">
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
