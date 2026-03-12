"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, AlertCircle, Copy, Check } from "lucide-react";

export default function SettingsPage() {
  const [copied, setCopied] = useState(false);
  const webhookUrl = "https://12paws.whoof.pet/api/whoop/webhook";

  const copyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [tractiveEmail, setTractiveEmail] = useState("");
  const [tractivePassword, setTractivePassword] = useState("");
  const [tractiveStatus, setTractiveStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [tractiveError, setTractiveError] = useState("");

  const connectTraactive = async () => {
    setTractiveStatus("loading");
    setTractiveError("");
    try {
      const res = await fetch("/api/tractive/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: tractiveEmail, password: tractivePassword }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Connection failed");
      }
      setTractiveStatus("success");
    } catch (err: unknown) {
      setTractiveStatus("error");
      setTractiveError(err instanceof Error ? err.message : "Connection failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#06060f] text-white px-4 py-8">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard" className="w-9 h-9 rounded-xl bg-[#0d0d1a] border border-[#1e1e3a] flex items-center justify-center hover:border-[#2a2a4a] transition-all">
            <ArrowLeft size={16} className="text-gray-400" />
          </Link>
          <h1 className="text-xl font-bold">Connect Devices</h1>
        </div>

        {/* Whoop */}
        <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-6 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#0d0d1a] flex items-center justify-center text-xl">⚡</div>
            <div>
              <h2 className="text-white font-bold">Whoop</h2>
              <p className="text-gray-400 text-xs">Recovery · HRV · Sleep · Strain</p>
            </div>
          </div>
          <a
            href="/api/whoop/auth"
            className="w-full py-3 rounded-xl bg-[#00C853] text-black font-bold text-sm flex items-center justify-center hover:bg-[#00e65c] transition-all"
          >
            Connect with Whoop OAuth
          </a>
          <p className="text-gray-500 text-xs mt-2 text-center">
            You&apos;ll be redirected to Whoop to authorize access
          </p>

          {/* Webhook section */}
          <div className="mt-4 pt-4 border-t border-[#1e1e3a]">
            <p className="text-gray-400 text-xs font-medium mb-2">Webhook URL <span className="text-gray-600">(paste in Whoop Developer Console → Model V2)</span></p>
            <div className="flex items-center gap-2 bg-[#0d0d1a] border border-[#1e1e3a] rounded-xl px-3 py-2.5">
              <code className="text-[#4fc3f7] text-xs flex-1 truncate">{webhookUrl}</code>
              <button
                onClick={copyWebhook}
                className="text-gray-400 hover:text-white transition-colors shrink-0"
              >
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
            </div>
            <p className="text-gray-600 text-xs mt-1.5">
              Whoop will push recovery, sleep &amp; workout updates in real-time.
            </p>
          </div>
        </div>

        {/* Tractive */}
        <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#0d0d1a] flex items-center justify-center text-xl">🐾</div>
            <div>
              <h2 className="text-white font-bold">Tractive GPS</h2>
              <p className="text-gray-400 text-xs">Location · Activity · Sleep for your dogs</p>
            </div>
          </div>

          {tractiveStatus === "success" ? (
            <div className="flex items-center gap-2 text-green-400 py-3 justify-center">
              <CheckCircle size={16} />
              <span className="text-sm font-medium">Connected successfully!</span>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Tractive email"
                value={tractiveEmail}
                onChange={(e) => setTractiveEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0d0d1a] border border-[#1e1e3a] text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#4fc3f7] transition-colors"
              />
              <input
                type="password"
                placeholder="Tractive password"
                value={tractivePassword}
                onChange={(e) => setTractivePassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0d0d1a] border border-[#1e1e3a] text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#4fc3f7] transition-colors"
              />
              {tractiveStatus === "error" && (
                <div className="flex items-center gap-2 text-red-400 text-xs">
                  <AlertCircle size={12} />
                  <span>{tractiveError}</span>
                </div>
              )}
              <button
                onClick={connectTraactive}
                disabled={tractiveStatus === "loading" || !tractiveEmail || !tractivePassword}
                className="w-full py-3 rounded-xl bg-[#4fc3f7] text-black font-bold text-sm hover:bg-[#81d4fa] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {tractiveStatus === "loading" ? "Connecting…" : "Connect Tractive"}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 p-4 bg-[#0a0a18] border border-[#1e1e3a] rounded-2xl">
          <p className="text-gray-500 text-xs leading-relaxed">
            <strong className="text-gray-400">Dog names & breeds</strong> can be configured in{" "}
            <code className="text-[#4fc3f7]">/src/lib/mock-data.ts</code> until Tractive returns
            pet metadata for your tracker IDs.
          </p>
        </div>
      </div>
    </div>
  );
}
