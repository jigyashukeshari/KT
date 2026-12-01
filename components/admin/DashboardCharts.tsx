"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import {
  TrendingUp,
  Monitor,
  Smartphone,
  Briefcase,
  BarChart3,
  FileText,
  Building,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { Enquiry } from "@/types/enquiry";
import { Application } from "@/types/career";

interface DashboardChartsProps {
  enquiries: Enquiry[];
  applications: Application[];
  deviceStats: { mobile: number; desktop: number };
  visitorChartData: { name: string; visitors: number }[];
}

const PALETTE = {
  indigo:  "#6366f1",
  blue:    "#3b82f6",
  emerald: "#10b981",
  amber:   "#f59e0b",
  red:     "#ef4444",
  purple:  "#8b5cf6",
  pink:    "#ec4899",
  cyan:    "#06b6d4",
};

const DEVICE_COLORS = [PALETTE.indigo, PALETTE.pink];
const APP_COLORS = [PALETTE.blue, PALETTE.purple, PALETTE.red, PALETTE.emerald];

const tooltipStyle: React.CSSProperties = {
  borderRadius: "12px",
  border: "none",
  boxShadow: "0 20px 40px -8px rgba(0,0,0,0.15)",
  fontSize: "13px",
  padding: "12px 16px",
  background: "white",
};

/* ── Custom Tooltip ─────────────────────────────────── */
function CustomTooltip({
  active,
  payload,
  label,
  valueKey,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  valueKey: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div style={tooltipStyle}>
      <p style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4, fontWeight: 600 }}>{label}</p>
      <p style={{ fontSize: 18, fontWeight: 800, color: "#111827" }}>
        {payload[0].value.toLocaleString("en-IN")}
        <span style={{ fontSize: 11, fontWeight: 500, color: "#9ca3af", marginLeft: 4 }}>{valueKey}</span>
      </p>
    </div>
  );
}

