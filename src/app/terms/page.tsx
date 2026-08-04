import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import {
  BUSINESS_LEGAL_NAME,
  BUSINESS_REG_ADDRESS,
  GSTIN,
  FSSAI_LICENSE,
  CIN,
  GRIEVANCE_OFFICER,
  CAFE_PHONE,
  CAFE_EMAIL,
} from '@/lib/cafe-constants';

export const metadata: Metadata = {
  title: 'Terms of Service | Aura Artisan Cafe',
  description:
    'Terms of Service for ordering from Aura Artisan Cafe — pricing, payments, delivery, liability and governing law (India).',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      lastUpdated="03-08-2026"
      intro={
        <>
          These Terms of Service govern your use of the Aura Artisan Cafe website and the ordering
          of food, beverages and merchandise from us. By placing an order you agree to these terms.
          Aura Artisan Cafe is an Indian business operating under the name{' '}
          <strong>{BUSINESS_LEGAL_NAME}</strong>, registered at {BUSINESS_REG_ADDRESS}, with GSTIN{' '}
          <strong>{GSTIN}</strong>, FSSAI License <strong>{FSSAI_LICENSE}</strong> and CIN{' '}
          <strong>{CIN}</strong>.
        </>
      }
      sections={[
        {
          heading: 'Use of the Website',
          body: (
            <>
              <p>
                You may browse the site without registering. To place an order you may check out as
                a guest or sign in with your account. You agree to provide accurate, current contact
                and delivery details. We may decline or cancel an order if any information is
                incorrect or fraudulent.
              </p>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials
                and for all activity that occurs under your account. Notify us immediately at{' '}
                {CAFE_EMAIL} if you suspect unauthorised use.
              </p>
            </>
          ),
        },
        {
          heading: 'Orders, Pricing & GST',
          body: (
            <>
              <p>
                All prices are displayed in Indian Rupees (₹) and are inclusive of applicable GST
                (CGST + SGST). Your invoice will show the item subtotal, the GST split, any delivery
                fee, tips, and discounts applied (gift cards, loyalty points).
              </p>
              <p>
                We reserve the right to modify prices at any time. The price charged is the price
                shown at the time you place the order. An order is confirmed only after you receive
                an order confirmation with an order number (format AURA-XXXX).
              </p>
            </>
          ),
        },
        {
          heading: 'Payment Methods',
          body: (
            <>
              <p>
                We accept UPI (Google Pay, PhonePe, Paytm, BHIM), debit/credit cards and netbanking
                via Razorpay, as well as Cash on Delivery (COD) for eligible orders. Online payments
                are processed by our secure payment partners; we do not store your full card or UPI
                credentials.
              </p>
              <p>
                If a payment fails or is disputed, we will assist you with the resolution, but the
                final outcome for online payments is governed by the payment gateway and the
                relevant bank&rsquo;s policies.
              </p>
            </>
          ),
        },
        {
          heading: 'Delivery, Pickup & Cancellation',
          body: (
            <>
              <p>
                We deliver within our serviceable pincodes (see our Shipping &amp; Delivery Policy).
                Delivery times are estimates. You may cancel a pickup or delivery order before it
                enters preparation for a full refund. Once preparation begins, food and beverage
                items are non-refundable (perishable goods). See our Refund Policy for details.
              </p>
            </>
          ),
        },
        {
          heading: 'Intellectual Property',
          body: (
            <>
              <p>
                All content on this website — including text, graphics, logos, images, 3D assets and
                the &ldquo;Aura Cafe&rdquo; name — is owned by Aura Artisan Cafe and is protected by
                Indian copyright and trademark law. You may not reproduce, distribute or create
                derivative works without our prior written consent.
              </p>
            </>
          ),
        },
        {
          heading: 'Limitation of Liability',
          body: (
            <>
              <p>
                To the maximum extent permitted by Indian law, Aura Artisan Cafe shall not be liable
                for any indirect, incidental or consequential damages arising from your use of the
                website or from the preparation, delivery or consumption of our products. Our total
                liability in connection with any order shall not exceed the amount paid for that
                order.
              </p>
              <p>
                Nothing in these terms limits your statutory rights under the Consumer Protection
                Act, 2019.
              </p>
            </>
          ),
        },
        {
          heading: 'Grievance Redressal',
          body: (
            <>
              <p>
                In compliance with the Consumer Protection (E-Commerce) Rules, 2020 and the Digital
                Personal Data Protection Act, 2023, any complaint or grievance may be raised with our
                Grievance Officer:
              </p>
              <p>
                <strong>{GRIEVANCE_OFFICER.name}</strong> — {GRIEVANCE_OFFICER.designation}
                <br />
                Email: {GRIEVANCE_OFFICER.email} · Phone: {GRIEVANCE_OFFICER.phone}
                <br />
                Response time: {GRIEVANCE_OFFICER.responseTime}
              </p>
            </>
          ),
        },
        {
          heading: 'Governing Law & Jurisdiction',
          body: (
            <>
              <p>
                These terms are governed by the laws of India. Any disputes shall be subject to the
                exclusive jurisdiction of the courts at Hooghly, West Bengal, India.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
