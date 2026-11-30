import { Suspense } from "react";
import type { Metadata } from "next";
import AshaApp from "@/components/app/AshaApp";

export const metadata: Metadata = { title: "Pehle 42 Din · ASHA app" };

export default function AppPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-mute">Loading…</div>}>
      <AshaApp />
    </Suspense>
  );
}
