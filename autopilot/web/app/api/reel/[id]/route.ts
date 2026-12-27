import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, find, list, stateText } from "@/lib/drive";
import { byId, byPage, sections } from "@/lib/notion";

/** Everything about one reel: texts, pictures of the source, renders, quality control. The browser gives the Notion page it knows, so nothing waits for a search. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const no = await guard();
  if (no) return no;
  const { id } = await params, page = new URL(req.url).searchParams.get("page") ?? "";
  if (!/^[\w-]+$/.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const inside = async (base: string) => { const d = await find(id, await dir(base), true); return d ? list(`'${d}' in parents and trashed = false`, undefined, "createdTime desc", 60) : []; };
  const files = Promise.all([inside("ideas"), inside("renders"), dir("jobs").then((d) => find(id, d, true)).then((d) => (d ? stateText("qa.json", `jobs/${id}`) : null))]);
  files.catch(() => {}); // awaited below, after the 404
  const notion = async () => { const ok = /^[\w-]+$/.test(page), [f, s] = ok ? await Promise.all([byPage(page, id), sections(page).catch(() => null)]) : [null, null];
    if (f && s) return { f, s };
    const g = f ?? (await byId(id)); return g && { f: g, s: await sections(g.page) }; };
  const n = await notion();
  if (!n) return NextResponse.json({ error: "reel introuvable" }, { status: 404 });
  const [images, renders, qa] = await files;
  return NextResponse.json({ fiche: n.f, sections: n.s, images, renders, qa: qa ? JSON.parse(qa) : null });
}
