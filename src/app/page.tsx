import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#06060f] flex flex-col items-center justify-center text-white px-4">
      <div className="text-center max-w-xl">
        <div className="text-6xl mb-4">🐾</div>
        <h1 className="text-5xl font-black tracking-tight mb-2">12paws</h1>
        <p className="text-gray-400 text-lg mb-2">Your health & your dogs, together</p>
        <p className="text-gray-500 text-sm mb-10">
          One dashboard for you and your pack.<br />
          Powered by Whoop &amp; Tractive GPS.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/dashboard"
            className="px-8 py-3 rounded-2xl bg-white text-black font-bold text-sm hover:bg-gray-100 transition-all"
          >
            Open Dashboard
          </Link>
          <Link
            href="/settings"
            className="px-8 py-3 rounded-2xl bg-[#0d0d1a] border border-[#1e1e3a] text-gray-300 font-semibold text-sm hover:border-[#2a2a4a] transition-all"
          >
            Connect Devices
          </Link>
        </div>
      </div>

      <div className="mt-20 grid grid-cols-3 gap-6 text-center max-w-lg">
        {[
          { emoji: "⚡", label: "Whoop", desc: "Recovery · HRV · Sleep · Strain" },
          { emoji: "📍", label: "Tractive GPS", desc: "Location · Activity · Sleep" },
          { emoji: "🐾", label: "3 Dogs", desc: "Individual health profiles" },
        ].map((item) => (
          <div key={item.label} className="bg-[#0a0a18] border border-[#1e1e3a] rounded-2xl p-4">
            <div className="text-2xl mb-2">{item.emoji}</div>
            <div className="text-white font-semibold text-sm">{item.label}</div>
            <div className="text-gray-500 text-xs mt-1">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
