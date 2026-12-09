import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getDocumentationPageBySlug,
  getDocumentationPages,
  getDocumentationSlugs,
} from "../../utils/getDocumentation";
import { getLocalization } from "../../utils/getLocalization";
import { isDocumentationNoindex, NOINDEX } from "../../utils/seoNoindex";

const localeData = getLocalization();

// Generate static paths for all documentation pages
export function generateStaticParams() {
  const slugs = getDocumentationSlugs();
  return slugs.map((slug) => ({
    slug: slug,
  }));
}

// Generate metadata for each documentation page
export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = getDocumentationPageBySlug(params.slug);

  if (!page) {
    return {
      title: `Page Not Found - ${localeData.siteName}`,
    };
  }

  return {
    title: `${page.title} - Documentation - ${localeData.siteName}`,
    description: page.description,
    alternates: { canonical: `/documentation/${page.slug}/` },
    ...(isDocumentationNoindex() ? { robots: NOINDEX } : {}),
  };
}

export default async function DocumentationDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const params = await props.params;
  const page = getDocumentationPageBySlug(params.slug);
  const allPages = getDocumentationPages();

  // If page not found, show 404
  if (!page) {
    notFound();
  }

  // Find current page index for navigation
  const currentIndex = allPages.findIndex((p) => p.slug === params.slug);
  const previousPage = currentIndex > 0 ? allPages[currentIndex - 1] : null;
  const nextPage = currentIndex < allPages.length - 1 ? allPages[currentIndex + 1] : null;

  return (
    <main className="py-10">
      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        {/* Breadcrumb */}
        <nav className="mb-8 text-sm">
          <Link
            href="/documentation"
            className="text-[var(--zen-green-dark)] hover:text-[var(--zen-green)] transition-colors"
          >
            ← Back to Documentation
          </Link>
        </nav>

        {/* Page Content */}
        <article className="bg-white">
          {/* Page Header */}
          <header className="mb-8 pb-6 border-b border-gray-200">
            <h1 className="text-[30px] text-[var(--zen-heading)] mb-3">
              {page.title}
            </h1>
            <p className="text-lg text-gray-600">{page.description}</p>
          </header>

          {/* Markdown Content */}
          <div
            className="zen-content"
            dangerouslySetInnerHTML={{
              __html: convertMarkdownToHtml(page.content),
            }}
          />
        </article>

        {/* Navigation: Previous/Next */}
        {(previousPage || nextPage) && (
          <nav className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {previousPage ? (
              <Link
                href={`/documentation/${previousPage.slug}`}
                className="bg-white border border-[#eee] hover:border-[var(--zen-green)] transition-colors p-6 group"
              >
                <div className="text-sm text-gray-500 mb-2">← Previous</div>
                <div className="text-lg text-[var(--zen-heading)] group-hover:text-[var(--zen-green)] transition-colors">
                  {previousPage.title}
                </div>
              </Link>
            ) : (
              <div></div>
            )}

            {nextPage && (
              <Link
                href={`/documentation/${nextPage.slug}`}
                className="bg-white border border-[#eee] hover:border-[var(--zen-green)] transition-colors p-6 text-right group"
              >
                <div className="text-sm text-gray-500 mb-2">Next →</div>
                <div className="text-lg text-[var(--zen-heading)] group-hover:text-[var(--zen-green)] transition-colors">
                  {nextPage.title}
                </div>
              </Link>
            )}
          </nav>
        )}

        {/* All Pages Navigation */}
        <div className="mt-8 bg-[#fafafa] border border-[#eee] p-6">
          <h2 className="text-[22px] text-[var(--zen-heading)] mb-4">
            All Documentation Pages
          </h2>
          <ul className="space-y-2">
            {allPages.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/documentation/${p.slug}`}
                  className={`block py-2 px-3 rounded transition-colors ${
                    p.slug === params.slug
                      ? "bg-[#eef6e3] text-[#4f7327]"
                      : "text-gray-700 hover:bg-white"
                  }`}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

/**
 * Enhanced markdown to HTML converter
 * Supports: headings, paragraphs, links, bold, italic, code blocks, inline code, lists, images, iframes
 */
function convertMarkdownToHtml(markdown: string): string {
  let html = markdown;

  // Preserve iframes (they're already HTML)
  const iframes: string[] = [];
  html = html.replace(/(<iframe[\s\S]*?<\/iframe>)/g, (match) => {
    iframes.push(match);
    return `__IFRAME_${iframes.length - 1}__`;
  });

  // Code blocks (```...```)
  html = html.replace(/```([\s\S]*?)```/g, (_, code) => {
    return `<pre><code>${escapeHtml(code.trim())}</code></pre>`;
  });

  // Inline code (`...`)
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Images ![alt](url)
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />');

  // Headings
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");

  // Bold (**text**)
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Italic (*text*)
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Links [text](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // Unordered lists - wrap consecutive <li> tags in <ul>
  html = html.replace(/^\- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>[\s\S]*?<\/li>(?:\n<li>[\s\S]*?<\/li>)*)/gm, "<ul>$1</ul>");

  // Ordered lists - wrap consecutive <li> tags in <ol>
  html = html.replace(/^\d+\. (.+)$/gm, "<li-ordered>$1</li-ordered>");
  html = html.replace(/(<li-ordered>[\s\S]*?<\/li-ordered>(?:\n<li-ordered>[\s\S]*?<\/li-ordered>)*)/gm, "<ol>$1</ol>");
  html = html.replace(/<li-ordered>/g, "<li>").replace(/<\/li-ordered>/g, "</li>");

  // Paragraphs (lines separated by blank lines)
  html = html.split("\n\n").map((para) => {
    para = para.trim();
    // Don't wrap if already wrapped in a tag or is a placeholder
    if (para.startsWith("<") || para.startsWith("__IFRAME_") || para === "") {
      return para;
    }
    return `<p>${para.replace(/\n/g, "<br>")}</p>`;
  }).join("\n");

  // Restore iframes
  iframes.forEach((iframe, index) => {
    html = html.replace(`__IFRAME_${index}__`, iframe);
  });

  return html;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}
