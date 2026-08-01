import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/api-guard';

export const dynamic = 'force-dynamic';

// Resolve the start/end of the selected range. Returns { start, end } (end inclusive).
function resolveRange(range: string, from?: string, to?: string): { start: Date; end: Date } {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (range === 'custom' && from && to) {
    const start = new Date(`${from}T00:00:00`);
    const customEnd = new Date(`${to}T23:59:59.999`);
    return { start, end: customEnd };
  }

  const start = new Date(now);
  if (range === '1d') {
    start.setHours(0, 0, 0, 0); // today (start of day)
  } else if (range === '7d') {
    start.setDate(now.getDate() - 7);
  } else if (range === '30d') {
    start.setDate(now.getDate() - 30);
  } else if (range === '90d') {
    start.setDate(now.getDate() - 90);
  } else if (range === 'month') {
    start.setDate(1); // first day of this month
    start.setHours(0, 0, 0, 0);
  } else {
    start.setDate(now.getDate() - 7); // default 7d
  }
  return { start, end };
}

export async function GET(request: Request) {
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  const { searchParams } = new URL(request.url);
  const range = searchParams.get('range') || '7d';
  const from = searchParams.get('from') || undefined;
  const to = searchParams.get('to') || undefined;

  try {
    const { start, end } = resolveRange(range, from, to);
    const startDate = start;

    const [orders, allOrders] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: startDate, lte: end } },
        include: { items: { include: { menuItem: true } } },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.order.findMany({
        include: { items: { include: { menuItem: true } } },
      }),
    ]);

    // KPI Stats
    const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const refundedOrders = orders.filter((o) =>
      ['refunded', 'partially_refunded'].includes(o.paymentStatus)
    );
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const refundRate = totalOrders > 0 ? (refundedOrders.length / totalOrders) * 100 : 0;

    // Revenue by day (or week for long ranges) for the chart.
    const rangeDays = Math.round((end.getTime() - startDate.getTime()) / 86400000);
    const bucketByWeek = rangeDays > 45;
    const revenueByBucket: Record<string, number> = {};
    const orderCountByBucket: Record<string, number> = {};
    for (const order of orders) {
      const d = order.createdAt;
      let key: string;
      if (bucketByWeek) {
        // ISO week starts on Monday.
        const wk = new Date(d);
        const diff = (wk.getDay() + 6) % 7;
        wk.setDate(wk.getDate() - diff);
        wk.setHours(0, 0, 0, 0);
        key = wk.toISOString().split('T')[0];
      } else {
        key = d.toISOString().split('T')[0];
      }
      revenueByBucket[key] = (revenueByBucket[key] || 0) + order.totalAmount;
      orderCountByBucket[key] = (orderCountByBucket[key] || 0) + 1;
    }
    const revenueChartData = Object.entries(revenueByBucket)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue: Math.round(revenue), orders: orderCountByBucket[date] || 0 }));

    // Revenue by category
    const categoryRevenue: Record<string, number> = {};
    for (const order of allOrders) {
      for (const item of order.items) {
        const cat = item.menuItem?.category || 'unknown';
        categoryRevenue[cat] = (categoryRevenue[cat] || 0) + item.unitPrice * item.quantity;
      }
    }
    const totalCatRevenue = Object.values(categoryRevenue).reduce((s, v) => s + v, 0);
    const categoryData = Object.entries(categoryRevenue)
      .sort(([, a], [, b]) => b - a)
      .map(([category, revenue]) => ({
        category,
        revenue: Math.round(revenue),
        percentage: totalCatRevenue > 0 ? Math.round((revenue / totalCatRevenue) * 100) : 0,
      }));

    // Top selling items
    const itemSales: Record<string, { name: string; count: number; revenue: number }> = {};
    for (const order of allOrders) {
      for (const item of order.items) {
        const id = item.menuItemId;
        if (!itemSales[id]) {
          itemSales[id] = { name: item.menuItem?.name || 'Unknown', count: 0, revenue: 0 };
        }
        itemSales[id].count += item.quantity;
        itemSales[id].revenue += item.unitPrice * item.quantity;
      }
    }
    const topItems = Object.values(itemSales)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
      .map((i) => ({ ...i, revenue: Math.round(i.revenue) }));

    // Peak hours
    const hourCounts: Record<number, number> = {};
    for (const order of allOrders) {
      const hour = order.createdAt.getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    }
    const peakHoursData = Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      label: `${h.toString().padStart(2, '0')}:00`,
      orders: hourCounts[h] || 0,
    }));

    // Order type breakdown
    const typeCounts: Record<string, number> = {};
    for (const order of orders) {
      typeCounts[order.type] = (typeCounts[order.type] || 0) + 1;
    }
    const orderTypeData = Object.entries(typeCounts).map(([type, count]) => ({ type, count }));

    return NextResponse.json({
      kpis: {
        totalRevenue: Math.round(totalRevenue),
        totalOrders,
        avgOrderValue: Math.round(avgOrderValue),
        paidOrdersCount: paidOrders.length,
        refundRate: Math.round(refundRate * 10) / 10,
        refundedCount: refundedOrders.length,
      },
      revenueChartData,
      categoryData,
      topItems,
      peakHoursData,
      orderTypeData,
      range,
    });
  } catch (error: any) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
