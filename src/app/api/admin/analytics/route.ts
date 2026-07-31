import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get('range') || '7d';

  try {
    // Determine date range
    const now = new Date();
    const startDate = new Date();
    if (range === '1d') startDate.setDate(now.getDate() - 1);
    else if (range === '7d') startDate.setDate(now.getDate() - 7);
    else if (range === '30d') startDate.setDate(now.getDate() - 30);
    else if (range === '90d') startDate.setDate(now.getDate() - 90);

    const [orders, allOrders] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: startDate } },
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
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Revenue by day (for chart)
    const revenueByDay: Record<string, number> = {};
    const orderCountByDay: Record<string, number> = {};
    for (const order of orders) {
      const day = order.createdAt.toISOString().split('T')[0];
      revenueByDay[day] = (revenueByDay[day] || 0) + order.totalAmount;
      orderCountByDay[day] = (orderCountByDay[day] || 0) + 1;
    }
    const revenueChartData = Object.entries(revenueByDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue: Math.round(revenue), orders: orderCountByDay[date] || 0 }));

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
