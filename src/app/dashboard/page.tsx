"use client";

import { useState, useCallback } from "react";
import { SystemHeader } from "@/components/dashboard/SystemHeader";
import { WhoopPanel } from "@/components/whoop/WhoopPanel";
import { DogsPanel } from "@/components/tractive/DogsPanel";
import { CorrelationInsights } from "@/components/dashboard/CorrelationInsights";
import { FamilyOverview } from "@/components/dashboard/FamilyOverview";
import { MOCK_SNAPSHOT, MOCK_DOGS } from "@/lib/mock-data";

export default function DashboardPage() {
  const [snapshot, setSnapshot] = useState(MOCK_SNAPSHOT);
  const [dogs] = useState(MOCK_DOGS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [whoopConnected, setWhoopConnected] = useState(true);
  const [tractiveConnected, setTractiveConnected] = useState(true);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // In production: fetch from /api/whoop/snapshot and /api/tractive/dogs
    await new Promise((r) => setTimeout(r, 1200));
    setIsRefreshing(false);
  }, []);

  const handleConnectWhoop = () => {
    window.location.href = "/api/whoop/auth";
  };

  const handleConnectTractive = () => {
    window.location.href = "/api/tractive/auth";
  };

  return (
    <div className="min-h-screen bg-[#06060f] text-white">
      <div className="max-w-5xl mx-auto px-4 pb-10">
        <SystemHeader onRefresh={handleRefresh} isRefreshing={isRefreshing} />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-2">

          {/* Left column: Whoop + Insights */}
          <div className="lg:col-span-1 flex flex-col gap-5">
            <WhoopPanel
              snapshot={snapshot.user}
              isConnected={whoopConnected}
              onConnect={handleConnectWhoop}
            />
            <FamilyOverview snapshot={snapshot} />
          </div>

          {/* Middle + Right: Dogs + Insights */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <CorrelationInsights snapshot={snapshot} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {dogs.map((dog) => (
                <div key={dog.id}>
                  <DogsPanel
                    dogs={[dog]}
                    isConnected={tractiveConnected}
                    onConnect={handleConnectTractive}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
