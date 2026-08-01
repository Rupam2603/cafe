import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emitToRoom } from '@/lib/socket';
import { sendOrderStatusEmail } from '@/lib/email';
import { requireRole } from '@/lib/api-guard';
import { auth } from '@/auth';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { menuItem: true } } },
    });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    // Customers may only view their own orders; staff/admin may view any.
    const isStaffOrAdmin = ['admin', 'staff'].includes(session?.user?.role || '');
    if (!isStaffOrAdmin && order.userId !== session?.user?.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(order);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authz = await requireRole(['admin', 'staff']);
  if (!authz.ok) return authz.response;

  const { id } = await params;
  try {
    const body = await request.json();
    const allowedStatuses = [
      'pending',
      'preparing',
      'ready',
      'out_for_delivery',
      'completed',
      'cancelled',
    ];
    const status = body.status;
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: { include: { menuItem: true } } },
    });

    // Send email notification for status changes
    if (updated.email && updated.status !== 'pending') {
      sendOrderStatusEmail(
        updated.email,
        updated.customerName,
        updated.orderNumber,
        updated.status
      ).catch((err) => console.error('Status email error:', err));
    }

    // Realtime: push the new status to the customer's tracker and admin boards.
    emitToRoom(`order:${id}`, 'order:updated', updated);
    emitToRoom('admin', 'order:updated', updated);

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update order status' },
      { status: 500 }
    );
  }
}
