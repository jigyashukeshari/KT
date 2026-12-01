"use client";

import { useEffect, useState, useCallback } from "react";
import { Enquiry } from "@/types/enquiry";
import { AuthService } from "@/lib/utils/auth-client";
import EnquiryRow from "@/components/admin/enquiries/EnquiryRow";
import ExportEnquiriesButton from "@/components/admin/enquiries/ExportEnquiriesButton";
import EnquiryDetailModal from "@/components/admin/enquiries/EnquiryDetailModal";
import styles from "./enquiries.module.css";
import {
  Search,
  InboxIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface Stats {
  total: number;
  newCount: number;
  pendingCount: number;
  contactedCount: number;
  hotCount: number;
}

const LIMIT = 15;

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [stats, setStats] = useState<Stats>({
    total: 0,
    newCount: 0,
    pendingCount: 0,
    contactedCount: 0,
    hotCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);

  // Fetch stats once (no filters, large limit for accurate counts)
  const fetchStats = useCallback(async () => {
    try {
      const response = await AuthService.fetchWithAuth(
        `/api/enquiries?limit=1000&page=1`,
      );
      const data = await response.json();
      if (response.ok && data.success) {
        const all: Enquiry[] = data.data;
        setStats({
          total: data.pagination.total,
          newCount: all.filter((e) => e.status === "new").length,
          pendingCount: all.filter((e) => e.status === "pending").length,
          contactedCount: all.filter((e) => e.status === "contacted").length,
          hotCount: all.filter((e) => e.status === "hot").length,
        });
      }
    } catch {
      // Stats fetch failure is non-critical
    }
  }, []);

  // Fetch paginated + filtered enquiries
  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", currentPage.toString());
      params.set("limit", LIMIT.toString());
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);

      const response = await AuthService.fetchWithAuth(
        `/api/enquiries?${params.toString()}`,
      );
      const data = await response.json();

      if (response.ok && data.success) {
        setEnquiries(data.data);
        setPagination(data.pagination);
      } else {
        setEnquiries([]);
      }
    } catch {
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, statusFilter]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleSearchClear = () => {
    setSearchInput("");
    setSearch("");
  };

  const handleDeleted = (id: string) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    fetchStats();
  };

  const handleStatusChanged = (id: string, newStatus: Enquiry["status"]) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e)),
    );
    if (selectedEnquiry?.id === id) {
      setSelectedEnquiry((prev) =>
        prev ? { ...prev, status: newStatus } : null,
      );
    }
    fetchStats();
  };

  const renderPageButtons = () => {
    const pages: (number | "...")[] = [];
    const total = pagination.totalPages;
    const cur = currentPage;

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (cur > 3) pages.push("...");
      for (
        let i = Math.max(2, cur - 1);
        i <= Math.min(total - 1, cur + 1);
        i++
      ) {
        pages.push(i);
      }
      if (cur < total - 2) pages.push("...");
      pages.push(total);
    }

    return pages.map((p, idx) =>
      p === "..." ? (
        <span
          key={`dots-${idx}`}
          style={{ padding: "0 0.25rem", color: "#94a3b8" }}
        >
          …
        </span>
      ) : (
        <button
          key={p}
          className={`${styles.pageBtn} ${currentPage === p ? styles.pageBtnActive : ""}`}
          onClick={() => setCurrentPage(p as number)}
        >
          {p}
        </button>
      ),
    );
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Enquiries</h1>
          <p className={styles.subtitle}>
            {stats.total} total enquiries · Track, prioritize and respond to
            customers
          </p>
        </div>
        <div className={styles.headerActions}>
          <ExportEnquiriesButton />
        </div>
      </header>

      {/* Stat Cards */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total</div>
          <div className={styles.statValue}>{stats.total}</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardNew}`}>
          <div className={styles.statLabel}>New</div>
          <div className={styles.statValue}>{stats.newCount}</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardPending}`}>
          <div className={styles.statLabel}>Pending</div>
          <div className={styles.statValue}>{stats.pendingCount}</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardContacted}`}>
          <div className={styles.statLabel}>Contacted</div>
          <div className={styles.statValue}>{stats.contactedCount}</div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardHot}`}>
          <div className={styles.statLabel}>Hot Leads</div>
          <div className={styles.statValue}>{stats.hotCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filterCard}>
        <form className={styles.toolbar} onSubmit={handleSearchSubmit}>
          <div className={styles.searchGroup}>
            <Search size={16} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder="Search by name, email, phone, destination..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleSearchClear}
                style={{
                  position: "absolute",
                  right: "0.75rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#94a3b8",
                  fontSize: "1.25rem",
                  lineHeight: 1,
                }}
                title="Clear search"
              >
                ×
              </button>
            )}
          </div>
          <select
            className={styles.filterSelect}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="pending">Pending</option>
            <option value="contacted">Contacted</option>
            <option value="hot">Hot Lead</option>
            <option value="warm">Warm Lead</option>
            <option value="cold">Cold</option>
          </select>
          <button
            type="submit"
            style={{
              padding: "0.75rem 1.25rem",
              background: "#f97316",
              color: "white",
              border: "none",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner} />
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
              Loading enquiries...
            </p>
          </div>
        ) : enquiries.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <InboxIcon size={32} />
            </div>
            <h3 className={styles.emptyTitle}>No enquiries found</h3>
            <p className={styles.emptySubtitle}>
              {search || statusFilter
                ? "Try adjusting your search or filter."
                : "No enquiries have been submitted yet."}
            </p>
          </div>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name / Destination</th>
                  <th>Contact Info</th>
                  <th>Services</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <EnquiryRow
                    key={enquiry.id}
                    enquiry={enquiry}
                    onView={(e) => setSelectedEnquiry(e)}
                    onDeleted={handleDeleted}
                    onStatusChanged={handleStatusChanged}
                  />
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className={styles.pagination}>
                <p className={styles.paginationInfo}>
                  Showing {(currentPage - 1) * LIMIT + 1}–
                  {Math.min(currentPage * LIMIT, pagination.total)} of{" "}
                  {pagination.total} enquiries
                </p>
                <div className={styles.paginationControls}>
                  <button
                    className={styles.pageBtn}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {renderPageButtons()}
                  <button
                    className={styles.pageBtn}
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(pagination.totalPages, p + 1),
                      )
                    }
                    disabled={currentPage === pagination.totalPages}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedEnquiry && (
        <EnquiryDetailModal
          enquiry={selectedEnquiry}
          onClose={() => setSelectedEnquiry(null)}
          onDeleted={handleDeleted}
          onStatusChanged={handleStatusChanged}
        />
      )}
    </div>
  );
}
