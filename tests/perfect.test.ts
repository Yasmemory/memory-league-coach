import { test } from "node:test";
import assert from "node:assert/strict";
import { calculatePerfectStats, isPerfectPracticeLog, STANDARD_SCORES } from "../src/lib/perfect.ts";
import { filterLogsByRoute, filterLogsBySelfRating } from "../src/lib/analytics-route-rating.ts";
import { readFileSync } from "node:fs";

test("standard competition maxima and below-max scores for all disciplines", () => {
  for (const [discipline, score] of Object.entries(STANDARD_SCORES)) {
    for (const mode of ["train", "rated", "official", undefined]) {
      assert.equal(isPerfectPracticeLog({ discipline, score, mode }), true);
      assert.equal(isPerfectPracticeLog({ discipline, score: score - 1, mode }), false);
    }
  }
});

test("unknown conditions excluded from denominator; all time includes unknown", () => {
  const logs = [
    { discipline: "Cards", score: 52, mode: "rated", time: 25, selfRating: "bad", result: "loss" },
    { discipline: "Cards", score: 48, mode: "rated", time: 20, selfRating: "good", result: "win" },
    { discipline: "Cards", mode: "train", time: 10 },
  ];
  assert.deepEqual(calculatePerfectStats(logs), { perfectRate: 50, perfectCount: 1, eligibleCount: 2, bestTimePerfect: 25, bestTimeAll: 10 });
  assert.equal(isPerfectPracticeLog(logs[0]), true);
  assert.equal(isPerfectPracticeLog(logs[1]), false);
  assert.equal(logs[0].result, "loss");
});

test("Train perfect records contribute to rate and perfect best time", () => {
  assert.deepEqual(calculatePerfectStats([
    { discipline: "Cards", mode: "train", score: 52, time: 15 },
    { discipline: "Cards", mode: "train", score: 48, time: 10 },
  ]), { perfectRate: 50, perfectCount: 1, eligibleCount: 2, bestTimePerfect: 15, bestTimeAll: 10 });
});

test("no eligible records and invalid times", () => {
  assert.equal(calculatePerfectStats([]).perfectRate, null);
  assert.deepEqual(calculatePerfectStats([{ discipline: "Cards", mode: "train", time: 10 }]), { perfectRate: null, perfectCount: 0, eligibleCount: 0, bestTimePerfect: null, bestTimeAll: 10 });
  assert.equal(calculatePerfectStats([{ discipline: "Cards", mode: "rated", score: 48, time: 0 }]).bestTimePerfect, null);
  for (const time of [0, -1, NaN, Infinity, null]) {
    assert.equal(calculatePerfectStats([{ discipline: "Cards", mode: "rated", score: 52, time }]).bestTimeAll, null);
  }
  assert.equal(isPerfectPracticeLog({ discipline: "Cards", mode: "rated", score: 53 }), "unknown");
  assert.equal(isPerfectPracticeLog({ discipline: "Unsupported", mode: "rated", score: 1 }), "unknown");
});

test("an explicit item count overrides the standard set size safely", () => {
  assert.equal(isPerfectPracticeLog({ discipline: "Names", mode: "train", score: 20, totalItems: 20 }), true);
  assert.equal(isPerfectPracticeLog({ discipline: "Names", mode: "train", score: 19, totalItems: 20 }), false);
  assert.equal(isPerfectPracticeLog({ discipline: "Names", mode: "train", score: 20 }), false);
  assert.equal(isPerfectPracticeLog({ discipline: "Names", mode: "train", score: 21, totalItems: 20 }), "unknown");
});

test("perfect calculations use the supplied filter results", () => {
  const logs = [
    { discipline: "Cards", mode: "rated", score: 52, time: 25, routeId: "a", selfRating: "bad" },
    { discipline: "Cards", mode: "rated", score: 48, time: 20, routeId: "b", selfRating: "good" },
  ] as Parameters<typeof filterLogsByRoute>[0];
  assert.equal(calculatePerfectStats(filterLogsByRoute(logs, "a")).perfectRate, 100);
  assert.equal(calculatePerfectStats(filterLogsBySelfRating(logs, "good")).perfectRate, 0);
});

test("log table removes automatic judgment and colors only perfect score with both themes", () => {
  const source = readFileSync(new URL("../src/components/CoachApp.tsx", import.meta.url), "utf8");
  assert.ok(!source.includes('t("judgment")'));
  assert.ok(!source.includes("isSuccessfulLog("));
  assert.match(source, /title=\{isPerfectPracticeLog\(log\) === true \? "Perfect"/);
  assert.match(source, /text-red-600 dark:text-red-400/);
  assert.ok(!source.includes("judgment:"));
  assert.match(source, /perfectRate: "パーフェクト率"/);
  assert.match(source, /perfectRate: "Perfect rate"/);
  assert.match(source, /bestTimePerfect: "ベストタイム（Perfect）"/);
  assert.match(source, /bestTimeAll: "Best Time \(All\)"/);
  assert.match(source, /<BestTimeMetric perfect=\{item\.bestTimePerfect\} all=\{item\.bestTimeAll\} \/>/);
  assert.match(source, /<dt[^>]*>Perfect<\/dt><dd>\{display\(perfect\)\}<\/dd>/);
  assert.match(source, /<dt[^>]*>All<\/dt><dd>\{display\(all\)\}<\/dd>/);
});
