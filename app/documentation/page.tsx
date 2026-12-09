import type { Metadata } from "next";
import Link from "next/link";
import { getDocumentationPages } from "../utils/getDocumentation";
import { getLocalization } from "../utils/getLocalization";
import { isDocumentationNoindex, NOINDEX } from "../utils/seoNoindex";

const localeData = getLocalization();

// Set page metadata
export const metadata: Metadata = {
  title: `Documentation - ${localeData.siteName}`,
  description: `${localeData.siteName} documentation: theme installation, demo import, customization and translation guides`,
  ...(isDocumentationNoindex() ? { robots: NOINDEX } : {}),
};

export default function DocumentationPage() {
  const documentationPages = getDocumentationPages();

  return (
    <main className="py-10">
      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-[34px] text-[var(--zen-heading)] mb-4">
            Documentation
          </h1>
        </div>

        {/* Documentation Pages List */}
        {documentationPages.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-gray-500">
              No documentation pages found. Add pages to{" "}
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                configs/documentation-pages.json
              </code>
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {documentationPages.map((page) => (
              <Link
                key={page.slug}
                href={`/documentation/${page.slug}`}
                className="bg-white border border-[#eee] hover:border-[var(--zen-green)] transition-colors p-6 block group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-[22px] text-[var(--zen-heading)] mb-2 group-hover:text-[var(--zen-green)] transition-colors">
                      {page.title}
                    </h2>
                    <p className="text-gray-600">{page.description}</p>
                  </div>
                  <svg
                    className="w-6 h-6 text-gray-400 group-hover:text-[var(--zen-green)] transition-colors flex-shrink-0 ml-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
