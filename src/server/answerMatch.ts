function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchesSingleCandidate(submitted: string, candidate: string): boolean {
  if (!submitted || !candidate) return false;
  if (submitted === candidate) return true;

  const expectedWords = candidate.split(" ").filter(Boolean);
  const submittedWords = submitted.split(" ").filter(Boolean);

  // Single-word guess (e.g., "Sangeeth" against "Sangeeth Ramesh")
  if (submittedWords.length === 1) {
    const guess = submittedWords[0];
    if (guess.length < 2) return false;

    for (const word of expectedWords) {
      if (guess === word) return true;
      // Allow 1-character typo tolerance on names >= 5 chars (e.g. Sangeeeth <-> Sangeeth)
      if (guess.length >= 5 && word.length >= 5) {
        if (levenshteinDistance(guess, word) <= 1) return true;
      }
    }
    return false;
  }

  // Multi-word guess: every word must match a distinct word in expected (exact or 1-char typo for >=5 chars)
  if (submittedWords.length <= expectedWords.length) {
    const used = new Set<number>();
    const allMatched = submittedWords.every((guessWord) => {
      const idx = expectedWords.findIndex((expWord, i) => {
        if (used.has(i)) return false;
        if (guessWord === expWord) return true;
        if (
          guessWord.length >= 5 &&
          expWord.length >= 5 &&
          levenshteinDistance(guessWord, expWord) <= 1
        ) {
          return true;
        }
        return false;
      });
      if (idx !== -1) {
        used.add(idx);
        return true;
      }
      return false;
    });
    if (allMatched) return true;
  }

  return false;
}

/**
 * Compares user guess against admin's expected answer (supports comma-separated aliases,
 * case-insensitive/trimmed comparison, and individual name tokens like first name).
 */
export function isAnswerMatch(submittedRaw: string, expectedRaw: string): boolean {
  const submitted = normalizeText(submittedRaw);
  if (submitted.length < 2) return false;

  const candidates = expectedRaw
    .split(",")
    .map((c) => normalizeText(c))
    .filter(Boolean);

  return candidates.some((candidate) =>
    matchesSingleCandidate(submitted, candidate)
  );
}
