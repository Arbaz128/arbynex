"use client";

import dynamic from "next/dynamic";
import { NearViewport } from "./NearViewport";

const CalculatorImpl = dynamic(() => import("./Calculator").then((m) => m.Calculator), {
  ssr: false,
  loading: () => <IslandSkeleton height={640} label="Loading calculator" />,
});

const LiveAgentImpl = dynamic(() => import("./chat/LiveAgentPanel").then((m) => m.LiveAgentPanel), {
  ssr: false,
  loading: () => <IslandSkeleton height={620} label="Loading agent" />,
});

export function IslandSkeleton({ height, label }: { height: number; label: string }) {
  return (
    <div
      role="status"
      style={{ minHeight: height }}
      className="flex items-center justify-center rounded-[16px] border border-line bg-graphite font-mono text-[12px] uppercase tracking-[0.12em] text-slate"
    >
      {label}…
    </div>
  );
}

export function LazyCalculator({ compact = false }: { compact?: boolean }) {
  return (
    <NearViewport minHeight={compact ? 600 : 680} placeholder={<IslandSkeleton height={compact ? 600 : 680} label="Loading calculator" />}>
      <CalculatorImpl compact={compact} />
    </NearViewport>
  );
}

export function LazyLiveAgent() {
  return (
    <NearViewport minHeight={620} margin="600px" placeholder={<IslandSkeleton height={620} label="Loading agent" />}>
      <LiveAgentImpl />
    </NearViewport>
  );
}
