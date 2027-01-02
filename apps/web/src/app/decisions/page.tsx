import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { AuditSection, DecisionsSection } from "@/components/sections";
import { GlassPanel } from "@/components/glass-panel";

export const instant = false;

export default function DecisionsPage() {
  return (
    <PageShell title="Decisions" subtitle="Only the calls that need the Head. Everything audited.">
      <Suspense fallback={<GlassPanel className="p-6"><p className="text-sm text-muted">Checking decisions…</p></GlassPanel>}>
        <DecisionsSection />
      </Suspense>
      <Suspense fallback={null}>
        <AuditSection />
      </Suspense>
    </PageShell>
  );
}
