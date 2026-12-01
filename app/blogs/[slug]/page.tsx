import React from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getBlogBySlugAction } from "@/app/actions/blog-actions";
import styles from "./blogDetail.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import type { Blog } from "@/types/blog";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildMetadata,
  clampDescription,
  isAboutNepal,
  NEPAL_HUB_PATH,
  organizationRef,
  parseKeywords,
  promoteBoldHeadings,
  SITE_NAME,
} from "@/lib/seo";

// Always SSR — never pre-render at build time, data is always fresh from the API
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function blogImage(blog: Blog): string | null {
  if (blog.imageUrl) return blog.imageUrl;
  if (/^[a-f\d]{24}$/i.test(blog.image || "")) return `/api/media/${blog.image}/url`;
  return blog.image || null;
}

/** Posts are written from the admin account; credit a real name instead of "Admin". */
function authorName(blog: Blog): string {
  return !blog.author || /^admin$/i.test(blog.author.trim()) ? SITE_NAME : blog.author;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const blog = await getBlogBySlugAction(resolvedParams.slug);
  if (!blog || blog.status !== "published") return { title: "Article Not Found" };

  return buildMetadata({
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.excerpt,
    path: `/blogs/${blog.slug}`,
    image: blogImage(blog),
    type: "article",
    keywords: parseKeywords(blog.metaKeywords),
    publishedTime: blog.publishedAt || blog.createdAt,
    modifiedTime: blog.updatedAt,
  });
}

function articleJsonLd(blog: Blog) {
  const image = blogImage(blog);
  const author = authorName(blog);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: clampDescription(blog.metaDescription || blog.excerpt),
    url: absoluteUrl(`/blogs/${blog.slug}`),
    mainEntityOfPage: absoluteUrl(`/blogs/${blog.slug}`),
    ...(image ? { image: absoluteUrl(image) } : {}),
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
    author:
      author === SITE_NAME
        ? { "@type": "Organization", ...organizationRef, name: SITE_NAME, url: absoluteUrl("/about") }
        : { "@type": "Person", name: author },
    publisher: organizationRef,
    articleSection: blog.category,
    keywords: parseKeywords(blog.metaKeywords).join(", ") || undefined,
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const blog = await getBlogBySlugAction(resolvedParams.slug);

  if (!blog || blog.status !== "published") {
    notFound();
  }

  const heroImage = blogImage(blog) || "/images/placeholder.jpg";

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const publishedIso = blog.publishedAt || blog.createdAt;
  // Only show "Updated" for real edits, not the save that happens right after publishing
  const wasUpdated =
    blog.updatedAt &&
    new Date(blog.updatedAt).getTime() - new Date(publishedIso).getTime() > 24 * 60 * 60 * 1000;
  const author = authorName(blog);

  return (
    <article className={styles.page}>
      <JsonLd data={articleJsonLd(blog)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Travel Guides", path: "/blogs" },
          { name: blog.title, path: `/blogs/${blog.slug}` },
        ])}
      />
      {/* Custom Scripts / Pixels */}
      {blog.customScripts && (
        <div dangerouslySetInnerHTML={{ __html: blog.customScripts }} />
      )}

      <section
        className={styles.hero}
        style={{
          backgroundImage: `linear-gradient(rgba(15,36,68,0.78), rgba(26,58,110,0.75)), url('${heroImage}')`,
        }}
      >
        <Container>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <span className={styles.heroBadge}>{blog.category}</span>
              <h1 className={styles.heroTitle}>{blog.title}</h1>
              <p className={styles.heroSubtitle}>{blog.excerpt}</p>
              <p className={styles.date}>
                By{" "}
                {author === SITE_NAME ? (
                  <Link href="/about" style={{ color: "inherit", textDecoration: "underline" }}>
                    {SITE_NAME}
                  </Link>
                ) : (
                  author
                )}{" "}
                · Published on <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
                {wasUpdated && (
                  <>
                    {" "}
                    · Updated <time dateTime={blog.updatedAt}>{formatDate(blog.updatedAt)}</time>
                  </>
                )}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container className={styles.contentWrapper}>
        <div className={styles.content}>
          <p className={styles.lead}>{blog.excerpt}</p>
          <div className={styles.body}>
            <div dangerouslySetInnerHTML={{ __html: promoteBoldHeadings(blog.content, blog.title) }} />
          </div>
          {isAboutNepal(blog.title, blog.slug) && (
            <p className={styles.lead} style={{ marginTop: 32 }}>
              Planning a Nepal trip? See our{" "}
              <Link href={NEPAL_HUB_PATH} style={{ color: "var(--accent-primary)", textDecoration: "underline" }}>
                Nepal tour packages from India
              </Link>
              .
            </p>
          )}
        </div>
      </Container>
    </article>
  );
}
