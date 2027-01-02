import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { LeadsSection } from "@/components/sections";

export const instant = false;

export default function LeadsPage() {
  return (
    <PageShell title="Leads" subtitle="Where work comes from. Qualify, convert, approval gate.">
      <Suspense fallback={null}>
        <LeadsSection />
      </Suspense>
    </PageShell>
  );
}
