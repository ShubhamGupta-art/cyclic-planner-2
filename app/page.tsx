"use client";

import { useEffect, useState } from "react";
import { generateYear } from "@/lib/cycle-engine";
import { YearView } from "@/components/year-view";
import { YearPlan } from "@/types";
import { useAppStore } from "@/lib/store";
import { DayModal } from "@/components/day-modal";
import { Sidebar } from "@/components/sidebar";
import { MetricsSidebar } from "@/components/metrics-sidebar";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const setYearPlan = useAppStore((state) => state.setYearPlan);

  // Default Config for MVP
  const START_DATE = new Date("2025-12-29");

  const [plan] = useState<YearPlan>(() => generateYear(START_DATE));

  useEffect(() => {
    setMounted(true);
    setYearPlan(plan);
  }, [plan, setYearPlan]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-base-100 flex font-sans text-base-content">
      <Sidebar />

      {/* Main Content: Offset Left Sidebar (MD/LG) AND Right Sidebar (XL) */}
      <main className="flex-1 transition-all md:ml-16 lg:ml-64 xl:mr-64 bg-base-200/50 min-h-screen">
        <YearView yearPlan={plan} />
        <DayModal />
      </main>

      <MetricsSidebar />
    </div>
  );
}
