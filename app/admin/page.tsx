import React from "react";
import Link from "next/link";
import {
  Users,
  Briefcase,
  TrendingUp,
  Globe,
  Building,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  MessageSquare,
  Eye,
  UserCheck,
  CalendarDays,
  ChevronRight,
  BarChart3,
  Zap,
  Clock,
  Monitor,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getEnquiries } from "@/lib/services/enquiry-service";
import { getAllPackages } from "@/lib/services/package.service";
import { getAllBlogs } from "@/lib/services/blog.service";
import { getAllHotels } from "@/lib/services/hotel-service";
import { getApplications, getJobs } from "@/lib/services/career-service";
import { getVisitorStats } from "@/lib/services/visitor-service";
import DashboardCharts from "@/components/admin/DashboardCharts";
import RecentActivity from "@/components/admin/RecentActivity";
import { PackageStats } from "@/components/admin/packages/PackageStats";
import type { Enquiry } from "@/types/enquiry";
import type { Application, Job } from "@/types/career";

export const dynamic = "force-dynamic";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

export default async function AdminDashboard() {
  const [
    enquiriesRes,
    packagesRes,
    blogsRes,
    hotelsRes,
    applicationsRes,
    jobsRes,
    visitorStats,
  ] = await Promise.all([
    getEnquiries(),
    getAllPackages(),
    getAllBlogs(),
    getAllHotels(),
    getApplications(),
    getJobs(),
    getVisitorStats(),
  ]);

  const unwrap = <T,>(res: unknown): T[] => {
    if (!res) return [];
    if (Array.isArray(res)) return res as T[];
    if (typeof res === "object" && res !== null) {
      const r = res as Record<string, unknown>;
      if ("data" in r && Array.isArray(r.data)) return r.data as T[];
    }
    return [];
  };

  const enquiries = unwrap<Enquiry>(enquiriesRes);
  const packages = unwrap<Record<string, unknown>>(packagesRes);
  const blogs = unwrap<Record<string, unknown>>(blogsRes);
  const hotels = unwrap<Record<string, unknown>>(hotelsRes);
  const applications = unwrap<Application>(applicationsRes);
  const jobs = unwrap<Job>(jobsRes);

  const activePackages = packages.filter(
    (p) => p.status === "published"
  ).length;
  const publishedBlogs = blogs.filter((b) => b.status === "published").length;
  const activeHotels = hotels.filter((h) => h.status === "active").length;
  const newEnquiries = enquiries.filter((e) => e.status === "new").length;
  const activeJobs = jobs.filter((j) => j.status === "active").length;
  const growth = visitorStats.weeklyGrowth ?? 0;
  const greeting = getGreeting();

  type StatColor = "indigo" | "blue" | "green" | "purple" | "orange" | "teal";
  interface Stat {
    label: string;
    value: string;
    sub: string;
    icon: React.ElementType;
    color: StatColor;
    growthType?: "up" | "down" | "neutral";
    href: string;
  }

  const colorMap: Record<
    StatColor,
    {
      bg: string;
      text: string;
      ring: string;
      iconBg: string;
      border: string;
      badge: string;
      badgeText: string;
    }
  > = {
    indigo: {
      bg: "bg-indigo-50/80",
      text: "text-indigo-600",
      ring: "ring-indigo-100",
      iconBg: "bg-indigo-100",
      border: "border-l-indigo-500",
      badge: "bg-indigo-50",
      badgeText: "text-indigo-600",
    },
    blue: {
      bg: "bg-blue-50/80",
      text: "text-blue-600",
      ring: "ring-blue-100",
      iconBg: "bg-blue-100",
      border: "border-l-blue-500",
      badge: "bg-blue-50",
      badgeText: "text-blue-600",
    },
    green: {
      bg: "bg-emerald-50/80",
      text: "text-emerald-600",
      ring: "ring-emerald-100",
      iconBg: "bg-emerald-100",
      border: "border-l-emerald-500",
      badge: "bg-emerald-50",
      badgeText: "text-emerald-600",
    },
    purple: {
      bg: "bg-purple-50/80",
      text: "text-purple-600",
      ring: "ring-purple-100",
      iconBg: "bg-purple-100",
      border: "border-l-purple-500",
      badge: "bg-purple-50",
      badgeText: "text-purple-600",
    },
    orange: {
      bg: "bg-orange-50/80",
      text: "text-orange-600",
      ring: "ring-orange-100",
      iconBg: "bg-orange-100",
      border: "border-l-orange-500",
      badge: "bg-orange-50",
      badgeText: "text-orange-600",
    },
    teal: {
      bg: "bg-teal-50/80",
      text: "text-teal-600",
      ring: "ring-teal-100",
      iconBg: "bg-teal-100",
      border: "border-l-teal-500",
      badge: "bg-teal-50",
      badgeText: "text-teal-600",
    },
  };

  const stats: Stat[] = [
    {
      label: "Total Visitors",
      value: visitorStats.totalVisitors.toLocaleString("en-IN"),
      sub: `Today: ${visitorStats.todayVisitors ?? 0}`,
      icon: Globe,
      color: "indigo",
      growthType: growth > 0 ? "up" : growth < 0 ? "down" : "neutral",
      href: "#visitors",
    },
    {
      label: "Enquiries",
      value: enquiries.length.toLocaleString("en-IN"),
      sub: `${newEnquiries} new`,
      icon: MessageSquare,
      color: "blue",
      growthType: newEnquiries > 0 ? "up" : "neutral",
      href: "/admin/enquiries",
    },
    {
      label: "Active Packages",
      value: activePackages.toString(),
      sub: `${packages.length} total`,
      icon: Briefcase,
      color: "purple",
      href: "/admin/packages",
    },
    {
      label: "Hotels",
      value: activeHotels.toString(),
      sub: `${hotels.length} total`,
      icon: Building,
      color: "orange",
      href: "/admin/hotels",
    },
    {
      label: "Blog Posts",
      value: publishedBlogs.toString(),
      sub: `${blogs.length} total`,
      icon: FileText,
      color: "teal",
      href: "/admin/blogs",
    },
    {
      label: "Applications",
      value: applications.length.toLocaleString("en-IN"),
      sub: `${activeJobs} active jobs`,
      icon: UserCheck,
      color: "green",
      growthType: applications.length > 0 ? "up" : "neutral",
      href: "/admin/careers",
    },
  ];

  const quickActions = [
    {
      label: "New Package",
      href: "/admin/packages/create",
      icon: Briefcase,
      desc: "Create travel package",
      color: "text-purple-600",
      bg: "bg-purple-50 group-hover:bg-purple-100",
    },
    {
      label: "Write Blog",
      href: "/admin/blogs/create",
      icon: FileText,
      desc: "Publish new article",
      color: "text-teal-600",
      bg: "bg-teal-50 group-hover:bg-teal-100",
    },
    {
      label: "Add Hotel",
      href: "/admin/hotels/create",
      icon: Building,
      desc: "List a property",
      color: "text-orange-600",
      bg: "bg-orange-50 group-hover:bg-orange-100",
    },
    {
      label: "Enquiries",
      href: "/admin/enquiries",
      icon: MessageSquare,
      desc: "View all messages",
      color: "text-blue-600",
      bg: "bg-blue-50 group-hover:bg-blue-100",
    },
  ];

  const todayDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-350 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* ─── Header ────────────────────────────────────── */}
        <header className="rounded-2xl border border-gray-200 bg-white px-6 py-6 md:px-8 md:py-7 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Admin Dashboard
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                {greeting}
              </h1>
              <p className="max-w-lg text-sm text-gray-500">
                Business overview with visitors, enquiries, content and hiring insights.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs font-medium text-gray-600">
                <CalendarDays size={13} className="text-indigo-500" />
                {todayDate}
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-600">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                System Live
              </div>
            </div>
          </div>
        </header>

        {/* ─── Stats Grid ────────────────────────────────── */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
          {stats.map((stat, idx) => {
            const c = colorMap[stat.color];
            return (
              <Link
                key={idx}
                href={stat.href}
                className={cn("group rounded-2xl border border-gray-200 border-l-[3px] bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md", c.border)}
              >
                <div className="space-y-3">
                  <div
                    className={cn(
                      "inline-flex rounded-xl p-2.5 ring-1",
                      c.iconBg,
                      c.ring
                    )}
                  >
                    <stat.icon size={16} className={c.text} strokeWidth={2.2} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {stat.label}
                    </p>
                    <p className="mt-0.5 text-2xl font-extrabold tabular-nums tracking-tight text-gray-900">
                      {stat.value}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {stat.growthType === "up" && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 ring-1 ring-emerald-100">
                        <ArrowUpRight size={10} />
                        Up
                      </span>
                    )}
                    {stat.growthType === "down" && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600 ring-1 ring-red-100">
                        <ArrowDownRight size={10} />
                        Down
                      </span>
                    )}
                    {stat.growthType === "neutral" && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-gray-50 px-1.5 py-0.5 text-[10px] font-bold text-gray-500 ring-1 ring-gray-200">
                        <Minus size={10} />
                        Flat
                      </span>
                    )}
                    <span className="truncate text-[10px] text-gray-500">
                      {stat.sub}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>

        {/* ─── Charts + Sidebar ──────────────────────────── */}
        <section
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          id="visitors"
        >
          {/* Left sidebar */}
          <div className="flex flex-col gap-5 lg:col-span-3">
            {/* Weekly Growth */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div
                className={cn(
                  "absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl",
                  growth >= 0 ? "bg-emerald-100/60" : "bg-red-100/60"
                )}
              />
              <div className="relative z-10">
                <div className="mb-4 flex items-center gap-3">
                  <div
                    className={cn(
                      "rounded-xl p-2.5",
                      growth >= 0 ? "bg-emerald-50 ring-1 ring-emerald-100" : "bg-red-50 ring-1 ring-red-100"
                    )}
                  >
                    <TrendingUp
                      size={16}
                      className={
                        growth >= 0 ? "text-emerald-600" : "text-red-500"
                      }
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Weekly Growth
                    </p>
                    <p className="text-[10px] text-gray-400">
                      vs previous 7 days
                    </p>
                  </div>
                </div>

                <p
                  className={cn(
                    "text-4xl font-black tabular-nums tracking-tight",
                    growth >= 0 ? "text-emerald-600" : "text-red-500"
                  )}
                >
                  {growth >= 0 ? "+" : ""}
                  {growth}%
                </p>

                {/* Mini bar visual */}
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700",
                      growth >= 0
                        ? "bg-linear-to-r from-emerald-400 to-emerald-500"
                        : "bg-linear-to-r from-red-400 to-red-500"
                    )}
                    style={{ width: `${Math.min(Math.abs(growth) * 2, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Today's Visitors */}
            <div className="relative overflow-hidden rounded-2xl shadow-sm">
              <div className="absolute inset-0 bg-linear-to-br from-indigo-600 via-blue-600 to-violet-700" />
              <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "20px 20px" }} />
              <div className="relative z-10 p-5 text-white">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm ring-1 ring-white/10">
                    <Eye size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/95">
                      Today&apos;s Visitors
                    </p>
                    <p className="text-[10px] text-white/50">Real-time count</p>
                  </div>
                </div>

                <p className="text-5xl font-black tabular-nums tracking-tight">
                  {visitorStats.todayVisitors ?? 0}
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-sm ring-1 ring-white/10">
                    <Smartphone size={11} className="text-pink-300" />
                    {visitorStats.deviceStats.mobile} mobile
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-sm ring-1 ring-white/10">
                    <Monitor size={11} className="text-cyan-300" />
                    {visitorStats.deviceStats.desktop} desktop
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="rounded-lg bg-amber-50 p-1.5 ring-1 ring-amber-100">
                  <Zap size={13} className="text-amber-500" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Quick Actions
                </p>
              </div>

              <div className="space-y-1">
                {quickActions.map((a) => (
                  <Link
                    key={a.href}
                    href={a.href}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 hover:bg-gray-50"
                  >
                    <div
                      className={cn(
                        "rounded-lg p-2 transition-colors duration-200",
                        a.bg
                      )}
                    >
                      <a.icon
                        size={14}
                        className={cn(a.color, "transition-colors")}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-gray-700 transition-colors group-hover:text-gray-900">
                        {a.label}
                      </p>
                      <p className="truncate text-[10px] text-gray-400">
                        {a.desc}
                      </p>
                    </div>
                    <ChevronRight size={14} className="shrink-0 text-gray-300 transition-colors duration-200 group-hover:text-gray-500" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Charts area */}
          <div className="lg:col-span-9">
            <DashboardCharts
              enquiries={enquiries}
              applications={applications}
              deviceStats={visitorStats.deviceStats}
              visitorChartData={visitorStats.chartData}
            />
          </div>
        </section>

        {/* ─── Package Statistics ─────────────────────────── */}
        {/* <section>
          <PackageStats />
        </section> */}

        {/* ─── Recent Activity ───────────────────────────── */}
        <section className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-2.5 ring-1 ring-indigo-100">
                <Clock size={16} className="text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Recent Activity
                </h2>
                <p className="text-xs text-gray-400">
                  Latest enquiries &amp; applications
                </p>
              </div>
            </div>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-all duration-200 hover:bg-indigo-100 hover:text-indigo-700 hover:shadow-sm"
            >
              View all
              <ArrowUpRight size={13} />
            </Link>
          </div>

          <RecentActivity enquiries={enquiries} applications={applications} />
        </section>
      </div>
    </div>
  );
}