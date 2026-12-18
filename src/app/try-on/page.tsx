import { Suspense } from "react";
import TryOn from "./TryOn";

export default function TryOnPage() {
  return (
    <Suspense fallback={<div className="shimmer h-[600px]" />}>
      <TryOn />
    </Suspense>
  );
}
