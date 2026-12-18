import { Suspense } from "react";
import TryOn from "./TryOn";

export default function TryOnPage() {
  return (
    <Suspense fallback={<p className="text-sm text-black/50">Loading…</p>}>
      <TryOn />
    </Suspense>
  );
}
