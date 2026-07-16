import { env } from "cloudflare:workers";
import { isDemoMode } from "../../../lib/runtime-mode";

type Submission = {
  clientKey?: string;
  invitationStatus?: string;
  selectedDate?: string;
  customDate?: string;
  selectedFood?: string;
  customFood?: string;
  selectedActivities?: string[];
  customActivity?: string;
  additionalMessage?: string;
};

const createTable = `CREATE TABLE IF NOT EXISTS submissions (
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
)`;

async function ensureTable() {
  await env.DB.prepare(createTable).run();
}

export async function POST(request: Request) {
  if (isDemoMode()) {
    return Response.json({ error: "演示模式不会保存数据。" }, { status: 403 });
  }
  try {
    const body = (await request.json()) as Submission;
    if (!body.clientKey || !body.invitationStatus) {
      return Response.json({ error: "信息不完整" }, { status: 400 });
    }
    await ensureTable();
    const now = new Date().toISOString();
    await env.DB.prepare(`INSERT INTO submissions (
      client_key, submission_time, invitation_status, selected_date, custom_date,
      selected_food, custom_food, selected_activities, custom_activity, additional_message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(client_key) DO UPDATE SET
      submission_time = excluded.submission_time,
      invitation_status = excluded.invitation_status,
      selected_date = excluded.selected_date,
      custom_date = excluded.custom_date,
      selected_food = excluded.selected_food,
      custom_food = excluded.custom_food,
      selected_activities = excluded.selected_activities,
      custom_activity = excluded.custom_activity,
      additional_message = excluded.additional_message`)
      .bind(
        body.clientKey,
        now,
        body.invitationStatus,
        body.selectedDate || null,
        body.customDate || null,
        body.selectedFood || null,
        body.customFood || null,
        JSON.stringify(body.selectedActivities || []),
        body.customActivity || null,
        body.additionalMessage || null,
      ).run();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "好像没有成功送达。" }, { status: 500 });
  }
}
