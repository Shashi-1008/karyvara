import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { BrainGraphSection, BrainSection } from "@/components/sections";

export const instant = false;

export default function BrainPage() {
  return (
    <PageShell title="Company Brain" subtitle="Everything connected, nothing from zero.">
      <Suspense fallback={null}>
        <BrainGraphSection />
      </Suspense>
      <Suspense fallback={null}>
        <BrainSection />
      </Suspense>
    </PageShell>
  );
}
