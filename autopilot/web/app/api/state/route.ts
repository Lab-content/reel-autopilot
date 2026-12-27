import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, list, readState, readText, stateText } from "@/lib/drive";
import { latestRuns } from "@/lib/github";
import { all } from "@/lib/notion";
import { DEFAULT_CONFIG, DEFAULT_ENGINES, merged, plan, type Config, type Engines, type Item, type LogEntry, type Override } from "@/lib/plan";

export const maxDuration = 60;
export const dynamic = "force-dynamic";
const alertsSeen = new Map<string, object>(); // an alert file never changes, so it is read once

async function alerts() {
  const files = await list(`'${await dir("alerts")}' in parents and trashed = false`, undefined, "createdTime desc", 25);
  const out = await Promise.all(files.map(async (f) => { const a = alertsSeen.get(f.id) ?? { file: f.id, ...JSON.parse(await readText(f.id)) }; alertsSeen.set(f.id, a); return a; }));
  for (const k of alertsSeen.keys()) if (!files.some((f) => f.id === k)) alertsSeen.delete(k);
  return out;
}

/** The dashboard's data in two parts, so what he works with never waits for the rest: "core" (settings, reels, queue, alerts) and "more" (stats, checks, runs). */
export async function GET(req: Request) {
  const no = await guard();
  if (no) return no;
  const errors: string[] = [], google = !["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"].some((k) => !process.env[k]);
  const get = async <T,>(name: string, f: () => Promise<T>, d: T): Promise<T> => { try { return await f(); } catch (e) { errors.push(`${name} : ${(e as Error).message.slice(0, 160)}`); return d; } };
  const drive = google && (await get("Drive", async () => { await dir("state"); return true; }, false));
  const S = <T,>(f: string, d: T) => (drive ? get(f, () => readState(f, d), d) : Promise.resolve(d));
  const T = (name: string, f: string) => (drive ? get<string | null>(name, () => stateText(f), null) : Promise.resolve(null));

  if (new URL(req.url).searchParams.get("part") === "more") {
    const names = ["collect", "transcribe", "scripts", "edit", "qa", "post", "insights", "selftest"];
    const [insights, selftest, proposal, lessons, A, B, C, runs] = await Promise.all([S<unknown>("insights/latest.json", null), S<unknown>("selftest.json", null), T("proposition", "lessons_proposal.md"), T("leçons", "lessons.md"),
      S<unknown>("engines-status/A.json", null), S<unknown>("engines-status/B.json", null), S<unknown>("engines-status/C.json", null),
      process.env.GITHUB_TOKEN ? get("GitHub", async () => Object.fromEntries(await Promise.all(names.map(async (w) => [w, (await latestRuns(`autopilot-${w}.yml`, 1))[0] ?? null] as const))), {}) : {}]);
    return NextResponse.json({ insights, selftest, proposal, lessons, engineStatus: { A, B, C }, runs, moreErrors: errors });
  }
  const missing = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN", "NOTION_TOKEN", "NOTION_REELS_DB", "GITHUB_TOKEN", "VAPID_PUBLIC_KEY"].filter((k) => !process.env[k]);
  const [cfg, eng, queue, overrides, log, exportsSeen, fiches, alertList] = await Promise.all([
    S<Partial<Config>>("config.json", {}), S<Partial<Engines>>("engines.json", {}), S<Item[]>("queue.json", []), S<Record<string, Override>>("overrides.json", {}), S<LogEntry[]>("log.json", []),
    S<Record<string, { name: string; result: string; new?: number }>>("exports.json", {}),
    process.env.NOTION_TOKEN && process.env.NOTION_REELS_DB ? get("Notion", all, []) : [], drive ? get("alertes", alerts, []) : []]);
  const config = { ...DEFAULT_CONFIG, ...cfg }, engines = { ...DEFAULT_ENGINES, ...eng, enabled: { ...DEFAULT_ENGINES.enabled, ...eng.enabled } };
  return NextResponse.json({ now: new Date().toISOString(), missing, errors, config, engines, queue: merged(queue, overrides, log), plan: plan(config, queue, overrides, log, new Date()), log,
    lastExport: Object.values(exportsSeen).at(-1) ?? null, fiches, alerts: alertList, vapid: process.env.VAPID_PUBLIC_KEY ?? null });
}
