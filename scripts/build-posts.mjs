// Turns the blog posts written as Markdown files in /posts into configs/blog-posts-md.json.
// Runs automatically before every build ("npm run build"), also on Cloudflare.
//
// A post file looks like this (posts/my-new-post.md -> https://<site>/my-new-post/):
//
//   ---
//   title: My New Post
//   date: 2026-12-10
//   image: /blog/my-new-post.jpg
//   categories: WordPress, Design
//   ---
//   The text of the post. **Bold**, *italic*, [links](https://example.com), ## headings, - lists,
//   ![image description](/blog/another-image.jpg)
//
// Files whose name starts with "_" (like _example.md) are ignored.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsDir = path.join(root, "posts");
const outFile = path.join(root, "configs", "blog-posts-md.json");
const fail = (msg) => {
  console.error(`\n[blog posts] ERROR: ${msg}\n`);
  process.exit(1);
};

const files = fs.existsSync(postsDir)
  ? fs.readdirSync(postsDir).filter((f) => f.toLowerCase().endsWith(".md") && !f.startsWith("_") && f.toLowerCase() !== "readme.md")
  : [];

// Slugs already used by migrated posts, pages and products: a new post must not reuse them
const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : []);
const taken = new Set([
  ...readJson(path.join(root, "configs", "blog-posts.json")).map((p) => p.slug),
  ...readJson(path.join(root, "configs", "pages.json")).map((p) => p.slug),
  "blog", "products", "product", "documentation", "about", "contact", "cart", "checkout", "api",
]);

const posts = files.map((file) => {
  const raw = fs.readFileSync(path.join(postsDir, file), "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) fail(`${file}: the file must start with a "---" block (title, date ...) and the block must end with "---".`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^\s*([A-Za-z]+)\s*:\s*(.*?)\s*$/);
    if (kv) meta[kv[1].toLowerCase()] = kv[2].replace(/^["']|["']$/g, "");
  }
  const slug = (meta.slug || file.replace(/\.md$/i, "")).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!meta.title) fail(`${file}: "title:" is missing.`);
  if (!/^\d{4}-\d{2}-\d{2}/.test(meta.date || "")) fail(`${file}: "date:" is missing or not in the form 2026-12-31.`);
  if (taken.has(slug)) fail(`${file}: the address "/${slug}/" is already used by another post or page. Rename the file.`);
  taken.add(slug);
  if (meta.image && !meta.image.startsWith("http") && !fs.existsSync(path.join(root, "public", meta.image))) {
    fail(`${file}: the image "${meta.image}" was not found. Upload it to the public/blog folder first (the name must match exactly, including capital letters).`);
  }
  const content = marked.parse(m[2].trim());
  const text = content
    .replace(/<\/(p|h\d|li|ul|ol|blockquote)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const date = meta.date.length === 10 ? `${meta.date}T09:00:00` : meta.date;
  return {
    slug,
    title: meta.title,
    date,
    modified: date,
    categories: (meta.categories || "").split(",").map((c) => c.trim()).filter(Boolean),
    featuredImage: meta.image || "",
    excerpt: meta.excerpt || (text.length > 170 ? text.slice(0, 170).replace(/\s\S*$/, "") + "…" : text),
    content,
  };
});

fs.writeFileSync(outFile, JSON.stringify(posts, null, 2) + "\n");
console.log(`[blog posts] ${posts.length} post(s) from the posts folder.`);
