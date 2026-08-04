import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { GRIEVANCE_OFFICER, CAFE_EMAIL, CAFE_PHONE, BUSINESS_NAME } from '@/lib/cafe-constants';

export const metadata: Metadata = {
  title: 'Privacy Policy | Aura Artisan Cafe',
  description:
    'How Aura Artisan Cafe collects, uses and protects your personal data, in compliance with India’s DPDP Act, 2023 and the IT Act, 2000.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="03-08-2026"
      intro={
        <>
          {BUSINESS_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is committed to protecting your
          personal data in accordance with the Digital Personal Data Protection Act, 2023 (DPDP
          Act), the Information Technology Act, 2000 and the rules made thereunder. This policy
          explains what data we collect, why, and the rights you have over it.
        </>
      }
      sections={[
        {
          heading: 'Information We Collect',
          body: (
            <>
              <p>
                <strong>Account & order data:</strong> your name, email address, phone number,
                delivery address, order history, and loyalty/gift-card activity.
              </p>
              <p>
                <strong>Payment data:</strong> we do not store full card numbers or UPI credentials.
                Payments are processed by Razorpay; only a payment reference and status are stored
                with us.
              </p>
              <p>
                <strong>Usage data:</strong> device/browser information, IP address, and pages
                visited, collected to operate and improve the website.
              </p>
            </>
          ),
        },
        {
          heading: 'How We Use Your Data',
          body: (
            <>
              <p>
                We use your data to process and fulfil orders, send order updates (including
                real-time status via our order tracker), manage your Aura Club loyalty points and
                gift cards, respond to enquiries, prevent fraud, and comply with legal obligations.
                Where required by the DPDP Act, we rely on your consent, which you may withdraw at
                any time.
              </p>
            </>
          ),
        },
        {
          heading: 'Sharing of Data',
          body: (
            <>
              <p>
                We share data only with trusted partners needed to fulfil your order: payment
                gateways (Razorpay), delivery partners, and our hosting/analytics providers. We do
                not sell your personal data to third parties.
              </p>
            </>
          ),
        },
        {
          heading: 'Cookies & Local Storage',
          body: (
            <>
              <p>
                We use cookies and browser local storage to keep you signed in, remember your cart,
                and store your language preference. You can disable cookies in your browser, though
                some features (such as the cart) may not work correctly.
              </p>
            </>
          ),
        },
        {
          heading: 'Data Retention & Security',
          body: (
            <>
              <p>
                We retain personal data only as long as necessary for the purposes described above
                or as required by Indian law (for example, records relevant to tax/GST must be kept
                for 6 years). We apply reasonable technical and organisational safeguards, including
                encrypted transmission (HTTPS) and restricted access to personal data.
              </p>
            </>
          ),
        },
        {
          heading: 'Your Rights',
          body: (
            <>
              <p>
                Under the DPDP Act you have the right to access, correct, and erase your personal
                data, and to withdraw consent. You can update your profile from your account page, or
                write to us to exercise any of these rights.
              </p>
            </>
          ),
        },
        {
          heading: 'Children’s Privacy',
          body: (
            <>
              <p>
                Our services are intended for users aged 18 and above. We do not knowingly collect
                data from children without verifiable parental consent as required by law.
              </p>
            </>
          ),
        },
        {
          heading: 'Grievance / Data Protection Officer',
          body: (
            <>
              <p>
                For any privacy-related complaint or to exercise your rights, contact our Grievance
                &amp; Nodal Officer:
              </p>
              <p>
                <strong>{GRIEVANCE_OFFICER.name}</strong> — {GRIEVANCE_OFFICER.designation}
                <br />
                Email: {GRIEVANCE_OFFICER.email} · Phone: {GRIEVANCE_OFFICER.phone}
                <br />
                We respond to every request {GRIEVANCE_OFFICER.responseTime}. You may also reach us
                at {CAFE_EMAIL} or {CAFE_PHONE}.
              </p>
            </>
          ),
        },
        {
          heading: 'Changes to This Policy',
          body: (
            <>
              <p>
                We may update this policy from time to time. The &ldquo;Last updated&rdquo; date at
                the top reflects the most recent revision. Continued use of the website after
                changes constitutes acceptance of the updated policy.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
