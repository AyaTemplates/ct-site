"use client";

import Link from "next/link";
import { useLocalization } from "../../context/LocalizationContext";

export default function HomepageBanner() {
  const { homepage } = useLocalization(); // Get homepage data

  if (!homepage?.banner) {
    return null; // Prevent render if localization data is missing
  }

  const { imagePath } = homepage.banner;

  return (
    <section
      className="w-full py-40 md:py-60 lg:py-80 text-white flex justify-center items-center text-center relative overflow-hidden"
      style={{
        backgroundImage: `url(${imagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
    </section>
  );
}
