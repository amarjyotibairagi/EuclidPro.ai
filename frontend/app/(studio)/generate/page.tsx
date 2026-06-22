import React, { Suspense } from "react";
import GenerationFlowShell from "../../../src/components/studio/GenerationFlowShell";

export const metadata = {
  title: "AI Course Architect - EuclidPro"
};

type SearchParams = { [key: string]: string | string[] | undefined };

export default async function GeneratePage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const resolvedParams = await props.searchParams;
  const requestId = typeof resolvedParams.requestId === "string" ? resolvedParams.requestId : undefined;

  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-bg-base">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-brand-teal border-t-transparent animate-spin" />
          <span className="text-xs text-text-muted">Loading AI Architect...</span>
        </div>
      </div>
    }>
      <GenerationFlowShell initialRequestId={requestId} />
    </Suspense>
  );
}
