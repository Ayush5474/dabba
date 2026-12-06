import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Terms of Service — dabba" };

export default function TermsPage() {
  return (
    <Prose title="Terms of Service" updated="[DATE]">
      <p><strong>Template: have a lawyer review before launch.</strong> These terms apply to dabba, run by [BUSINESS NAME], [ADDRESS], India.</p>
      <h2>1. The service</h2>
      <p>dabba creates printable packaging layouts (PDF files) from sizes and artwork you provide. You are responsible for checking the fit by printing a test before producing boxes.</p>
      <h2>2. Accounts</h2>
      <p>You must give a valid email and keep your password safe. You can delete your account at any time from the Account page.</p>
      <h2>3. Payments</h2>
      <p>Prices are in Indian Rupees and include applicable taxes. Payments are processed by Razorpay. A paid design can be re-downloaded from your account.</p>
      <h2>4. Your content</h2>
      <p>You keep all rights to logos and text you upload. You confirm you have the right to use them. You give us permission to store and process them only to make your files.</p>
      <h2>5. Acceptable use</h2>
      <p>Don&apos;t upload content you don&apos;t own, or that is illegal, or try to break or overload the service.</p>
      <h2>6. Liability</h2>
      <p>Files are provided as-is. We are not responsible for printing costs or material wasted without a test print. Our total liability is limited to the amount you paid for the design.</p>
      <h2>7. Changes</h2>
      <p>We may update these terms and will post changes on this page. Governing law: India; courts of [CITY].</p>
      <h2>Contact</h2>
      <p><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </Prose>
  );
}
