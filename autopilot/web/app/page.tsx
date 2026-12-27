import { after } from "next/server";
import { isAuthed } from "@/lib/auth";
import { warm } from "@/lib/drive";
import Dashboard from "./dashboard";
import Login from "./login";

export const dynamic = "force-dynamic";
export default async function Page() {
  const ok = await isAuthed();
  if (ok) after(warm);
  return ok ? <Dashboard /> : <Login ready={!!process.env.APP_PASSWORD && !!process.env.APP_SECRET} />;
}
