/** Elapsed time from the question opening, or from the previous submission on a retry. */
export function createAttemptClock() {
  let startedAt: number | undefined;
  return {
    reset() { startedAt = performance.now(); },
    measure() {
      const now = performance.now();
      const elapsed = startedAt === undefined ? undefined : Math.round((now - startedAt) / 1000);
      startedAt = now;
      return elapsed;
    }
  };
}
