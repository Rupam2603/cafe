/**
 * UPI Payment Utilities for Indian Payment Integration
 * Supports: Google Pay, PhonePe, Paytm, BHIM, and other UPI apps
 */

export interface UPIPaymentDetails {
  merchantId: string;
  merchantName: string;
  amount: number;
  currency: string;
  transactionRef: string;
  transactionNote: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface UPIAppConfig {
  name: string;
  scheme: string;
  icon: string;
  isInstalled?: boolean;
}

// Common UPI Apps in India
export const UPI_APPS: UPIAppConfig[] = [
  { name: 'Google Pay', scheme: 'tez', icon: '🌈', isInstalled: false },
  { name: 'PhonePe', scheme: 'phonepe', icon: '📱', isInstalled: false },
  { name: 'Paytm', scheme: 'paytm', icon: '💳', isInstalled: false },
  { name: 'BHIM UPI', scheme: 'bhim', icon: '🏛️', isInstalled: false },
  { name: 'Amazon Pay', scheme: 'amazonpay', icon: '📦', isInstalled: false },
  { name: 'WhatsApp Pay', scheme: 'whatsapp', icon: '💬', isInstalled: false },
];

const MERCHANT_UPI_ID = process.env.NEXT_PUBLIC_UPI_MERCHANT_ID || 'aura-cafe@upi';
const MERCHANT_NAME = 'Aura Artisan Cafe';

/**
 * Generate UPI payment URL for deep linking
 */
export function generateUPIPaymentUrl(details: UPIPaymentDetails): string {
  const params = new URLSearchParams({
    pa: details.merchantId, // Payee Address (UPI ID)
    pn: details.merchantName, // Payee Name
    am: details.amount.toFixed(2), // Amount
    cu: details.currency.toUpperCase(), // Currency
    tr: details.transactionRef, // Transaction Reference
    tn: details.transactionNote, // Transaction Note
  });

  if (details.customerName) params.append('pn', details.customerName);
  if (details.customerEmail) params.append('em', details.customerEmail);
  if (details.customerPhone) params.append('ph', details.customerPhone);

  return `upi://pay?${params.toString()}`;
}

/**
 * Generate UPI QR Code data string
 */
export function generateUPIQRCodeData(details: UPIPaymentDetails): string {
  return generateUPIPaymentUrl(details);
}

/**
 * Generate UPI payment link for web (fallback when app not installed)
 */
export function generateUPIWebLink(details: UPIPaymentDetails): string {
  // This would typically point to a UPI payment gateway page
  // For demo, we'll use a generic UPI payment page
  const params = new URLSearchParams({
    pa: details.merchantId,
    pn: details.merchantName,
    am: details.amount.toFixed(2),
    cu: details.currency.toUpperCase(),
    tr: details.transactionRef,
    tn: details.transactionNote,
  });

  return `https://upi.pay/${params.toString()}`;
}

/**
 * Create UPI payment details for an order
 */
export function createOrderUPIPaymentDetails(
  orderNumber: string,
  amount: number,
  customerName?: string,
  customerEmail?: string,
  customerPhone?: string,
  note?: string
): UPIPaymentDetails {
  return {
    merchantId: MERCHANT_UPI_ID,
    merchantName: MERCHANT_NAME,
    amount,
    currency: 'INR',
    transactionRef: orderNumber,
    transactionNote: note || `Order ${orderNumber} at ${MERCHANT_NAME}`,
    customerName,
    customerEmail,
    customerPhone,
  };
}

/**
 * Check if a UPI app is likely installed (client-side)
 * This is a heuristic - actual detection requires native app
 */
export function checkUPIAppInstalled(scheme: string): boolean {
  if (typeof window === 'undefined') return false;
  
  // This is a simplified check - in reality, you'd use a library like upi-deeplink
  // or try to open the URL scheme
  const testUrl = `${scheme}://`;
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.src = testUrl;
  document.body.appendChild(iframe);
  
  // We can't reliably detect this way due to browser security
  // In practice, show all apps and let user choose
  document.body.removeChild(iframe);
  return false;
}

/**
 * Open UPI payment in specific app
 */
export function openUPIPaymentInApp(details: UPIPaymentDetails, appScheme: string): void {
  if (typeof window === 'undefined') return;
  
  const url = `${appScheme}://pay?${new URLSearchParams({
    pa: details.merchantId,
    pn: details.merchantName,
    am: details.amount.toFixed(2),
    cu: details.currency.toUpperCase(),
    tr: details.transactionRef,
    tn: details.transactionNote,
  }).toString()}`;
  
  window.location.href = url;
}

/**
 * Generate a simple SVG QR code for UPI payment (basic implementation)
 * For production, use a proper QR library like qrcode.react
 */
export function generateSimpleUPIQRCode(details: UPIPaymentDetails, size: number = 200): string {
  const data = generateUPIQRCodeData(details);
  // This is a placeholder - in production use a real QR library
  return `data:image/svg+xml,${encodeURIComponent(`
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="white"/>
      <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="black">
        QR Code for<br/>${details.merchantName}<br/>₹${details.amount}
      </text>
    </svg>
  `)}`;
}

/**
 * Format UPI ID for display
 */
export function formatUPIID(upiId: string): string {
  if (upiId.includes('@')) {
    const [name, domain] = upiId.split('@');
    if (name.length > 8) {
      return `${name.slice(0, 4)}****${name.slice(-4)}@${domain}`;
    }
  }
  return upiId;
}

/**
 * Validate UPI ID format
 */
export function validateUPIID(upiId: string): boolean {
  // Basic UPI ID validation: name@domain
  const upiRegex = /^[a-zA-Z0-9.\-_]{1,}@[a-zA-Z]{1,}$/;
  return upiRegex.test(upiId);
}

/**
 * Generate transaction reference
 */
export function generateTransactionRef(prefix: string = 'AURA'): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}