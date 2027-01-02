import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { BookingsSection } from "@/components/sections";

export const instant = false;

export default function BookingsPage() {
  return (
    <PageShell title="Bookings" subtitle="Clinic appointments and garage services. One core, two industry packs.">
      <Suspense fallback={null}>
        <BookingsSection />
      </Suspense>
    </PageShell>
  );
}
