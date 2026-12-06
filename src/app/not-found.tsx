import { SiteShell } from "@/components/SiteShell";
import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <SiteShell>
      <Container className="flex flex-col items-start gap-4 py-24">
        <p className="text-sm text-muted">404</p>
        <h1 className="text-4xl font-semibold tracking-tight">This page doesn&apos;t exist.</h1>
        <ButtonLink href="/">Go home</ButtonLink>
      </Container>
    </SiteShell>
  );
}
