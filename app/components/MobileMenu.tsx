"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ChevronDown } from "lucide-react";
import MiniCart from "./MiniCart";
import { ReduxProvider } from "../providers";
import { usePathname } from "next/navigation";
import type { MenuItem } from "../utils/getLocalization";

interface MobileMenuProps {
  menuItems: MenuItem[];
}

const MobileMenu = ({ menuItems }: MobileMenuProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  // Desktop: after a click, keep that dropdown hidden until the mouse leaves the menu item
  const [suppressed, setSuppressed] = useState<string | null>(null);

  const pathname = usePathname();
  const isCartOrCheckoutPage = pathname === "/cart" || pathname === "/checkout";

  const close = () => {
    setIsMenuOpen(false);
    setOpenSubmenu(null);
  };

  const handleNavigate = (label: string) => {
    close();
    setSuppressed(label);
    // Drop focus so :focus-within does not keep the dropdown open on the new page
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  return (
    <ReduxProvider>
      {/* Mobile: burger (left) + cart (right) */}
      <div className="md:hidden w-full flex items-center justify-between mt-2">
        <button
          className="text-[#303030] p-2"
          aria-label="Toggle menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
        {!isCartOrCheckoutPage && <MiniCart />}
      </div>

      {/* Desktop cart (top-right corner) */}
      {!isCartOrCheckoutPage && (
        <div className="hidden md:block absolute right-4 top-6">
          <MiniCart />
        </div>
      )}

      <nav
        className={`w-full md:w-auto md:flex md:justify-end md:items-center md:mt-2 ${
          isMenuOpen ? "block" : "hidden"
        }`}
      >
        <ul className="flex flex-col md:flex-row md:items-center border-t border-[#eee] md:border-0">
          {menuItems.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const isOpen = openSubmenu === item.label;
            return (
              <li
                key={item.label}
                className={`zen-menu-item relative border-b border-[#eee] md:border-0 ${
                  suppressed === item.label ? "is-suppressed" : ""
                }`}
                onMouseLeave={() => suppressed === item.label && setSuppressed(null)}
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={item.href}
                    className="block px-4 py-3 md:py-2 text-[16px] text-[#303030] hover:text-[var(--zen-green)] transition-colors"
                    onClick={() => handleNavigate(item.label)}
                  >
                    {item.label}
                    {hasChildren && <ChevronDown size={12} className="hidden md:inline ml-1 -mt-0.5" />}
                  </Link>
                  {hasChildren && (
                    <button
                      className="md:hidden px-4 py-3 text-[#303030]"
                      aria-label={`Open ${item.label} submenu`}
                      onClick={() => setOpenSubmenu(isOpen ? null : item.label)}
                    >
                      <ChevronDown size={18} className={isOpen ? "rotate-180" : ""} />
                    </button>
                  )}
                </div>

                {hasChildren && (
                  <ul
                    className={`zen-submenu ${isOpen ? "is-open" : ""} bg-[#fafafa]`}
                  >
                    {item.children!.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="block pl-8 md:pl-4 pr-4 py-2 text-[15px] text-[#303030] hover:text-[var(--zen-green)] hover:bg-white transition-colors"
                          onClick={() => handleNavigate(item.label)}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </ReduxProvider>
  );
};

export default MobileMenu;
