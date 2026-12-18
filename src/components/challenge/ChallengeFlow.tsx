"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  Gift,
  HelpCircle,
  Loader2,
  Send,
  Sparkles,
  TreePine,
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
  const [allowRetry, setAllowRetry] = useState<boolean>(true);
  const [starting, setStarting] = useState(false);
  const [retrying, setRetrying] = useState(false);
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
        setAllowRetry(challengeMeta.allowRetry ?? true);

        if (!challengeMeta.isActive) {
          setPhase("inactive");
          return;
        }

        const statusRes = await fetchChallengeStatus(uniqueCode);
        if (!statusRes.isActive) {
          setPhase("inactive");
          return;
        }

        if (statusRes.hasSession && statusRes.status === "in_progress" && statusRes.clue) {
          setCurrentClue(statusRes.clue);
          setPhase("clue");
          return;
        }

        if (statusRes.hasSession && statusRes.status === "won" && statusRes.person) {
          setRevealedPerson(statusRes.person);
          setResultMessage(statusRes.message || "Congratulations! You found me! 🎉");
          setPhase("won");
          return;
        }

        if (statusRes.hasSession && statusRes.status === "lost" && statusRes.person) {
          setRevealedPerson(statusRes.person);
          setResultMessage(statusRes.message || "");
          setAllowRetry(statusRes.allowRetry ?? true);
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
        setPhase("inactive");
      } else {
        setApiError(
          err instanceof Error ? err.message : "Could not start challenge."
        );
      }
    } finally {
      setStarting(false);
    }
  }

  async function handleRetry() {
    if (retrying) return;
    setRetrying(true);
    setApiError("");
    setWrongFeedback("");
    try {
      const res = await startChallenge(uniqueCode, true);
      setCurrentClue(res.clue);
      setRevealedPerson(null);
      reset({ answer: "" });
      setPhase("clue");
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Unable to restart challenge."
      );
    } finally {
      setRetrying(false);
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
        setAllowRetry(res.allowRetry ?? true);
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
        <div className="w-full rounded-3xl border border-white/20 bg-white/95 p-7 text-center text-slate-900 shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <HelpCircle className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Mystery Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {apiError ||
              "We couldn't find a Secret Santa challenge matching this QR code."}
          </p>
        </div>
      )}

      {phase === "inactive" && (
        <InactiveChallenge title={meta?.title} message={meta?.message} />
      )}

      {phase === "landing" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative w-full overflow-hidden rounded-3xl border border-amber-300/35 bg-white/95 p-7 text-center text-slate-900 shadow-2xl"
        >
          <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-red-700 via-amber-400 to-emerald-800" />

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg shadow-red-600/25"
          >
            <Gift className="h-8 w-8" />
          </motion.div>

          {meta?.title && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <TreePine className="h-3.5 w-3.5" />
              {meta.title}
            </span>
          )}

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl">
            Who Am I? 🎄
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Someone has left you a little mystery. Can you figure out who?
          </p>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-amber-700">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>3 clues · Guess the person behind your gift</span>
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
            className="mt-7 w-full bg-gradient-to-r from-emerald-800 to-emerald-900 text-white shadow-md hover:from-emerald-900 hover:to-emerald-950"
          >
            {starting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Opening Clue 1...
              </>
            ) : (
              "Start Challenge"
            )}
          </Button>
        </motion.div>
      )}

      {phase === "clue" && currentClue && (
        <div className="w-full space-y-4">
          {/* Progress header */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
              <span>Clue {currentClue.clueNumber} of 3</span>
              <span>
                {Math.round((currentClue.clueNumber / 3) * 100)}% Mystery Trail
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    step <= currentClue.clueNumber
                      ? "bg-gradient-to-r from-amber-300 to-amber-400 shadow-sm shadow-amber-300/50"
                      : "bg-white/20"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Clue Card with AnimatePresence */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentClue.clueNumber}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.3 }}
              className="relative overflow-hidden rounded-3xl border border-amber-300/35 bg-white/95 p-6 text-slate-900 shadow-2xl"
            >
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-700 via-amber-400 to-red-600" />

              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                  🎅 Clue #{currentClue.clueNumber}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Who Am I?
                </span>
              </div>

              {wrongFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800"
                >
                  {wrongFeedback}
                </motion.div>
              )}

              <blockquote className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 font-display text-lg leading-relaxed text-emerald-950">
                &ldquo;{currentClue.clueText}&rdquo;
              </blockquote>

              <form
                onSubmit={handleSubmit(onSubmitAnswer)}
                className="mt-5 space-y-3"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="guess-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Your Guess
                  </label>
                  <Input
                    id="guess-input"
                    placeholder="Enter person's name..."
                    autoComplete="off"
                    disabled={isSubmitting}
                    className="h-12 rounded-xl border-slate-200 bg-white text-base"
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
                  className="w-full bg-gradient-to-r from-red-700 to-red-800 text-white hover:from-red-800 hover:to-red-900"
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
          allowRetry={allowRetry}
          retrying={retrying}
          onRetry={handleRetry}
        />
      )}
    </ChristmasBackdrop>
  );
}
