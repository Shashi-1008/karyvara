import { Suspense } from "react";
import { IntentBar } from "@/components/intent-bar";
import { PageShell } from "@/components/page-shell";
import { BriefSection, CompanySection } from "@/components/sections";
import { GlassPanel } from "@/components/glass-panel";

export const instant = false;

export default function Home() {
  return (
    <PageShell
      title="One head. Many minds."
      subtitle="Your AI company team, under your command. Scope document in, approved final product out."
    >
      <IntentBar />
      <Suspense fallback={<GlassPanel className="p-6"><p className="text-sm text-muted">Waking the company…</p></GlassPanel>}>
        <CompanySection />
      </Suspense>
      <Suspense fallback={null}>
        <BriefSection />
      </Suspense>
    </PageShell>
  );
}
