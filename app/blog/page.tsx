import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getBlogPosts, formatDate } from "../utils/getContent";
import { getLocalization } from "../utils/getLocalization";

const { siteName, seo } = getLocalization();

export const metadata: Metadata = {
  title: `Blog – ${siteName}`,
  description: seo?.blogDescription || `News and articles from ${siteName}`,
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  const posts = getBlogPosts();

  return (
    <section className="py-8">
      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        <h1 className="text-[34px] text-[var(--zen-heading)] mb-8">Blog</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {posts.map((post) => (
            <article key={post.slug} className="flex flex-col">
              <Link href={`/${post.slug}/`} className="group block">
                {post.featuredImage ? (
                  <div className="aspect-[4/3] overflow-hidden bg-[#f5f5f5] mb-4">
                    <Image
                      src={post.featuredImage}
                      alt={post.title}
                      width={600}
                      height={450}
                      sizes="(max-width: 768px) 100vw, 380px"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] mb-4 bg-[var(--zen-lavender)] flex items-center justify-center">
                    <Image src="/logo.jpg" alt="" width={120} height={104} className="opacity-80" />
                  </div>
                )}
                <h2 className="text-[20px] leading-snug text-[var(--zen-heading)] group-hover:text-[var(--zen-green)] transition-colors">
                  {post.title}
                </h2>
              </Link>
              <p className="text-sm text-[#999] mt-2">
                {formatDate(post.date)}
                {post.categories.length > 0 && <> · {post.categories.join(", ")}</>}
              </p>
              <p className="text-[#555] mt-2 text-[15px]">{post.excerpt}</p>
              <Link href={`/${post.slug}/`} className="zen-link mt-3 text-[15px]">
                Read more →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
