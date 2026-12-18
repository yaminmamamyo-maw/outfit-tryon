"use client";
import { useEffect, useState } from "react";

export type ServiceStatus = { tryOn: boolean; stylist: boolean; accounts: boolean };

export function useStatus(): ServiceStatus | null {
  const [s, setS] = useState<ServiceStatus | null>(null);
  useEffect(() => {
    fetch("/api/status").then((r) => r.json()).then(setS).catch(() => setS({ tryOn: false, stylist: false, accounts: false }));
  }, []);
  return s;
}
