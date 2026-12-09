import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getBlogPosts,
  getBlogPostBySlug,
  getContentPages,
  getContentPageBySlug,
  formatDate,
} from "../utils/getContent";
import { getLocalization } from "../utils/getLocalization";
import { isNoindexSlug, NOINDEX } from "../utils/seoNoindex";

type Params = Promise<{ slug: string }>;

// Non-Latin addresses (e.g. Cyrillic) arrive URL-encoded: decode before looking the post/page up
const decodeSlug = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

const localeData = getLocalization();

// Only the migrated WordPress posts/pages exist at the root; everything else is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...getBlogPosts().map((p) => ({ slug: p.slug })),
    ...getContentPages().map((p) => ({ slug: p.slug })),
  ];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const post = getBlogPostBySlug(slug);
  const page = post ? undefined : getContentPageBySlug(slug);
  const item = post || page;
  if (!item) return { title: "Page Not Found" };

  const description = post ? post.excerpt : page!.description;
  return {
    title: `${item.title} – ${localeData.siteName}`,
    description,
    alternates: { canonical: `/${item.slug}/` },
    ...(isNoindexSlug(item.slug) ? { robots: NOINDEX } : {}),
    openGraph: {
      title: item.title,
      description,
      url: `/${item.slug}/`,
      type: post ? "article" : "website",
      ...(item.featuredImage ? { images: [item.featuredImage] } : {}),
      ...(post ? { publishedTime: post.date, modifiedTime: post.modified } : {}),
    },
  };
}

export default async function ContentPage({ params }: { params: Params }) {
  const slug = decodeSlug((await params).slug);
  const post = getBlogPostBySlug(slug);
  const page = post ? undefined : getContentPageBySlug(slug);
  const item = post || page;
  if (!item) notFound();

  return (
    <section className="py-8">
      <article className="max-w-[900px] mx-auto px-4 md:px-6">
        {post && (
          <nav className="mb-6 text-sm">
            <Link href="/blog/" className="zen-link">
              ← Back to Blog
            </Link>
          </nav>
        )}

        <h1 className="text-[30px] md:text-[34px] leading-tight text-[var(--zen-heading)]">{item.title}</h1>
        {post && (
          <p className="text-sm text-[#999] mt-3">
            {formatDate(post.date)}
            {post.categories.length > 0 && <> · {post.categories.join(", ")}</>}
          </p>
        )}

        {/* Featured image only if the content does not already start with it */}
        {item.featuredImage && !item.content.includes(item.featuredImage) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.featuredImage} alt={item.title} className="w-full h-auto mt-6" />
        )}

        <div className="zen-content mt-6" dangerouslySetInnerHTML={{ __html: item.content }} />

        {post && (
          <div className="mt-12 border-t border-[#eee] pt-6 flex flex-wrap gap-3">
            <Link href="/blog/" className="btn-zen-grey">
              ← All Posts
            </Link>
            <Link href="/products/" className="btn-zen">
              Browse WordPress Themes
            </Link>
          </div>
        )}
      </article>
    </section>
  );
}
