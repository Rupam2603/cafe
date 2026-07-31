import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_RESERVATIONS } from '@/lib/seed-data';
import { sendReservationConfirmationEmail } from '@/lib/email';

export async function GET() {
  try {
    let reservations = await prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
    });
    if (reservations.length === 0) {
      reservations = INITIAL_RESERVATIONS as any;
    }
    return NextResponse.json(reservations, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch {
    return NextResponse.json(INITIAL_RESERVATIONS, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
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
  try {
    const body = await request.json();
    const { id, status } = body;

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update reservation' }, { status: 500 });
  }
}
