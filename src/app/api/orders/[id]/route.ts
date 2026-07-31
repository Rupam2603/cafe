import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emitToRoom } from '@/lib/socket';
import { sendOrderStatusEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { menuItem: true } } },
    });
    if (order) return NextResponse.json(order);
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const updated = await prisma.order.update({
      where: { id },
      data: { status: body.status },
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
