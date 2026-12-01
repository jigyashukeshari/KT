import {
  getAllPackages,
  getAllCategoriesAction,
} from "@/app/actions/package-actions";
import Link from "next/link";
import { Plus, MapPin } from "lucide-react";
import styles from "./packages.module.css";
import { PackageFilters } from "@/components/admin/packages/PackageFilters";
import { PackageCard } from "@/components/admin/packages/PackageCard";
import { CleanupButton } from "@/components/admin/packages/CleanupButton";

export const revalidate = 0;

interface PageProps {
  searchParams?: Promise<{
    search?: string;
    status?: string;
    categories?: string;
    page?: string;
    limit?: string;
  }>;
}

interface PackageData {
  _id?: string;
  slug: string;
  title: string;
  destination: string;
  duration: string;
  price: number;
  coverImage: string;
  coverImageUrl?: string;
  categories: string[];
  isFeatured?: boolean;
  status: string;
}

export default async function PackagesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const filters = {
    search: params?.search,
    status: params?.status,
    categories: params?.categories,
    page: params?.page ? parseInt(params.page) : 1,
    limit: params?.limit ? parseInt(params.limit) : 50,
  };

  const packages = (await getAllPackages(filters)) as unknown as PackageData[];
  const allCategories = await getAllCategoriesAction();

  // Group packages by status
  const publishedPackages = packages.filter((p) => p.status === "published");
  const draftPackages = packages.filter((p) => p.status === "draft");

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Package Management</h1>
          <p className={styles.subtitle}>
            Manage all travel packages - {publishedPackages.length} published,{" "}
            {draftPackages.length} drafts
          </p>
        </div>
        <div className={styles.headerActions}>
          <CleanupButton />
          <Link href="/admin/packages/create" className={styles.createButton}>
            <Plus size={20} />
            Create New Package
          </Link>
        </div>
      </header>

      <PackageFilters categories={allCategories} />

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{packages.length}</div>
          <div className={styles.statLabel}>Total Packages</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{publishedPackages.length}</div>
          <div className={styles.statLabel}>Published</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{draftPackages.length}</div>
          <div className={styles.statLabel}>Drafts</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>
            {packages.filter((p) => p.isFeatured).length}
          </div>
          <div className={styles.statLabel}>Featured</div>
        </div>
      </div>

      <div className={styles.packageGrid}>
        {packages.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <MapPin size={48} />
            </div>
            <h3>No packages found</h3>
            <p>
              {params?.search || params?.status || params?.categories
                ? "Try adjusting your filters"
                : "Get started by creating your first travel package"}
            </p>
            <Link href="/admin/packages/create" className={styles.createButton}>
              <Plus size={20} />
              Create First Package
            </Link>
          </div>
        ) : (
          packages.map((pkg) => (
            <PackageCard key={pkg._id || pkg.slug} pkg={pkg} />
          ))
        )}
      </div>
    </div>
  );
}
