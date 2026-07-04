"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

interface SensorData {
  time: string;
  temperature: number;
}

const ChartComponent = dynamic(
  () => import("./components/chart"),
  { ssr: false }
);

export default function Home() {
  const [data, setData] = useState<SensorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSensorData(isInitial = false) {
      try {
        if (isInitial) setLoading(true);
        setError(null);

        const res = await fetch("/api/sensor");

        if (!res.ok) {
          throw new Error(`Failed to fetch: ${res.status}`);
        }

        const json: SensorData[] = await res.json();
        // Keep only the last 1 minute of data
        const oneMinuteAgo = Date.now() - 60 * 1000;
        const recent = json.filter((d) => new Date(d.time).getTime() >= oneMinuteAgo);
        if (isMounted) setData(recent);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("Error fetching sensor data:", err);
        if (isMounted) {
          setError(message);
        }
      } finally {
        if (isInitial && isMounted) setLoading(false);
      }
    }

    loadSensorData(true);

    const intervalId = setInterval(() => {
      loadSensorData(false);
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return (
    <main className="h-screen overflow-hidden bg-[#0f172a] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] p-6 md:p-10 font-sans text-slate-200">
      <div className="max-w-6xl mx-auto flex flex-col h-full space-y-6">
        <header className="flex flex-col items-center sm:items-start justify-center py-6">
          <div className="inline-flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight">
              IoT Nexus
            </h1>
          </div>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl">
            Real-time telemetry and advanced sensor analytics.
          </p>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-[500px] backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl shadow-2xl">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-t-2 border-violet-500 animate-spin"></div>
                <div className="absolute inset-2 rounded-full border-r-2 border-fuchsia-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
              </div>
              <p className="text-slate-300 font-medium animate-pulse">Establishing connection...</p>
            </div>
          </div>
        ) : error ? (
          <div className="backdrop-blur-xl bg-red-500/10 border border-red-500/20 rounded-3xl p-8 shadow-2xl flex items-start space-x-4">
            <div className="p-3 bg-red-500/20 rounded-2xl">
              <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-200 mb-1">Connection Error</h3>
              <p className="text-red-300/80">{error}</p>
            </div>
          </div>
        ) : data.length > 0 ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="group relative flex-1 flex flex-col backdrop-blur-xl bg-slate-900/40 border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-500 hover:border-violet-500/30 hover:bg-slate-900/60 hover:shadow-violet-500/10 hover:shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl pointer-events-none"></div>
              
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1 flex items-center space-x-2">
                    <span>Temperature Over Time</span>
                  </h2>
                  <p className="text-slate-400 text-sm">Live environmental monitoring</p>
                </div>
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                  <span className="text-green-400 text-xs font-semibold tracking-wider uppercase">Live</span>
                </div>
              </div>
              
              <div className="relative flex-1 min-h-0 w-full">
                <ChartComponent data={data} />
              </div>
            </div>
          </div>
        ) : (
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-12 text-center shadow-2xl">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
              <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-slate-200 mb-2">No Data Available</h3>
            <p className="text-slate-400">Sensors are currently not transmitting any data.</p>
          </div>
        )}
      </div>
    </main>
  );
}