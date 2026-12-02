import { env, waitUntil } from "cloudflare:workers";
import { deliverInvitationEmails, ensureEmailOutbox, getInvitationMailer } from "../../../lib/invitation-email";
import { isDemoMode } from "../../../lib/runtime-mode";

type Submission = {
  clientKey?: string;
  submissionId?: string;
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
    if (!validSubmission(body)) {
      return Response.json({ error: "信息不完整" }, { status: 400 });
    }
    await ensureTable();
    const now = new Date().toISOString();
    const confirmed = body.invitationStatus === "已提交";
    const notify = confirmed && getInvitationMailer(env);
    if (confirmed && env.INVITATION_EMAIL && !notify) {
      console.error("Invitation email addresses are not configured");
      return Response.json({ error: "好像没有成功送达。" }, { status: 503 });
    }
    const values = [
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
    ];
    const dedupeClause = notify ? "WHERE NOT EXISTS (SELECT 1 FROM invitation_emails WHERE id = ?)" : "WHERE 1";
    let emailId = "";
    if (notify) {
      // Older clients do not send a submission ID. Their identical payloads share a derived ID.
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(
        JSON.stringify([body.clientKey, body.submissionId || values.slice(2)]),
      ));
      emailId = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
      await ensureEmailOutbox(env.DB);
    }

    const save = env.DB.prepare(`INSERT INTO submissions (
      client_key, submission_time, invitation_status, selected_date, custom_date,
      selected_food, custom_food, selected_activities, custom_activity, additional_message
    ) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ${dedupeClause}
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
      .bind(...values, ...(notify ? [emailId] : []));

    if (notify) {
      const email = [
        "你收到了一份新的邀请回复。",
        "",
        `时间：${[body.selectedDate, body.customDate].filter(Boolean).join(" · ") || "未填写"}`,
        `餐饮：${[body.selectedFood, body.customFood].filter(Boolean).join(" · ") || "未填写"}`,
        `活动：${[...(body.selectedActivities || []), body.customActivity].filter(Boolean).join("、") || "未填写"}`,
        "",
        "留言：",
        body.additionalMessage || "未填写",
      ].join("\n");
      const enqueue = env.DB.prepare(
        "INSERT INTO invitation_emails (id, body, next_attempt_at) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING",
      ).bind(emailId, email, Date.now());
      await env.DB.batch([save, enqueue]);
      waitUntil(deliverInvitationEmails(env, emailId).catch(() => {
        console.error("Invitation email job could not run", { id: emailId });
      }));
    } else {
      await save.run();
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "好像没有成功送达。" }, { status: 500 });
  }
}

function validSubmission(body: Submission | null): body is Submission & { clientKey: string; invitationStatus: string } {
  if (!body || typeof body.clientKey !== "string" || !body.clientKey || body.clientKey.length > 128) return false;
  if (body.invitationStatus !== "已提交" && body.invitationStatus !== "暂未继续") return false;

  const textFields = [
    body.submissionId, body.selectedDate, body.customDate, body.selectedFood,
    body.customFood, body.customActivity, body.additionalMessage,
  ];
  return textFields.every((value) => value == null || (typeof value === "string" && value.length <= 2000))
    && (body.selectedActivities == null || (
      Array.isArray(body.selectedActivities)
      && body.selectedActivities.length <= 50
      && body.selectedActivities.every((value) => typeof value === "string" && value.length <= 200)
    ));
}
