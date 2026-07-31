import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_MENU_ITEMS } from '@/lib/seed-data';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const query = searchParams.get('q');
  const featured = searchParams.get('featured');

  try {
    const where: any = {};

    if (category && category !== 'all') {
      where.category = category;
    }

    if (featured === 'true') {
      where.featured = true;
    }

    let items = await prisma.menuItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    if (items.length === 0) {
      items = INITIAL_MENU_ITEMS as any;
    }

    if (query) {
      const q = query.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }

    return NextResponse.json(items, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch {
    let items = INITIAL_MENU_ITEMS;
    if (category && category !== 'all') {
      items = items.filter((item) => item.category === category);
    }
    if (featured === 'true') {
      items = items.filter((item) => item.featured);
    }
    if (query) {
      const q = query.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }
    return NextResponse.json(items, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newItem = await prisma.menuItem.create({
      data: {
        name: body.name,
        description: body.description,
        price: parseFloat(body.price),
        category: body.category,
        image: body.image || 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1200&q=85',
        available: body.available ?? true,
        dietary: body.dietary || '',
        calories: body.calories ? parseInt(body.calories) : null,
        prepTime: body.prepTime || '5 min',
        featured: body.featured ?? false,
      },
    });
    return NextResponse.json(newItem, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create item' }, { status: 500 });
  }
}
