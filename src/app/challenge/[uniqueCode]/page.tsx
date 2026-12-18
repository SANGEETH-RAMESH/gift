import React from "react";
import { ChallengeFlow } from "@/components/challenge/ChallengeFlow";

export default async function ChallengePage({
  params,
}: {
  params: Promise<{ uniqueCode: string }>;
}) {
  const { uniqueCode } = await params;
  return <ChallengeFlow uniqueCode={uniqueCode} />;
}
