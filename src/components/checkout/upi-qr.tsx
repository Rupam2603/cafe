'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Build a UPI deep-link URI (standard format accepted by GPay/PhonePe/Paytm/BHIM).
 * Example: upi://pay?pa=auracafe@razorpay&pn=Aura%20Cafe&am=250&cu=INR&tn=Order%20AURA-1234
 */
export function generateUpiUri(opts: {
  vpa: string;
  name?: string;
  amount?: number;
  note?: string;
}): string {
  const params = new URLSearchParams({
    pa: opts.vpa,
    pn: opts.name || 'Aura Cafe',
    cu: 'INR',
  });
  if (typeof opts.amount === 'number' && opts.amount > 0) params.set('am', String(opts.amount));
  if (opts.note) params.set('tn', opts.note);
  return `upi://pay?${params.toString()}`;
}

/**
 * Renders a real scannable UPI QR code from a UPI URI using the `qrcode` lib.
 * Shows a shimmer placeholder while the QR is being generated.
 */
export function UpiQrCode({
  value,
  size = 144,
  className = '',
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#33210d', light: '#ffffff' },
    })
      .then((url) => {
        if (alive) setDataUrl(url);
      })
      .catch(() => {
        if (alive) setDataUrl(null);
      });
    return () => {
      alive = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl bg-[#e5e2dd] ${className}`}
        style={{ width: size, height: size }}
        aria-hidden
      >
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#4b3621]/30 border-t-[#4b3621]" />
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt="Scan this UPI QR code to pay Aura Cafe"
      width={size}
      height={size}
      className={`rounded-2xl border border-[#e8e4dd] bg-white ${className}`}
    />
  );
}
