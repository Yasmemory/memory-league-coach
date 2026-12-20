import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const coachAppSource = readFileSync(new URL("../src/components/CoachApp.tsx", import.meta.url), "utf8");
const globalCssSource = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("Practice log table constrains long memos to a cell-level horizontal scroller", () => {
  assert.match(coachAppSource, /w-full table-fixed[^\n]*min-w-\[1050px\][^\n]*min-w-\[900px\]/);
  assert.match(coachAppSource, /msa-memo-scroll w-full overflow-x-auto whitespace-pre/);
  assert.match(coachAppSource, /title=\{log\.memo \|\| undefined\}/);
  assert.match(globalCssSource, /\.msa-memo-scroll\s*\{\s*scrollbar-color: rgb\(161 161 170\) transparent/);
  assert.doesNotMatch(coachAppSource, /min-w-56[^\n]*value=\{draft\.memo\}/);
});

test("Practice log edit memo stays inside its column and can wrap", () => {
  assert.match(coachAppSource, /<textarea className=\{`\$\{editInputClass\} min-h-16 resize-y whitespace-pre-wrap py-2`\}/);
});

test("Practice log actions use a fixed sticky right column", () => {
  assert.match(coachAppSource, /<col className="w-36" \/>/);
  assert.match(coachAppSource, /sticky right-0 z-10 bg-zinc-50[^\n]*dark:bg-zinc-900/);
  assert.match(coachAppSource, /sticky right-0 z-\[1\] bg-white text-zinc-900[^\n]*dark:bg-zinc-900 dark:text-zinc-100/);
});

test("Practice memo has explicit readable light and dark text colors", () => {
  assert.match(coachAppSource, /overflow-x-auto whitespace-pre[^\n]*text-zinc-800 dark:text-zinc-200/);
});

test("Log tables abbreviate only the displayed International Names badge", () => {
  assert.match(coachAppSource, /<DisciplineBadge discipline=\{log\.discipline\} compact \/>/);
  assert.match(coachAppSource, /compact && discipline === "International Names" \? "Inter" : discipline/);
  assert.match(coachAppSource, /title=\{discipline\}/);
});

test("Log table uses the requested compact column order and widths", () => {
  assert.match(coachAppSource, /\[t\("date"\), "Mode", t\("discipline"\), "Score", "Time", t\("route"\), t\("selfRating"\), t\("memo"\)\]/);
  assert.match(coachAppSource, /<col className="w-24" \/>\s*<col className="w-20" \/>\s*<col className="w-24" \/>\s*<col className="w-16" \/>\s*<col className="w-20" \/>\s*<col className="w-28" \/>\s*<col className="w-20" \/>\s*<col \/>/);
  assert.match(coachAppSource, /isEditing \? "bg-amber-50\/60" : "h-14 hover:bg-zinc-50"/);
});

test("Mode shows one compact badge while retaining details in its title", () => {
  assert.match(coachAppSource, /<td className=\{`\$\{cellClass\} min-w-0 overflow-hidden`\}>/);
  assert.match(coachAppSource, /inline-flex max-w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-md border/);
  assert.match(coachAppSource, />\{getModeLabel\(mode\)\}<\/span>/);
  assert.doesNotMatch(coachAppSource, />\{\[getModeLabel\(mode\), \.\.\.matchDetails\]\.join/);
});

test("Analytics self rating uses one value button and a compact menu", () => {
  assert.match(coachAppSource, /<SelfRatingMenu value=\{log\.selfRating \?\? null\}/);
  assert.match(coachAppSource, /aria-haspopup="menu"/);
  assert.match(coachAppSource, /role="menu" className="absolute[^\n]*flex items-center gap-1/);
  assert.match(coachAppSource, /disabled=\{saving\}/);
  assert.match(coachAppSource, /onClick=\{\(\) => void choose\(null\)\}/);
});

test("Best Time Perfect and All share one metric card", () => {
  assert.match(coachAppSource, /function BestTimeMetric/);
  assert.match(coachAppSource, /<dt[^>]*>Perfect<\/dt><dd>\{display\(perfect\)\}<\/dd>/);
  assert.match(coachAppSource, /<dt[^>]*>All<\/dt><dd>\{display\(all\)\}<\/dd>/);
});

test("Analytics self-rating cards separate light and dark colors", () => {
  assert.match(coachAppSource, /border-zinc-200 bg-white[^\n]*text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100/);
});

test("Tailwind dark variants follow the app theme class instead of the OS theme", () => {
  assert.match(globalCssSource, /@custom-variant dark \(&:where\(\.dark, \.dark \*\)\);/);
});

test("enabled and disabled buttons expose appropriate cursors", () => {
  assert.match(globalCssSource, /button:not\(:disabled\)\s*\{\s*cursor: pointer;/);
  assert.match(globalCssSource, /button:disabled\s*\{\s*cursor: not-allowed;/);
});
