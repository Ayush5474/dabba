import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy Policy — dabba" };

export default function PrivacyPage() {
  return (
    <Prose title="Privacy Policy" updated="[DATE]">
      <p><strong>Template: have a lawyer review before launch</strong> (India&apos;s Digital Personal Data Protection Act, 2023).</p>
      <h2>What we collect</h2>
      <ul>
        <li>Account: name, email, password (stored hashed by our auth provider).</li>
        <li>Designs: box sizes, text and logos you upload.</li>
        <li>Payments: order and payment IDs. Card and UPI details are handled by Razorpay. We never see them.</li>
        <li>Basic technical logs needed to run and secure the service.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To run your account, make your files, process payments, send service emails (verification, receipts) and answer support requests. We don&apos;t sell your data.</p>
      <h2>Who processes it</h2>
      <p>Supabase (database, login, file storage), Razorpay (payments), our hosting provider. Data may be stored outside India with these providers.</p>
      <h2>Your rights</h2>
      <p>You can view and edit your details on the Account page, and delete your account and all designs there at any time. For anything else, email us.</p>
      <h2>Retention</h2>
      <p>We keep your data while your account is active. Payment records are kept as required by tax law.</p>
      <h2>Contact / grievance officer</h2>
      <p>[NAME], <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </Prose>
  );
}
