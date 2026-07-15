import { env } from "cloudflare:workers";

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
      invitation_status = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.invitation_status ELSE excluded.invitation_status END,
      selected_date = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.selected_date ELSE excluded.selected_date END,
      custom_date = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.custom_date ELSE excluded.custom_date END,
      selected_food = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.selected_food ELSE excluded.selected_food END,
      custom_food = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.custom_food ELSE excluded.custom_food END,
      selected_activities = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.selected_activities ELSE excluded.selected_activities END,
      custom_activity = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.custom_activity ELSE excluded.custom_activity END,
      additional_message = CASE WHEN submissions.invitation_status = '已提交' THEN submissions.additional_message ELSE excluded.additional_message END`)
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