export default function DashboardCharts({
  enquiries,
  applications,
  deviceStats,
  visitorChartData,
}: DashboardChartsProps) {

  /*  Enquiry monthly bar data  */
  const enquiryMonthData = () => {
    const months: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      months[d.toLocaleString("en-GB", { month: "short", year: "2-digit" })] = 0;
    }
    enquiries.forEach((e) => {
      const d = new Date(e.date);
      const key = d.toLocaleString("en-GB", { month: "short", year: "2-digit" });
      if (months[key] !== undefined) months[key]++;
    });
    return Object.entries(months).map(([name, enquiries]) => ({ name, enquiries }));
  };

  /*  Application pie  */
  const appStatusData = () => {
    const counts: Record<string, number> = { new: 0, reviewed: 0, rejected: 0, hired: 0 };
    applications.forEach((a) => { if (a.status in counts) counts[a.status]++; });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name: name[0].toUpperCase() + name.slice(1), value }));
  };

  /*  Device pie  */
  const deviceData = [
    { name: "Desktop", value: deviceStats?.desktop || 0 },
    { name: "Mobile", value: deviceStats?.mobile || 0 },
  ].filter((d) => d.value > 0);

  const deviceTotal = (deviceStats?.desktop || 0) + (deviceStats?.mobile || 0);

  const enquiryData = enquiryMonthData();
  const applicationData = appStatusData();

  return (
    <div className="space-y-5">

      {/* ── Row 1: Visitor Trend (full width) ───────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-indigo-500 via-purple-500 to-blue-500 rounded-t-2xl" />

        <div className="flex justify-between items-center mb-5 mt-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <TrendingUp size={18} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">Visitor Trend</h3>
              <p className="text-[11px] text-gray-400">Last 7 days performance</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
            <span className="text-[11px] font-medium text-gray-500">Daily visitors</span>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visitorChartData} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="visitorGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={PALETTE.indigo} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={PALETTE.indigo} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 11 }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 11 }} />
              <Tooltip
                content={<CustomTooltip valueKey="visitors" />}
                cursor={{ stroke: PALETTE.indigo, strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="visitors"
                stroke={PALETTE.indigo}
                strokeWidth={2.5}
                fill="url(#visitorGrad)"
                dot={{ r: 4, fill: "#fff", stroke: PALETTE.indigo, strokeWidth: 2.5 }}
                activeDot={{ r: 6, fill: PALETTE.indigo, stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Row 2: Enquiry Bars + Device Split ─────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Enquiry bar chart */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-blue-500 to-cyan-500 rounded-t-2xl" />
          <div className="flex justify-between items-center mb-5 mt-1">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl">
                <BarChart3 size={18} className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800">Enquiry Trends</h3>
                <p className="text-[11px] text-gray-400">Last 6 months</p>
              </div>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
              {enquiries.length} total
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enquiryData} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PALETTE.blue} stopOpacity={1} />
                    <stop offset="100%" stopColor={PALETTE.cyan} stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 11 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <Tooltip
                  content={<CustomTooltip valueKey="enquiries" />}
                  cursor={{ fill: "rgba(99,102,241,0.04)" }}
                />
                <Bar dataKey="enquiries" fill="url(#barGrad)" radius={[6, 6, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device distribution - modern card with bars */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-indigo-500 to-pink-500 rounded-t-2xl" />
          <div className="flex items-center gap-3 mb-1 mt-1">
            <div className="p-2 bg-purple-50 rounded-xl">
              <Monitor size={18} className="text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">Device Split</h3>
              <p className="text-[11px] text-gray-400">All-time visitors</p>
            </div>
          </div>

          {deviceData.length > 0 ? (
            <div className="flex-1 flex flex-col justify-center gap-5 mt-4">
              {/* Desktop */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Monitor size={14} className="text-indigo-500" />
                    <span className="text-xs font-semibold text-gray-700">Desktop</span>
                  </div>
                    <span className="text-xs font-bold text-gray-800">
                    {deviceStats?.desktop || 0}
                    <span className="text-gray-400 font-medium ml-1">
                      ({deviceTotal > 0 ? Math.round(((deviceStats?.desktop || 0) / deviceTotal) * 100) : 0}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-500 to-indigo-400 transition-all duration-700"
                    style={{ width: `${deviceTotal > 0 ? ((deviceStats?.desktop || 0) / deviceTotal) * 100 : 0}%` }}
                  />
                </div>
              </div>
              {/* Mobile */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Smartphone size={14} className="text-pink-500" />
                    <span className="text-xs font-semibold text-gray-700">Mobile</span>
                  </div>
                    <span className="text-xs font-bold text-gray-800">
                    {deviceStats?.mobile || 0}
                    <span className="text-gray-400 font-medium ml-1">
                      ({deviceTotal > 0 ? Math.round(((deviceStats?.mobile || 0) / deviceTotal) * 100) : 0}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-pink-500 to-pink-400 transition-all duration-700"
                    style={{ width: `${deviceTotal > 0 ? ((deviceStats?.mobile || 0) / deviceTotal) * 100 : 0}%` }}
                  />
                </div>
              </div>
              {/* Total */}
              <div className="pt-3 border-t border-gray-100 text-center">
                <p className="text-2xl font-extrabold text-gray-800">{deviceTotal.toLocaleString("en-IN")}</p>
                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Total Visitors</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-400 text-sm">No data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Row 3: Application status + Control Center ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Application status pie */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-purple-500 to-blue-500 rounded-t-2xl" />
          <div className="flex items-center gap-3 mb-1 mt-1">
            <div className="p-2 bg-blue-50 rounded-xl">
              <Briefcase size={18} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">Applications</h3>
              <p className="text-[11px] text-gray-400">Career status breakdown</p>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center mt-2">
            {applicationData.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie
                    data={applicationData}
                    cx="50%" cy="50%"
                    innerRadius={52} outerRadius={72}
                    paddingAngle={5} dataKey="value"
                    cornerRadius={5}
                  >
                    {applicationData.map((_, i) => (
                      <Cell key={i} fill={APP_COLORS[i % APP_COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, fontWeight: 600 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm">No applications yet</p>
            )}
          </div>
        </div>

        {/* Control center banner */}
        <div className="md:col-span-2 relative rounded-2xl overflow-hidden shadow-sm">
          <div className="absolute inset-0 bg-linear-to-br from-indigo-600 via-blue-600 to-purple-700" />
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-white/3 rounded-full blur-xl" />

          <div className="relative z-10 p-7 flex flex-col justify-between h-full min-h-55">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-200 bg-white/10 px-3 py-1 rounded-full mb-3">
                ✦ Control Center
              </span>
              <h3 className="text-xl font-bold text-white mb-2">Manage Everything</h3>
              <p className="text-blue-100 text-sm max-w-sm leading-relaxed">
                Seamlessly manage packages, blogs, hotels, and enquiries — all from one powerful dashboard.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {[
                { label: "Add Package", href: "/admin/packages/create", Icon: Briefcase },
                { label: "Write Blog", href: "/admin/blogs/create", Icon: FileText },
                { label: "Add Hotel", href: "/admin/hotels/create", Icon: Building },
              ].map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border border-white/20 hover:border-white/30 hover:shadow-lg"
                >
                  <a.Icon size={14} />
                  {a.label}
                  <ArrowRight size={12} className="opacity-60" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
