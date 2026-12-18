"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  HelpCircle,
  Loader2,
  Search,
  Send,
} from "lucide-react";
import {
  ApiError,
  fetchChallengeStatus,
  fetchPublicChallenge,
  startChallenge,
  submitChallengeAnswer,
} from "@/lib/api";
import { AnswerFormValues, answerFormSchema } from "@/lib/validations";
import { PublicChallengeMeta, PublicClue, RevealedPerson } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChristmasBackdrop } from "./ChristmasBackdrop";
import { FailureReveal } from "./FailureReveal";
import { FestiveCard, SantaHatIcon, SparkleIcon } from "./FestiveCard";
import { InactiveChallenge } from "./InactiveChallenge";
import { SuccessModal } from "./SuccessModal";

type ScreenPhase =
  | "loading"
  | "not_found"
  | "inactive"
  | "landing"
  | "clue"
  | "won"
  | "lost";

export function ChallengeFlow({ uniqueCode }: { uniqueCode: string }) {
  const [phase, setPhase] = useState<ScreenPhase>("loading");
  const [meta, setMeta] = useState<PublicChallengeMeta | null>(null);
  const [currentClue, setCurrentClue] = useState<PublicClue | null>(null);
  const [revealedPerson, setRevealedPerson] = useState<RevealedPerson | null>(
    null
  );
  const [resultMessage, setResultMessage] = useState<string>("");
  const [solvedOnClue, setSolvedOnClue] = useState<number | undefined>();
  const [starting, setStarting] = useState(false);
  const [wrongFeedback, setWrongFeedback] = useState<string>("");
  const [apiError, setApiError] = useState<string>("");

  const initializedRef = useRef(false);
  const submittingLockRef = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AnswerFormValues>({
    resolver: zodResolver(answerFormSchema),
    defaultValues: { answer: "" },
  });

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    async function load() {
      try {
        const challengeMeta = await fetchPublicChallenge(uniqueCode, true);
        setMeta(challengeMeta);

        if (!challengeMeta.isActive) {
          setPhase("inactive");
          return;
        }

        const statusRes = await fetchChallengeStatus(uniqueCode);
        if (!statusRes.isActive) {
          setPhase("inactive");
          return;
        }

        if (
          statusRes.hasSession &&
          statusRes.status === "in_progress" &&
          statusRes.clue
        ) {
          setCurrentClue(statusRes.clue);
          setPhase("clue");
          return;
        }

        if (
          statusRes.hasSession &&
          statusRes.status === "won" &&
          statusRes.person
        ) {
          setRevealedPerson(statusRes.person);
          setResultMessage(
            statusRes.message || "Congratulations! You found me! 🎉"
          );
          setPhase("won");
          return;
        }

        if (
          statusRes.hasSession &&
          statusRes.status === "lost" &&
          statusRes.person
        ) {
          setRevealedPerson(statusRes.person);
          setResultMessage(statusRes.message || "");
          setPhase("lost");
          return;
        }

        setPhase("landing");
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setPhase("not_found");
        } else {
          setApiError("Unable to load this Secret Santa mystery right now.");
          setPhase("not_found");
        }
      }
    }

    load();
  }, [uniqueCode]);

  async function handleStart() {
    if (starting) return;
    setStarting(true);
    setApiError("");
    setWrongFeedback("");
    try {
      const res = await startChallenge(uniqueCode, false);
      setCurrentClue(res.clue);
      reset({ answer: "" });
      setPhase("clue");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        const statusRes = await fetchChallengeStatus(uniqueCode).catch(() => null);
        if (statusRes && !statusRes.isActive) {
          setPhase("inactive");
        } else if (statusRes?.status === "won" && statusRes.person) {
          setRevealedPerson(statusRes.person);
          setResultMessage(
            statusRes.message || "Congratulations! You found me! 🎉"
          );
          setPhase("won");
        } else if (statusRes?.status === "lost" && statusRes.person) {
          setRevealedPerson(statusRes.person);
          setResultMessage(statusRes.message || "");
          setPhase("lost");
        } else {
          setApiError(err.message);
        }
      } else {
        setApiError(
          err instanceof Error ? err.message : "Could not start challenge."
        );
      }
    } finally {
      setStarting(false);
    }
  }

  async function onSubmitAnswer(values: AnswerFormValues) {
    if (!currentClue || submittingLockRef.current) return;
    submittingLockRef.current = true;
    setApiError("");
    setWrongFeedback("");

    try {
      const res = await submitChallengeAnswer(
        uniqueCode,
        values.answer,
        currentClue.clueNumber
      );

      if (res.correct && res.status === "won" && res.person) {
        setRevealedPerson(res.person);
        setResultMessage(res.message || "Congratulations! You found me! 🎉");
        setSolvedOnClue(res.solvedOnClue);
        setPhase("won");
        return;
      }

      if (!res.correct && res.status === "in_progress" && res.clue) {
        setWrongFeedback("Not quite! Here is your next clue...");
        setCurrentClue(res.clue);
        reset({ answer: "" });
        return;
      }

      if (!res.correct && res.status === "lost" && res.person) {
        setRevealedPerson(res.person);
        setResultMessage(res.message || "");
        setPhase("lost");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setPhase("inactive");
      } else if (err instanceof ApiError) {
        setApiError(err.message);
      } else {
        setApiError("Something went wrong verifying your guess.");
      }
    } finally {
      submittingLockRef.current = false;
    }
  }

  return (
    <ChristmasBackdrop>
      {phase === "loading" && (
        <div className="flex flex-col items-center gap-3 text-amber-100">
          <Loader2 className="h-8 w-8 animate-spin text-amber-300" />
          <p className="text-sm font-medium">Unwrapping your mystery...</p>
        </div>
      )}

      {phase === "not_found" && (
        <FestiveCard className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <HelpCircle className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0b3b22]">
            Mystery Not Found
          </h1>
          <p className="mt-2 text-sm text-[#4a443c]">
            {apiError ||
              "We couldn't find a Secret Santa challenge matching this QR code."}
          </p>
        </FestiveCard>
      )}

      {phase === "inactive" && (
        <InactiveChallenge title={meta?.title} message={meta?.message} />
      )}

      {phase === "landing" && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full"
        >
          <FestiveCard className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6ead5] px-3.5 py-1 text-xs font-semibold text-[#0b3b22]">
              <Bell className="h-3.5 w-3.5" />
              {meta?.title || "Christmas Mystery"}
            </span>

            {/* Who Am I? with gold sparkles and tilted Santa hat */}
            <div className="relative mt-5 flex items-center justify-center gap-2">
              <SparkleIcon className="h-6 w-6 shrink-0" />
              <h1 className="relative inline-block font-display text-[2.25rem] font-extrabold leading-none tracking-tight text-[#0b3b22] sm:text-[2.45rem]">
                Who Am I?
                <SantaHatIcon className="pointer-events-none absolute -right-5 -top-5 rotate-12" />
              </h1>
              <SparkleIcon className="mt-4 h-5 w-5 shrink-0" />
            </div>

            <p className="mx-auto mt-3.5 max-w-[260px] text-[15px] leading-relaxed text-[#3d3731]">
              Someone has left you a little mystery. Can you figure out who?
            </p>

            {/* 3 Clues info pill */}
            <div className="mt-5 flex items-center justify-center gap-2.5 rounded-2xl bg-[#e6ead5] px-4 py-3 text-left text-xs text-[#193b26]">
              <Search className="h-4 w-4 shrink-0 text-[#0b3b22]" />
              <span className="leading-snug">
                <strong className="font-bold">3 Clues</strong> • Guess the person
                behind your gift
              </span>
            </div>

            {apiError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {apiError}
              </div>
            )}

            <Button
              type="button"
              size="lg"
              onClick={handleStart}
              disabled={starting}
              className="mt-6 h-13 w-full rounded-full bg-gradient-to-b from-[#d91a21] to-[#a70c13] py-3.5 text-base font-bold text-white shadow-[0_10px_20px_rgba(167,12,19,0.38),inset_0_1px_1px_rgba(255,255,255,0.35)] transition hover:from-[#e02028] hover:to-[#980b12]"
            >
              {starting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Opening Clue 1...
                </>
              ) : (
                <>
                  Start Challenge
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </FestiveCard>
        </motion.div>
      )}

      {phase === "clue" && currentClue && (
        <div className="w-full space-y-3">
          {/* Progress header */}
          <div className="rounded-2xl border border-white/20 bg-[#052919]/80 p-3.5 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
              <span>Clue {currentClue.clueNumber} of 3</span>
              <span>
                {Math.round((currentClue.clueNumber / 3) * 100)}% Mystery Trail
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-2 rounded-full transition-all duration-300 ${step <= currentClue.clueNumber
                    ? "bg-gradient-to-r from-amber-300 to-amber-400 shadow-sm shadow-amber-300/50"
                    : "bg-white/20"
                    }`}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentClue.clueNumber}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28 }}
            >
              <FestiveCard showGiftTopper={false} className="pt-6 text-left">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6ead5] px-3 py-1 text-xs font-bold text-[#0b3b22]">
                    🎅 Clue #{currentClue.clueNumber}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Who Am I?
                  </span>
                </div>

                {wrongFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
                  >
                    {wrongFeedback}
                  </motion.div>
                )}

                <blockquote className="rounded-2xl border border-[#dce2c8] bg-[#e6ead5]/70 p-4 font-display text-lg leading-relaxed text-[#0b3b22]">
                  &ldquo;{currentClue.clueText}&rdquo;
                </blockquote>

                <form
                  onSubmit={handleSubmit(onSubmitAnswer)}
                  className="mt-5 space-y-3"
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="guess-input"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      Your Guess
                    </label>
                    <Input
                      id="guess-input"
                      placeholder="Enter person's name..."
                      autoComplete="off"
                      disabled={isSubmitting}
                      className="h-12 rounded-xl border-[#d8ccb8] bg-white text-base"
                      {...register("answer")}
                    />
                    {errors.answer && (
                      <p className="text-xs text-red-600">
                        {errors.answer.message}
                      </p>
                    )}
                  </div>

                  {apiError && (
                    <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                      {apiError}
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="h-12 w-full rounded-full bg-gradient-to-b from-[#d91a21] to-[#a70c13] font-bold text-white shadow-[0_8px_18px_rgba(167,12,19,0.35)] hover:from-[#e02028] hover:to-[#980b12]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking with Santa...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Guess
                      </>
                    )}
                  </Button>
                </form>
              </FestiveCard>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {phase === "won" && revealedPerson && (
        <SuccessModal
          person={revealedPerson}
          message={resultMessage}
          solvedOnClue={solvedOnClue}
        />
      )}

      {phase === "lost" && revealedPerson && (
        <FailureReveal
          person={revealedPerson}
          message={resultMessage}
        />
      )}
    </ChristmasBackdrop>
  );
}
