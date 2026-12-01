import Link from "next/link";
import Image from "next/image";
import { getBlogsPaginatedAction } from "@/app/actions/blog-actions";
import { Plus, Edit, Search, Eye, Calendar, Clock, Tag } from "lucide-react";
import DeleteBlogButton from "@/components/admin/blogs/DeleteBlogButton";
import BlogStatusToggle from "@/components/admin/blogs/BlogStatusToggle";
import styles from "./admin-blogs.module.css";

interface AdminBlogsPageProps {
  searchParams: Promise<{
    page?: string;
    q?: string;
    status?: "draft" | "published";
  }>;
}

export default async function AdminBlogsPage({
  searchParams,
}: AdminBlogsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1") || 1);
  const search = params.q || "";
  const status = params.status;

  const { data: blogs, pagination } = await getBlogsPaginatedAction({
    sortBy: "createdAt",
    sortOrder: "desc",
    page,
    limit: 12,
    search: search || undefined,
    status,
  });

  const resolveImage = (image: string, imageUrl?: string) => {
    if (imageUrl) return imageUrl;
    if (/^[a-f\d]{24}$/i.test(image || "")) return `/api/media/${image}/url`;
    return image || "/images/placeholder.jpg";
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Blog Management</h1>
          <p className={styles.subtitle}>
            {pagination.total} {pagination.total === 1 ? "article" : "articles"} • Manage your travel stories and guides
          </p>
        </div>
        <Link href="/admin/blogs/create" className={styles.createButton}>
          <Plus size={20} strokeWidth={2.5} />
          <span>Create Article</span>
        </Link>
      </div>

      <div className={styles.filterCard}>
        <form className={styles.toolbar} action="/admin/blogs" method="GET">
          <div className={styles.searchGroup}>
            <Search size={18} className={styles.searchIcon} />
            <input
              name="q"
              defaultValue={search}
              placeholder="Search articles by title, excerpt, or content..."
              className={styles.searchInput}
            />
          </div>
          <div className={styles.filterGroup}>
            <select
              name="status"
              defaultValue={status || ""}
              className={styles.filterSelect}
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button type="submit" className={styles.applyButton}>
              Apply Filters
            </button>
          </div>
        </form>
      </div>

      {blogs.length > 0 ? (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.thArticle}>Article Details</th>
                <th className={styles.thMeta}>Category & Tags</th>
                <th className={styles.thDate}>Published Date</th>
                <th className={styles.thStatus}>Status</th>
                <th className={styles.thActions}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((blog) => (
                <tr key={blog._id || blog.id} className={styles.tableRow}>
                  <td className={styles.tdArticle}>
                    <div className={styles.articleColumn}>
                      <div className={styles.articleThumb}>
                        <Image
                          src={resolveImage(blog.image, blog.imageUrl)}
                          alt={blog.title}
                          fill
                          sizes="80px"
                          className={styles.thumbImage}
                          unoptimized
                        />
                      </div>
                      <div className={styles.articleInfo}>
                        <h3 className={styles.articleTitle}>{blog.title}</h3>
                        <div className={styles.articleMeta}>
                          <span className={styles.metaItem}>
                            <Tag size={13} />
                            {blog.slug}
                          </span>
                          <span className={styles.metaItem}>
                            <Clock size={13} />
                            {blog.readingTime || "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className={styles.tdMeta}>
                    <div className={styles.badgeGroup}>
                      <span className={styles.badgeSegment}>{blog.segment}</span>
                      <span className={styles.badgeCategory}>{blog.category}</span>
                    </div>
                  </td>
                  <td className={styles.tdDate}>
                    <div className={styles.dateColumn}>
                      <Calendar size={15} className={styles.dateIcon} />
                      <span>
                        {new Date(
                          blog.publishedAt || blog.createdAt,
                        ).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </td>
                  <td className={styles.tdStatus}>
                    <BlogStatusToggle id={blog.id} status={blog.status} />
                  </td>
                  <td className={styles.tdActions}>
                    <div className={styles.actionButtons}>
                      <Link
                        href={`/blogs/${blog.slug}`}
                        target="_blank"
                        className={`${styles.actionBtn} ${styles.viewBtn}`}
                        title="View Public Page"
                      >
                        <Eye size={16} />
                      </Link>
                      <Link
                        href={`/admin/blogs/${blog._id || blog.id}`}
                        className={`${styles.actionBtn} ${styles.editBtn}`}
                        title="Edit Article"
                      >
                        <Edit size={16} />
                      </Link>
                      <DeleteBlogButton id={blog._id || blog.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📝</div>
          <h3 className={styles.emptyTitle}>No Articles Found</h3>
          <p className={styles.emptyText}>
            {search || status
              ? "Try adjusting your filters to find what you're looking for."
              : "Get started by creating your first blog article!"}
          </p>
          {!search && !status && (
            <Link href="/admin/blogs/create" className={styles.emptyButton}>
              <Plus size={18} />
              Create Your First Article
            </Link>
          )}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className={styles.paginationWrapper}>
          <div className={styles.paginationInfo}>
            Showing {((page - 1) * 12) + 1} - {Math.min(page * 12, pagination.total)} of {pagination.total} articles
          </div>
          <div className={styles.paginationControls}>
            <Link
              href={`/admin/blogs?page=${Math.max(1, page - 1)}${search ? `&q=${encodeURIComponent(search)}` : ""}${status ? `&status=${status}` : ""}`}
              className={`${styles.pageBtn} ${page === 1 ? styles.disabled : ""}`}
              aria-disabled={page === 1}
            >
              ← Previous
            </Link>
            <div className={styles.pageNumbers}>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <Link
                    key={pageNum}
                    href={`/admin/blogs?page=${pageNum}${search ? `&q=${encodeURIComponent(search)}` : ""}${status ? `&status=${status}` : ""}`}
                    className={`${styles.pageNum} ${page === pageNum ? styles.activeNum : ""}`}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </div>
            <Link
              href={`/admin/blogs?page=${Math.min(pagination.totalPages, page + 1)}${search ? `&q=${encodeURIComponent(search)}` : ""}${status ? `&status=${status}` : ""}`}
              className={`${styles.pageBtn} ${page >= pagination.totalPages ? styles.disabled : ""}`}
              aria-disabled={page >= pagination.totalPages}
            >
              Next →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
