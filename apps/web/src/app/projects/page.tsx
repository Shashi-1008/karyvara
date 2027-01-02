import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { ScopeIntake } from "@/components/scope-intake";
import { ProjectsSection } from "@/components/sections";

export const instant = false;

export default function ProjectsPage() {
  return (
    <PageShell title="Projects" subtitle="Scope in, phased plan, approval, delivery, handover.">
      <ScopeIntake />
      <Suspense fallback={null}>
        <ProjectsSection />
      </Suspense>
    </PageShell>
  );
}
