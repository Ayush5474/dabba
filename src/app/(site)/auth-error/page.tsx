import type { Metadata } from "next";
import { AuthCard } from "@/components/AuthCard";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Link expired — dabba" };

export default function AuthErrorPage() {
  return (
    <AuthCard title="This link has expired" subtitle="Verification and reset links work once and expire after a while. Ask for a new one.">
      <ButtonLink href="/login">Back to log in</ButtonLink>
      <ButtonLink href="/forgot-password" variant="outline">Reset password</ButtonLink>
    </AuthCard>
  );
}
