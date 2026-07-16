import { env } from "cloudflare:workers";
import { isDemoMode } from "../../../lib/runtime-mode";

export async function POST(request: Request) {
  if (isDemoMode()) {
    return Response.json({ error: "演示模式不提供后台。" }, { status: 404 });
  }
  const { password } = (await request.json()) as { password?: string };
  if (!password || password !== env.ADMIN_PASSWORD) {
    return Response.json({ error: "密码不对，再想想看。" }, { status: 401 });
  }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_key TEXT NOT NULL UNIQUE,
    submission_time TEXT NOT NULL,
    invitation_status TEXT NOT NULL,
    selected_date TEXT,
    custom_date TEXT,
    selected_food TEXT,
    custom_food TEXT,
    selected_activities TEXT,
    custom_activity TEXT,
    additional_message TEXT
  )`).run();
  const results = await env.DB.prepare("SELECT * FROM submissions ORDER BY submission_time DESC").all();
  return Response.json({ submissions: results.results });
}
