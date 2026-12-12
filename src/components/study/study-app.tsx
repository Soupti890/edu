"use client";

import { useState } from "react";
import { OrbitCardsHero } from "@/components/ui/orbit-cards-hero";
import { StudyPortal, type PortalTab } from "@/components/study/study-portal";

export function StudyApp() {
  const [activeTab, setActiveTab] = useState<PortalTab>("batches");

  const jumpToPortal = (tab: PortalTab) => {
    setActiveTab(tab);
    const el = document.getElementById("portal");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <OrbitCardsHero
        onPrimaryAction={() => jumpToPortal("batches")}
        onSecondaryAction={() => jumpToPortal("tests")}
      />
      <StudyPortal activeTab={activeTab} onTabChange={setActiveTab} />
    </main>
  );
}
