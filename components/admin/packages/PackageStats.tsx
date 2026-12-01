"use client";

import { useEffect, useState } from "react";
import { getPackageStatsAction } from "@/app/actions/package-actions";
import {
  TrendingUp,
  Eye,
  ShoppingCart,
  Package,
  Loader2,
  Crown,
  Star,
  FileEdit,
  Archive,
  ChevronRight,
  BarChart3,
  AlertCircle,
  Hash,
  Flame,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PackageStatsData {
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
  popular: number;
  topViewed: Array<{
    _id: string;
    title: string;
    slug: string;
    viewCount: number;
  }>;
  topBooked: Array<{
    _id: string;
    title: string;
    slug: string;
    bookingCount: number;
  }>;
}

export function PackageStats() {
  const [stats, setStats] = useState<PackageStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setIsLoading(true);
        const data = await getPackageStatsAction();
        if (data) {
          setStats(data as unknown as PackageStatsData);
        } else {
          setError("Failed to load statistics");
        }
      } catch (err: unknown) {
        console.error("Stats error:", err);
        setError("An error occurred while loading statistics");
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200/80 bg-white py-20 shadow-sm">
        <div className="rounded-full bg-indigo-50 p-4 ring-1 ring-indigo-100">
          <Loader2 size={24} className="animate-spin text-indigo-500" />
        </div>
        <p className="text-sm font-medium text-gray-400">
          Loading package statistics…
        </p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50/50 py-16 shadow-sm">
        <div className="rounded-full bg-red-100 p-3 ring-1 ring-red-200">
          <AlertCircle size={22} className="text-red-500" />
        </div>
        <p className="text-sm font-semibold text-red-600">
          {error || "Failed to load statistics"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-1 rounded-lg bg-red-100 px-4 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  const miniStats = [
    {
      label: "Total",
      value: stats.total,
      icon: Package,
      color: "indigo" as const,
    },
    {
      label: "Published",
      value: stats.published,
      icon: TrendingUp,
      color: "emerald" as const,
    },
    {
      label: "Draft",
      value: stats.draft,
      icon: FileEdit,
      color: "amber" as const,
    },
    {
      label: "Archived",
      value: stats.archived,
      icon: Archive,
      color: "slate" as const,
    },
    {
      label: "Featured",
      value: stats.featured,
      icon: Star,
      color: "purple" as const,
    },
    {
      label: "Popular",
      value: stats.popular,
      icon: Flame,
      color: "rose" as const,
    },
  ];

  const colorConfig = {
    indigo: {
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      ring: "ring-indigo-100",
      accent: "bg-indigo-500",
    },
    emerald: {
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      ring: "ring-emerald-100",
      accent: "bg-emerald-500",
    },
    amber: {
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      ring: "ring-amber-100",
      accent: "bg-amber-500",
    },
    slate: {
      iconBg: "bg-slate-100",
      iconColor: "text-slate-600",
      ring: "ring-slate-200",
      accent: "bg-slate-500",
    },
    purple: {
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      ring: "ring-purple-100",
      accent: "bg-purple-500",
    },
    rose: {
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      ring: "ring-rose-100",
      accent: "bg-rose-500",
    },
  };

  const maxViews =
    stats.topViewed.length > 0
      ? Math.max(...stats.topViewed.map((p) => p.viewCount))
      : 1;
  const maxBookings =
    stats.topBooked.length > 0
      ? Math.max(...stats.topBooked.map((p) => p.bookingCount))
      : 1;

  return (
    <div className="space-y-5">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-2.5 ring-1 ring-purple-100">
            <BarChart3 size={16} className="text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Package Statistics
            </h2>
            <p className="text-xs text-gray-400">
              Performance overview &amp; rankings
            </p>
          </div>
        </div>
        <Link
          href="/admin/packages"
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-600 ring-1 ring-purple-100 transition-all duration-200 hover:bg-purple-100 hover:text-purple-700 hover:shadow-sm"
        >
          All Packages
          <ChevronRight size={13} />
        </Link>
      </div>

      {/* Mini stat cards */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {miniStats.map((s) => {
          const cfg = colorConfig[s.color];
          return (
            <div
              key={s.label}
              className="group relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-200/50"
            >
              <div className="absolute inset-0 bg-linear-to-br from-white via-white to-gray-50/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative z-10">
                <div
                  className={cn(
                    "mb-3 inline-flex rounded-xl p-2 ring-1 transition-transform duration-300 group-hover:scale-110",
                    cfg.iconBg,
                    cfg.ring
                  )}
                >
                  <s.icon size={15} className={cfg.iconColor} strokeWidth={2.2} />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {s.label}
                </p>
                <p className="mt-0.5 text-2xl font-extrabold tabular-nums tracking-tight text-gray-900">
                  {s.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Top viewed & booked tables */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Top Viewed */}
        <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
            <div className="rounded-xl bg-blue-50 p-2 ring-1 ring-blue-100">
              <Eye size={15} className="text-blue-600" strokeWidth={2.2} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Top Viewed Packages
              </h3>
              <p className="text-[10px] text-gray-400">
                By total page views
              </p>
            </div>
          </div>

          <div className="divide-y divide-gray-50">
            {stats.topViewed && stats.topViewed.length > 0 ? (
              stats.topViewed.map((pkg, idx) => {
                const pct = (pkg.viewCount / maxViews) * 100;
                return (
                  <Link
                    key={pkg._id}
                    href={`/admin/packages/${pkg.slug}`}
                    className="group relative flex items-center gap-3.5 px-5 py-3.5 transition-colors duration-200 hover:bg-blue-50/40"
                  >
                    {/* Progress bar background */}
                    <div
                      className="absolute inset-y-0 left-0 bg-blue-50/50 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />

                    <div className="relative z-10 flex items-center gap-3.5 w-full">
                      {/* Rank badge */}
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums",
                          idx === 0
                            ? "bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-sm shadow-amber-200"
                            : idx === 1
                              ? "bg-linear-to-br from-gray-300 to-gray-400 text-white shadow-sm shadow-gray-200"
                              : idx === 2
                                ? "bg-linear-to-br from-orange-300 to-orange-400 text-white shadow-sm shadow-orange-200"
                                : "bg-gray-100 text-gray-500 ring-1 ring-gray-200"
                        )}
                      >
                        {idx < 3 ? (
                          <Crown size={13} />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-gray-800 transition-colors group-hover:text-blue-700">
                          {pkg.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <Eye size={10} className="text-gray-300" />
                          <span className="text-[11px] font-medium tabular-nums text-gray-400">
                            {pkg.viewCount.toLocaleString()} views
                          </span>
                        </div>
                      </div>

                      {/* Arrow */}
                      <ChevronRight
                        size={14}
                        className="shrink-0 text-gray-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-blue-400"
                      />
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <div className="rounded-full bg-gray-100 p-3">
                  <Eye size={18} className="text-gray-300" />
                </div>
                <p className="text-xs font-medium text-gray-400">
                  No view data available yet
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Top Booked */}
        <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
            <div className="rounded-xl bg-emerald-50 p-2 ring-1 ring-emerald-100">
              <ShoppingCart
                size={15}
                className="text-emerald-600"
                strokeWidth={2.2}
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Top Booked Packages
              </h3>
              <p className="text-[10px] text-gray-400">
                By total bookings
              </p>
            </div>
          </div>

          <div className="divide-y divide-gray-50">
            {stats.topBooked && stats.topBooked.length > 0 ? (
              stats.topBooked.map((pkg, idx) => {
                const pct = (pkg.bookingCount / maxBookings) * 100;
                return (
                  <Link
                    key={pkg._id}
                    href={`/admin/packages/${pkg.slug}`}
                    className="group relative flex items-center gap-3.5 px-5 py-3.5 transition-colors duration-200 hover:bg-emerald-50/40"
                  >
                    {/* Progress bar background */}
                    <div
                      className="absolute inset-y-0 left-0 bg-emerald-50/50 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />

                    <div className="relative z-10 flex w-full items-center gap-3.5">
                      {/* Rank badge */}
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums",
                          idx === 0
                            ? "bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-sm shadow-amber-200"
                            : idx === 1
                              ? "bg-linear-to-br from-gray-300 to-gray-400 text-white shadow-sm shadow-gray-200"
                              : idx === 2
                                ? "bg-linear-to-br from-orange-300 to-orange-400 text-white shadow-sm shadow-orange-200"
                                : "bg-gray-100 text-gray-500 ring-1 ring-gray-200"
                        )}
                      >
                        {idx < 3 ? (
                          <Crown size={13} />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-gray-800 transition-colors group-hover:text-emerald-700">
                          {pkg.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <ShoppingCart size={10} className="text-gray-300" />
                          <span className="text-[11px] font-medium tabular-nums text-gray-400">
                            {pkg.bookingCount.toLocaleString()} bookings
                          </span>
                        </div>
                      </div>

                      {/* Arrow */}
                      <ChevronRight
                        size={14}
                        className="shrink-0 text-gray-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-400"
                      />
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <div className="rounded-full bg-gray-100 p-3">
                  <ShoppingCart size={18} className="text-gray-300" />
                </div>
                <p className="text-xs font-medium text-gray-400">
                  No booking data available yet
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}