import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { GRIEVANCE_OFFICER, CAFE_EMAIL, CAFE_PHONE } from '@/lib/cafe-constants';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy | Aura Artisan Cafe',
  description:
    'Cancellation and refund policy for Aura Artisan Cafe orders — eligible refunds, timelines, and grievance escalation under the Consumer Protection Act, 2019.',
};

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      lastUpdated="03-08-2026"
      intro={
        <>
          This policy explains when you can cancel an order and how refunds are processed, in
          compliance with the Consumer Protection Act, 2019 and the Consumer Protection
          (E-Commerce) Rules, 2020. Because food and beverages are perishable goods, refund
          eligibility depends on the stage of your order.
        </>
      }
      sections={[
        {
          heading: 'Cancellation Before Preparation',
          body: (
            <>
              <p>
                You may cancel a pickup or delivery order at no cost <strong>before it enters
                preparation</strong>. Use the &ldquo;Cancel Order&rdquo; option on your order
                tracking page, or call us on {CAFE_PHONE}. If the order has already entered
                preparation (status &ldquo;preparing&rdquo; or later), it can no longer be cancelled
                and is not eligible for a refund.
              </p>
            </>
          ),
        },
        {
          heading: 'Refunds for Online Payments',
          body: (
            <>
              <p>
                Refunds for orders paid online (UPI, card, netbanking via Razorpay) are processed to
                the original payment method. Once approved, the refund typically reflects in your
                account within <strong>5–7 business days</strong>, depending on your bank.
              </p>
            </>
          ),
        },
        {
          heading: 'Refunds for Cash on Delivery (COD)',
          body: (
            <>
              <p>
                If a COD order is cancelled before preparation, no payment is collected and nothing
                is refunded. If you have already paid at the counter or on delivery and the order is
                cancelled before preparation, we will refund you in cash or via UPI immediately.
              </p>
            </>
          ),
        },
        {
          heading: 'Non-Refundable Items',
          body: (
            <>
              <p>
                Once food or beverages have been prepared, they are non-refundable and
                non-exchangeable, in line with FSSAI food-safety practice. Gift card purchases are
                non-refundable after issuance, though the gift card balance remains usable.
              </p>
            </>
          ),
        },
        {
          heading: 'Quality Issues',
          body: (
            <>
              <p>
                If your order arrives incorrect, damaged, or of unacceptable quality, please contact
                us within <strong>30 minutes of delivery/pickup</strong> with a photo and your order
                number. We will re-make the item or refund its value at our discretion.
              </p>
            </>
          ),
        },
        {
          heading: 'How to Request a Refund',
          body: (
            <>
              <p>
                Email us at {CAFE_EMAIL} or call {CAFE_PHONE} with your order number (AURA-XXXX) and
                the reason. We acknowledge every request within 24 hours and process approved refunds
                within 5–7 business days.
              </p>
            </>
          ),
        },
        {
          heading: 'Grievance Escalation',
          body: (
            <>
              <p>
                If you are not satisfied with the resolution, escalate to our Grievance Officer:
                <br />
                <strong>{GRIEVANCE_OFFICER.name}</strong> — {GRIEVANCE_OFFICER.designation} (
                {GRIEVANCE_OFFICER.email}, {GRIEVANCE_OFFICER.phone}).
              </p>
              <p>
                As a last resort, you may approach the appropriate District Consumer Disputes
                Redressal Commission having jurisdiction under the Consumer Protection Act, 2019.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
