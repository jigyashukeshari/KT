import { ensureDBConnection } from "@/lib/db/connection";
import VisitorDay from "@/lib/models/visitor.model";

const MOBILE_UA_RE =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export async function trackVisitor(
  ip: string,
  userAgent: string = "",
): Promise<void> {
  try {
    await ensureDBConnection();

    const today = todayStr();
    const isMobile = MOBILE_UA_RE.test(userAgent);

    // Atomically upsert today's doc:
    // - only increment if ip is NOT already in uniqueIPs array
    await VisitorDay.findOneAndUpdate(
      { date: today, uniqueIPs: { $ne: ip } },
      {
        $inc: {
          visits: 1,
          mobile: isMobile ? 1 : 0,
          desktop: isMobile ? 0 : 1,
        },
        $push: { uniqueIPs: ip },
      },
      { upsert: true, returnDocument: "after" },
    );
  } catch (error) {
    // upsert race condition on duplicate key is benign — visitor already counted
    if ((error as { code?: number })?.code !== 11000) {
      console.error("Visitor tracking error:", error);
    }
  }
}

export async function getVisitorStats(): Promise<{
  totalVisitors: number;
  todayVisitors: number;
  chartData: { name: string; visitors: number }[];
  deviceStats: { mobile: number; desktop: number };
  weeklyGrowth: number;
}> {
  try {
    await ensureDBConnection();

    // Build date strings for the last 14 days
    const dates14: string[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates14.push(d.toISOString().split("T")[0]);
    }

    const rows = await VisitorDay.find({ date: { $in: dates14 } })
      .select("date visits mobile desktop")
      .lean();

    const byDate = new Map(rows.map((r) => [r.date, r]));

    // Last 7 days chart data
    const last7 = dates14.slice(7);
    const chartData = last7.map((dateStr) => {
      const rec = byDate.get(dateStr);
      const d = new Date(dateStr);
      return {
        name: d.toLocaleString("en-IN", { day: "numeric", month: "short" }),
        visitors: rec?.visits ?? 0,
      };
    });

    // This week vs previous week totals for growth %
    const thisWeekTotal = last7.reduce(
      (s, d) => s + (byDate.get(d)?.visits ?? 0),
      0,
    );
    const prevWeek7 = dates14.slice(0, 7);
    const prevWeekTotal = prevWeek7.reduce(
      (s, d) => s + (byDate.get(d)?.visits ?? 0),
      0,
    );
    const weeklyGrowth =
      prevWeekTotal === 0
        ? 100
        : Math.round(((thisWeekTotal - prevWeekTotal) / prevWeekTotal) * 100);

    // Total visitors (all-time)
    const agg = await VisitorDay.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$visits" },
          mobile: { $sum: "$mobile" },
          desktop: { $sum: "$desktop" },
        },
      },
    ]);

    const totalVisitors: number = agg[0]?.total ?? 0;
    const totalMobile: number = agg[0]?.mobile ?? 0;
    const totalDesktop: number = agg[0]?.desktop ?? 0;

    const today = todayStr();
    const todayVisitors = byDate.get(today)?.visits ?? 0;

    return {
      totalVisitors,
      todayVisitors,
      chartData,
      deviceStats: { mobile: totalMobile, desktop: totalDesktop },
      weeklyGrowth,
    };
  } catch (error) {
    console.error("getVisitorStats error:", error);
    return {
      totalVisitors: 0,
      todayVisitors: 0,
      chartData: [],
      deviceStats: { mobile: 0, desktop: 0 },
      weeklyGrowth: 0,
    };
  }
}
