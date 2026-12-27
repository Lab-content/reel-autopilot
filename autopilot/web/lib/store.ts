"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Act, Core, Data, More, Reel } from "../app/types";
import { optimistic } from "./optimistic";

const KEY = "ap:v1", NONE: More = { insights: null, selftest: null, proposal: null, lessons: null, engineStatus: {}, runs: {}, moreErrors: [] };
const reels = new Map<string, Reel>();
type Job = { type: string; body: Record<string, unknown> };

/** Private data kept on this device, so the site opens at once. Removed at logout. */
export const forget = () => { reels.clear(); try { localStorage.removeItem(KEY); } catch { /* storage is off */ } };

/**
 * The data of the whole site.
 * - It opens with the last data seen on this device, then refreshes in the background.
 * - A click shows at once. The server saves behind, one change after the other; a refused change goes back and says why.
 */
export function useStore(say: (t: string) => void) {
  const base = useRef<Data | null>(null), jobs = useRef<Job[]>([]), chain = useRef<Promise<unknown>>(Promise.resolve()), gen = useRef(0), soon = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [d, setD] = useState<Data | null>(null), [err, setErr] = useState(""), [saving, setSaving] = useState(0), [loading, setLoading] = useState(false);

  const show = useCallback(() => { setSaving(jobs.current.length); if (base.current) setD(jobs.current.reduce((x, j) => optimistic(x, j.type, j.body), base.current)); }, []);
  const load = useCallback(async (part: "core" | "more") => {
    const g = gen.current;
    if (part === "core") setLoading(true);
    const r = await fetch(`/api/state?part=${part}`).catch(() => null), j = r?.ok ? await r.json().catch(() => null) : null;
    if (part === "core") setLoading(false);
    if (r?.status === 401) { forget(); return location.reload(); }
    if (!j) { if (part === "core") setErr("Pas de réponse du serveur. Nouvel essai dans une minute."); return; }
    if (part === "core") {
      setErr("");
      if (g !== gen.current) return; // he changed something meanwhile: this answer is already old
      base.current = { ...NONE, ...base.current, ...(j as Core) };
    } else if (base.current) base.current = { ...base.current, ...(j as More) };
    else return j as More;
    show();
    try { localStorage.setItem(KEY, JSON.stringify(base.current)); } catch { /* full or off */ }
  }, [show]);

  useEffect(() => {
    try { const old = localStorage.getItem(KEY); if (old) { base.current = JSON.parse(old); show(); } } catch { /* first visit */ }
    (async () => { const more = load("more"); await load("core"); const m = await more; if (m && base.current) { base.current = { ...base.current, ...m }; show(); } })();
    const free = () => !document.hidden && !jobs.current.length;
    const t = setInterval(() => { if (free()) load("core"); }, 60000), t2 = setInterval(() => { if (free()) load("more"); }, 300000);
    const back = () => { if (free()) load("core"); }, leave = (e: BeforeUnloadEvent) => { if (jobs.current.length) e.preventDefault(); };
    document.addEventListener("visibilitychange", back); addEventListener("beforeunload", leave);
    return () => { clearInterval(t); clearInterval(t2); clearTimeout(soon.current); document.removeEventListener("visibilitychange", back); removeEventListener("beforeunload", leave); };
  }, [load, show]);

  const act: Act = useCallback((type, body = {}, done = "Enregistré.") => {
    const job = { type, body };
    jobs.current.push(job); gen.current++; clearTimeout(soon.current); show();
    const run = async () => {
      const r = await fetch("/api/action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, ...body }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      if (r?.ok && base.current) base.current = optimistic(base.current, type, body);
      jobs.current = jobs.current.filter((x) => x !== job); gen.current++; show();
      if (typeof body.id === "string") reels.delete(body.id);
      if (!jobs.current.length) { clearTimeout(soon.current); soon.current = setTimeout(() => load("core"), 2500); } // a moment later: Notion's search is not instant
      if (r?.status === 401) { forget(); location.reload(); return null; }
      if (!r?.ok) { say(j.error || "Ça n'a pas marché. Vérifie ta connexion et réessaie."); return null; }
      if (done || j.note) say(j.note || done);
      return j;
    };
    const p = chain.current.then(run);
    chain.current = p.catch(() => {});
    return p;
  }, [load, say, show]);
  return { d, err, act, load, busy: saving > 0 || loading };
}

const asked = new Map<string, Promise<Reel>>();
export const knownReel = (id: string) => reels.get(id) ?? null;
/** One reel. Two askers at the same time share one request, so touching a line starts the loading before the page opens. */
export function getReel(id: string, page?: string): Promise<Reel> {
  const now = asked.get(id);
  if (now) return now;
  const p = (async () => {
    const q = await fetch(`/api/reel/${id}${page ? `?page=${page}` : ""}`).catch(() => null), j = await q?.json().catch(() => null);
    if (!q?.ok || !j) throw new Error(j?.error || "Impossible d'ouvrir ce reel.");
    reels.set(id, j);
    return j as Reel;
  })().finally(() => asked.delete(id));
  asked.set(id, p);
  return p;
}
export const prefetchReel = (id: string, page: string) => { if (id && !reels.has(id)) getReel(id, page).catch(() => {}); };

/** A form that follows the saved value until he types. The third value empties the draft after a save, unless he typed again meanwhile. */
export function useDraft<T extends object>(src: T): [T, (x: Partial<T>) => void, () => void, boolean] {
  const [v, setV] = useState<Partial<T>>({});
  return [{ ...src, ...v }, (x) => setV((o) => ({ ...o, ...x })), () => setV((o) => (o === v ? {} : o)), Object.keys(v).length > 0];
}
