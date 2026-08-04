import { ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging Tailwind classes with clsx
 * Handles conditional classes, overrides, etc. without conflicts
 * 
 * @example
 * cn('px-4 py-2', isActive && 'bg-blue-500', 'rounded')
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price in Indian Rupees
 * Uses en-IN locale with no decimal places (standard for INR)
 * 
 * @param amount - Price in rupees (e.g., 299)
 * @returns Formatted string like "₹299"
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a date in the Indian style (DD-MM-YYYY), e.g. "03-08-2026".
 * Falls back to a readable ISO-ish string if the input is invalid.
 */
export function formatDateIN(input: string | Date | number): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return String(input);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}-${d.getFullYear()}`;
}

/**
 * Format a date + time in Indian style, e.g. "03-08-2026, 04:30 PM".
 */
export function formatDateTimeIN(input: string | Date | number): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return String(input);
  const date = formatDateIN(d);
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${date}, ${hours}:${minutes} ${meridiem}`;
}

/**
 * Simple slugify for URLs - keeps it readable
 * Not a full slug library, just enough for our menu items
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special chars
    .replace(/[\s_-]+/g, '-') // Replace spaces/underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Trim leading/trailing hyphens
}

/**
 * Truncate text with ellipsis
 * Useful for card descriptions, etc.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '…';
}

/**
 * Generate a simple unique ID for client-side use
 * Not cryptographically secure, just for React keys and such
 */
export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
