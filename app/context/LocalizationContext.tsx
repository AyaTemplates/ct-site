"use client";

import { createContext, useContext } from "react";
import { getLocalization } from "../utils/getLocalization";

// Define Localization Structure
interface LocalizationData {
  labels: { [key: string]: string };
  menu: { label: string; href: string }[];
  footerLinks: { label: string; href: string }[];
  socialLinks: { id: string; icon: string; url: string }[];
  homepage: {
    banner: {
      title: string;
      subtitle: string;
      buttonText: string;
      imagePath: string;
      ctaLink: string;
    };
    brandStory: {
      title: string;
      description: string;
      buttonText: string;
      ctaLink: string;
    };
    newsletter: {
      title: string;
      description: string;
      placeholder: string;
      buttonText: string;
    };
  };
  about: {
    title: string;
    imagePath: string;
    content: string;
  };
  contactForm: {
    title: string;
    nameLabel: string;
    emailLabel: string;
    messageLabel: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    buttonText: string;
    successMessage: string;
    errorMessage: string;
    captchaError: string;
  };
  email: string;
  phone: string;
  address: string;
  siteName: string;
  siteTagline: string;
  copyright: string;
}

// Create Context
const LocalizationContext = createContext<LocalizationData | null>(null);

export function LocalizationProvider({ children }: { children: React.ReactNode }) {
  // The texts come from configs/locale.en.json, bundled at build time: available on the server too,
  // so pages are rendered as full HTML (no "Loading..." placeholder, better for SEO).
  const localization = getLocalization() as unknown as LocalizationData;

  return <LocalizationContext.Provider value={localization}>{children}</LocalizationContext.Provider>;
}

// Hook for using localization data
export function useLocalization() {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error("useLocalization must be used within LocalizationProvider");
  }
  return context;
}
