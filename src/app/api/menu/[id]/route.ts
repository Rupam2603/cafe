import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/api-guard';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = await prisma.menuItem.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        price: body.price !== undefined ? parseFloat(body.price) : undefined,
        category: body.category,
        image: body.image,
        available: body.available,
        dietary: body.dietary,
        calories: body.calories ? parseInt(body.calories) : undefined,
        prepTime: body.prepTime,
        featured: body.featured,
      },
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update item' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  const { id } = await params;
  try {
    await prisma.menuItem.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete item' }, { status: 500 });
  }
}
