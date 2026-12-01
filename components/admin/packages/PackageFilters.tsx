"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Filter, X } from "lucide-react";
import styles from "./PackageFilters.module.css";

interface PackageFiltersProps {
  categories: string[];
}

export function PackageFilters({ categories }: PackageFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || "",
  );
  const [selectedStatus, setSelectedStatus] = useState(
    searchParams.get("status") || "",
  );
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("categories") || "",
  );
  const [showFilters, setShowFilters] = useState(false);

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (searchQuery) params.set("search", searchQuery);
    if (selectedStatus) params.set("status", selectedStatus);
    if (selectedCategory) params.set("categories", selectedCategory);

    startTransition(() => {
      router.push(`/admin/packages?${params.toString()}`);
    });
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedStatus("");
    setSelectedCategory("");
    startTransition(() => {
      router.push("/admin/packages");
    });
  };

  const hasActiveFilters = searchQuery || selectedStatus || selectedCategory;

  return (
    <div className={styles.container}>
      <div className={styles.searchBar}>
        <div className={styles.searchBox}>
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by title, destination..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            className={styles.searchInput}
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                applyFilters();
              }}
              className={styles.clearButton}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`${styles.filterButton} ${hasActiveFilters ? styles.filterActive : ""}`}
        >
          <Filter size={20} />
          Filters
          {hasActiveFilters && <span className={styles.filterBadge} />}
        </button>

        <button
          onClick={applyFilters}
          className={styles.applyButton}
          disabled={isPending}
        >
          {isPending ? "Searching..." : "Search"}
        </button>
      </div>

      {showFilters && (
        <div className={styles.filtersPanel}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className={styles.clearFiltersButton}
            >
              <X size={16} />
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
