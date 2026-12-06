import type { Metadata } from "next";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "FAQ — dabba" };

const faqs = [
  ["What do I get?", "A PDF of your box laid flat, at true size, with solid cut lines and dashed fold lines. Print it, cut along the solid lines, fold along the dashed ones and glue the side flap."],
  ["Which paper should I use?", "Test on plain paper first. For the real box use 300–350 GSM board (SBS or FBB). For inserts use 400 GSM or two sheets glued together."],
  ["What size sheet do I need?", "The app picks the smallest sheet that fits: A4, A3, 12×18\" or 13×19\". Most small perfume and cosmetic boxes need A3."],
  ["How do I print at the right size?", "Choose Actual size / 100% in the print settings, never “Fit to page”. Check the 100 mm scale bar with a ruler."],
  ["What does “Hold product tight” do?", "It adds two cardboard inserts: a base that grips the bottom of the bottle and a collar around the neck, so glass bottles don't move."],
  ["Do I need an account?", "No, for test PDFs. Yes, to save designs and buy the print-ready PDF, so you can download it again later."],
  ["How do I pay?", "UPI (Google Pay, PhonePe, Paytm), debit or credit card, or netbanking, through Razorpay."],
  ["Can I get a refund?", "Yes, if the file doesn't work as described. See the refund policy."],
  ["Is there an app?", "Yes. See the Get the app page. Your account works on the app and the website."],
];

export default function FaqPage() {
  return (
    <Prose title="Frequently asked questions">
      {faqs.map(([q, a]) => (
        <details key={q} className="border-b border-line py-3">
          <summary className="cursor-pointer list-none py-1 font-medium text-ink">{q}</summary>
          <p className="mt-2 text-muted">{a}</p>
        </details>
      ))}
    </Prose>
  );
}
