// What a click changes on screen at once, while the server is still saving it. Same rules as app/api/action/route.ts.
import type { Data } from "../app/types.ts";
import { plan } from "./plan.ts";
/* eslint-disable @typescript-eslint/no-explicit-any */

const replan = (d: Data): Data => ({ ...d, plan: plan(d.config, d.queue.filter((q) => !q.removed), {}, d.log, new Date(d.now)) });
const fiche = (d: Data, id: string, f: Record<string, string>): Data => ({ ...d, fiches: d.fiches.map((x) => (x["ID Instagram"] === id ? { ...x, ...f } : x)) });

/** The data as it will be after this action. Unknown actions change nothing. */
export function optimistic(d: Data, type: string, b: Record<string, any>): Data {
  switch (type) {
    case "config": return replan({ ...d, config: { ...d.config, ...b.config } });
    case "engines": return { ...d, engines: { ...d.engines, ...b.engines, enabled: { ...d.engines.enabled, ...b.engines.enabled } } };
    case "dismiss": return { ...d, alerts: d.alerts.filter((a) => a.file !== b.file) };
    case "queue": return replan({ ...d, queue: d.queue.map((q) => (q.id === b.id ? { ...q, ...b.edit } : q)) });
    case "voice": return fiche(d, b.id, { Voix: b.file });
    case "send": return fiche(d, b.id, { Statut: "Voix ajoutée", Erreur: "" });
    case "redo": return replan({ ...fiche(d, b.id, { Statut: "Voix ajoutée", Erreur: "" }), queue: d.queue.map((q) => (q.id === b.id ? { ...q, removed: true } : q)) });
    case "video": return fiche(d, b.id, { Statut: "Contrôle qualité", Erreur: "" });
    case "reject": return fiche(d, b.id, { Statut: "Écarté" });
    case "shared": return fiche(d, b.id, { Statut: "Partagé à tous" });
    case "save": return b.fields ? fiche(d, b.id, b.fields) : d;
    default: return d;
  }
}
