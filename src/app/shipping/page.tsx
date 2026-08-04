import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import {
  CAFE_PHONE,
  CAFE_EMAIL,
  SERVICEABLE_PINCODES,
  CAFE_LOCALITY_SHORT,
} from '@/lib/cafe-constants';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy | Aura Artisan Cafe',
  description:
    'Delivery areas, fees, timelines and order tracking for Aura Artisan Cafe deliveries in West Bengal, India.',
};

export default function ShippingPage() {
  return (
    <LegalPage
      title="Shipping & Delivery Policy"
      lastUpdated="03-08-2026"
      intro={
        <>
          We deliver fresh, handcrafted food and beverages within our serviceable areas around{' '}
          {CAFE_LOCALITY_SHORT}. This policy covers delivery areas, fees, timings and how to track
          your order in real time.
        </>
      }
      sections={[
        {
          heading: 'Serviceable Pincodes',
          body: (
            <>
              <p>
                We currently deliver to the following pincodes: <strong>{SERVICEABLE_PINCODES.join(', ')}</strong>.
                During checkout you can enter your pincode to instantly check whether delivery is
                available to your address.
              </p>
              <p>
                If your pincode is not listed, you can still place a pickup order or contact us at{' '}
                {CAFE_PHONE} to check for special arrangements.
              </p>
            </>
          ),
        },
        {
          heading: 'Delivery Fee & Minimums',
          body: (
            <>
              <p>
                A standard delivery fee of <strong>₹60</strong> applies to delivery orders.{' '}
                <strong>Delivery is free on orders above a threshold</strong> (shown at checkout).
                Delivery fees are calculated at checkout and included in your invoice.
              </p>
            </>
          ),
        },
        {
          heading: 'Delivery Timings',
          body: (
            <>
              <p>
                Orders are delivered during our operating hours (07:00 – 21:00 on weekdays, 07:00 –
                23:00 on weekends). Delivery typically takes{' '}
                <strong>30–45 minutes</strong> within 5 km and up to 60 minutes for farther
                addresses. These are estimates and may vary with traffic and weather.
              </p>
            </>
          ),
        },
        {
          heading: 'Pickup Orders',
          body: (
            <>
              <p>
                Pickup orders are prepared to be ready at your chosen time. You will receive a
                real-time notification the moment your order is <strong>ready for pickup</strong> at
                our counter.
              </p>
            </>
          ),
        },
        {
          heading: 'Real-Time Order Tracking',
          body: (
            <>
              <p>
                Every order comes with a tracking page showing live status: Order Received → Barista
                Crafting → Ready (for delivery: Out for Delivery) → Completed. You will also receive
                updates by email/SMS where provided.
              </p>
            </>
          ),
        },
        {
          heading: 'Delivery Issues',
          body: (
            <>
              <p>
                If your order is late, incorrect or damaged, contact us immediately at{' '}
                {CAFE_EMAIL} or {CAFE_PHONE}. See our Refund &amp; Cancellation Policy for how we
                resolve quality issues.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
