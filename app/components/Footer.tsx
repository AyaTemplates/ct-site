import Link from "next/link";
import { SiFacebook, SiInstagram, SiPinterest, SiX, SiYoutube } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import ScrollToTopButton from "./ScrollToTopButton";
import { getLocalization } from "../utils/getLocalization";

const iconMap: Record<string, React.ElementType> = {
  SiFacebook,
  SiInstagram,
  SiPinterest,
  SiX,
  SiYoutube,
  FaLinkedin,
};

export default function Footer() {
  const content = getLocalization();

  return (
    <footer className="mt-12 border-t border-[#eee] bg-white text-[#333] relative">
      <div className="max-w-[1180px] mx-auto px-6 py-10 text-center">
        {/* Footer links */}
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6">
          {content.footerLinks.map((link) => (
            <li key={link.label}>
              <Link href={link.href} className="text-[#555] hover:text-[var(--zen-green)] transition-colors">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Copyright */}
        <p className="text-[#555]">{content.copyright}</p>
        {content.email && (
          <p className="mt-2">
            <a href={`mailto:${content.email}`} className="text-[#555] hover:text-[var(--zen-green)]">
              {content.email}
            </a>
          </p>
        )}

        {/* Social icons */}
        <div className="flex justify-center gap-5 mt-5">
          {content.socialLinks.map((social) => {
            const IconComponent = iconMap[social.icon];
            if (!IconComponent) return null;
            return (
              <Link
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.id}
                className="text-[#777] hover:text-[var(--zen-green)] transition-colors"
              >
                <IconComponent size={22} />
              </Link>
            );
          })}
        </div>
      </div>

      <ScrollToTopButton />
    </footer>
  );
}
