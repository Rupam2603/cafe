import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendReservationConfirmationEmail } from '@/lib/email';
import { requireRole } from '@/lib/api-guard';

export async function GET() {
  // Reservation data contains customer PII (name, email, phone) — admin only.
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  try {
    const reservations = await prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(reservations, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return NextResponse.json([], {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resNumber = `RES-${Math.floor(100 + Math.random() * 900)}`;

    const newRes = await prisma.reservation.create({
      data: {
        resNumber,
        name: body.name,
        email: body.email,
        phone: body.phone,
        date: body.date,
        time: body.time,
        partySize: parseInt(body.partySize),
        seatingArea: body.seatingArea || 'indoor',
        specialRequest: body.specialRequest || '',
        status: 'confirmed',
      },
    });

    // Send confirmation email (non-blocking)
    if (newRes.email) {
      sendReservationConfirmationEmail({
        resNumber: newRes.resNumber,
        name: newRes.name,
        email: newRes.email,
        date: newRes.date,
        time: newRes.time,
        partySize: newRes.partySize,
        seatingArea: newRes.seatingArea,
      }).catch((err) => console.error('Reservation email error:', err));
    }

    return NextResponse.json(newRes, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create reservation' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const authz = await requireRole(['admin', 'staff']);
  if (!authz.ok) return authz.response;

  try {
    const body = await request.json();
    const { id, status } = body;
    const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid reservation status' }, { status: 400 });
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update reservation' }, { status: 500 });
  }
}
