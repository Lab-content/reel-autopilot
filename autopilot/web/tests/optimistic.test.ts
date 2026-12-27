import test from "node:test";
import assert from "node:assert/strict";
import type { Data } from "../app/types.ts";
import { optimistic } from "../lib/optimistic.ts";
import { DEFAULT_CONFIG, DEFAULT_ENGINES } from "../lib/plan.ts";

const item = (id: string, n: number) => ({ id, title: id, caption: "", hashtags: [], poll: null, file_id: "", cover_id: null, added_at: `2026-12-2${n}T00:00:00Z`, priority: 0, at: null, removed: false });
const d = { now: "2026-12-25T09:00:00Z", config: DEFAULT_CONFIG, engines: DEFAULT_ENGINES, queue: [item("a", 0), item("b", 1)], plan: [], log: [], alerts: [{ file: "x" }, { file: "y" }], fiches: [{ page: "p", "ID Instagram": "a", Statut: "En file" }] } as unknown as Data;

test("a switch changes at once and the source stays as it was", () => {
  assert.equal(optimistic(d, "config", { config: { ntfy: true } }).config.ntfy, true);
  assert.equal(d.config.ntfy, false);
  assert.deepEqual(optimistic(d, "engines", { engines: { enabled: { B: true } } }).engines.enabled, { A: true, B: true, C: false });
});
test("the plan follows the queue", () => {
  const ids = (x: Data) => x.plan.slice(0, 2).map((s) => s.id);
  assert.deepEqual(ids(optimistic(d, "queue", { id: "b", edit: { priority: 1 } })), ["b", "a"]);
  assert.deepEqual(ids(optimistic(d, "queue", { id: "a", edit: { removed: true } })), ["b", null]);
  assert.deepEqual(ids(optimistic(d, "redo", { id: "a" })), ["b", null]);
});
test("alerts, reels, unknown actions", () => {
  assert.deepEqual(optimistic(d, "dismiss", { file: "x" }).alerts.map((a) => a.file), ["y"]);
  assert.equal(optimistic(d, "shared", { id: "a" }).fiches[0].Statut, "Partagé à tous");
  assert.equal(optimistic(d, "run", { workflow: "qa" }), d);
});
