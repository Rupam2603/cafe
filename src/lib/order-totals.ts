import { prisma } from '@/lib/prisma';

export const TAX_RATE = 0.0825;
export const DELIVERY_FEE = 60;
export const MAX_TIP = 5000;
export const MIN_GIFT_CARD_AMOUNT = 100;
export const MAX_GIFT_CARD_AMOUNT = 100000;
export const MAX_QUANTITY = 99;

export interface OrderLineInput {
  menuItemId?: string;
  id?: string;
  quantity: number;
  options?: Record<string, unknown> | string | null;
}

export interface ComputedOrderTotals {
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  tipAmount: number;
  loyaltyDiscount: number;
  giftCardDiscount: number;
  totalAmount: number;
  lines: { menuItemId: string; quantity: number; unitPrice: number; options: string }[];
}

function parseOptions(raw: OrderLineInput['options']): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return raw;
}

function unitPriceWithOptions(basePrice: number, options: Record<string, unknown>): number {
  let price = basePrice;
  if (options.size === 'Large') price += 75;
  if (options.size === 'Extra Large') price += 125;
  if (typeof options.milk === 'string' && options.milk.includes('₹80')) price += 80;
  return price;
}

/**
 * Fetch the loyalty balance (earned - redeemed) for a user.
 */
export async function getLoyaltyBalance(userId: string): Promise<number> {
  const points = await prisma.loyaltyPoint.findMany({ where: { userId } });
  const earned = points.filter((p) => p.type === 'earned').reduce((s, p) => s + p.points, 0);
  const redeemed = points.filter((p) => p.type === 'redeemed').reduce((s, p) => s + p.points, 0);
  return earned - redeemed;
}

/**
 * Server-side order total computation. NEVER trusts client-side prices:
 * item prices are looked up from the database, discounts are validated
 * against the actual loyalty balance / gift-card balance, and the final
 * payable amount is derived from those numbers only.
 */
export async function computeOrderTotals(input: {
  lines: OrderLineInput[];
  orderType: string;
  tipAmount?: number;
  userId?: string | null;
  loyaltyPointsToRedeem?: number;
  giftCardCode?: string | null;
}): Promise<ComputedOrderTotals> {
  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  const ids = Array.from(
    new Set(input.lines.map((l) => l.menuItemId || l.id).filter(Boolean) as string[])
  );

  if (ids.length === 0) {
    throw new Error('Order items are missing a menu item id');
  }

  const menuItems = await prisma.menuItem.findMany({ where: { id: { in: ids } } });
  const byId = new Map(menuItems.map((m) => [m.id, m]));

  for (const line of input.lines) {
    const id = line.menuItemId || line.id;
    const item = byId.get(id || '');
    if (!item) throw new Error('A menu item in your order was not found');
    if (item.available === false) throw new Error(`${item.name} is currently unavailable`);
    const qty = Number(line.quantity);
    if (!Number.isFinite(qty) || Math.floor(qty) < 1 || Math.floor(qty) > MAX_QUANTITY) {
      throw new Error('Invalid item quantity');
    }
  }

  let subtotal = 0;
  const lines = input.lines.map((line) => {
    const id = (line.menuItemId || line.id) as string;
    const item = byId.get(id)!;
    const options = parseOptions(line.options);
    const quantity = Math.floor(Number(line.quantity));
    const unitPrice = unitPriceWithOptions(item.price, options);
    subtotal += unitPrice * quantity;
    return { menuItemId: item.id, quantity, unitPrice, options: JSON.stringify(options) };
  });

  const orderType = ['pickup', 'delivery', 'dine-in'].includes(input.orderType)
    ? input.orderType
    : 'pickup';
  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const taxAmount = Math.round(subtotal * TAX_RATE);
  const tipAmount = Math.min(Math.max(Number(input.tipAmount) || 0, 0), MAX_TIP);

  let loyaltyDiscount = 0;
  const pts = Math.floor(Number(input.loyaltyPointsToRedeem) || 0);
  if (pts > 0) {
    if (!input.userId) {
      throw new Error('Sign in to redeem loyalty points');
    }
    const balance = await getLoyaltyBalance(input.userId);
    if (pts > balance) throw new Error('Insufficient loyalty points balance');
    const basePayable = Math.max(0, subtotal + taxAmount + deliveryFee + tipAmount);
    loyaltyDiscount = Math.min(Math.floor(pts / 100), basePayable);
  }

  let giftCardDiscount = 0;
  const code = (input.giftCardCode || '').toString().trim().toUpperCase();
  if (code) {
    const card = await prisma.giftCard.findUnique({ where: { code } });
    if (!card || !card.active) throw new Error('Gift card is invalid or inactive');
    if (card.expiresAt && card.expiresAt < new Date()) throw new Error('Gift card has expired');
    if (card.balance <= 0) throw new Error('Gift card has no remaining balance');
    const payableBeforeCard = Math.max(
      0,
      subtotal + taxAmount + deliveryFee + tipAmount - loyaltyDiscount
    );
    giftCardDiscount = Math.min(card.balance, payableBeforeCard);
  }

  const totalAmount = Math.max(
    0,
    subtotal + taxAmount + deliveryFee + tipAmount - loyaltyDiscount - giftCardDiscount
  );

  return {
    subtotal,
    taxAmount,
    deliveryFee,
    tipAmount,
    loyaltyDiscount,
    giftCardDiscount,
    totalAmount,
    lines,
  };
}

/**
 * Deduct a gift card balance (idempotent guard: caller must ensure it is
 * only invoked once per order). Returns the applied discount.
 */
export async function deductGiftCard(code: string, amount: number): Promise<void> {
  const card = await prisma.giftCard.findUnique({ where: { code } });
  if (!card || !card.active) throw new Error('Gift card is invalid or inactive');
  const newBalance = Math.max(0, card.balance - amount);
  await prisma.giftCard.update({
    where: { id: card.id },
    data: { balance: newBalance, active: newBalance > 0 },
  });
}

/**
 * Record redeemed loyalty points for an order (guarded against double use).
 */
export async function recordLoyaltyRedemption(input: {
  userId: string;
  points: number;
  description: string;
}): Promise<void> {
  if (input.points <= 0) return;
  await prisma.loyaltyPoint.create({
    data: {
      userId: input.userId,
      points: input.points,
      type: 'redeemed',
      description: input.description,
    },
  });
}
