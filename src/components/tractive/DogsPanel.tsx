"use client";

import { useState } from "react";
import { Dog } from "@/types";
import { DogCard } from "./DogCard";

interface DogsPanelProps {
  dogs: Dog[];
  isConnected: boolean;
  onConnect?: () => void;
}

export function DogsPanel({ dogs, isConnected, onConnect }: DogsPanelProps) {
  const [selectedDogId, setSelectedDogId] = useState<string | null>(null);

  if (!isConnected) {
    return (
      <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-8 flex flex-col items-center justify-center gap-4 min-h-[300px]">
        <div className="w-16 h-16 rounded-2xl bg-[#0d0d1a] flex items-center justify-center text-3xl">
          🐾
        </div>
        <div className="text-center">
          <h3 className="text-white font-semibold text-lg">Connect Tractive</h3>
          <p className="text-gray-400 text-sm mt-1">Track location, activity & sleep of your dogs</p>
        </div>
        <button
          onClick={onConnect}
          className="px-6 py-3 rounded-xl bg-[#4fc3f7] text-black font-semibold text-sm transition-all hover:bg-[#81d4fa]"
        >
          Connect Tractive
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-bold text-xl">Your Dogs</h2>
        <span className="text-gray-400 text-sm">via Tractive GPS</span>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {dogs.map((dog) => (
          <DogCard
            key={dog.id}
            dog={dog}
            isActive={selectedDogId === dog.id}
            onClick={() => setSelectedDogId(selectedDogId === dog.id ? null : dog.id)}
          />
        ))}
      </div>
    </div>
  );
}
