export type EmailEnvironment = {
  DB: D1Database;
  APP_MODE?: string;
  INVITATION_EMAIL_FROM?: string;
  INVITATION_EMAIL_TO?: string;
  INVITATION_EMAIL?: {
    send(message: { from: string; to: string; subject: string; text: string }): Promise<{ messageId: string }>;
  };
};

const maxAttempts = 6;
const leaseDuration = 5 * 60_000;

export function getInvitationMailer(env: EmailEnvironment) {
  const { INVITATION_EMAIL: binding, INVITATION_EMAIL_FROM: from, INVITATION_EMAIL_TO: to } = env;
  if (env.APP_MODE === "demo" || !binding || !from || !to) return;
  return (text: string) => binding.send({ from, to, subject: "给特别的你 · 收到一份邀请回复", text });
}

export async function ensureEmailOutbox(db: D1Database) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS invitation_emails (
    id TEXT PRIMARY KEY NOT NULL,
    body TEXT NOT NULL,
    next_attempt_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    sent_at INTEGER
  )`).run();
}

export async function deliverInvitationEmails(env: EmailEnvironment, id?: string) {
  const send = getInvitationMailer(env);
  if (!send) return;

  const { DB: db } = env;
  if (!id) await ensureEmailOutbox(db);
  const now = Date.now();
  const jobs = id ? [{ id }] : (await db.prepare(
    `SELECT id FROM invitation_emails
     WHERE sent_at IS NULL AND attempts < ? AND next_attempt_at <= ?
     ORDER BY next_attempt_at LIMIT 10`,
  ).bind(maxAttempts, now).all<{ id: string }>()).results;

  for (const job of jobs) {
    const startedAt = Date.now();
    const claimed = await db.prepare(
      `UPDATE invitation_emails SET attempts = attempts + 1, next_attempt_at = ?
       WHERE id = ? AND sent_at IS NULL AND attempts < ? AND next_attempt_at <= ?
       RETURNING body, attempts`,
    ).bind(startedAt + leaseDuration, job.id, maxAttempts, startedAt)
      .first<{ body: string; attempts: number }>();
    if (!claimed) continue;

    try {
      await send(claimed.body);
    } catch {
      const retryAt = Date.now() + 60_000 * 2 ** claimed.attempts;
      await db.prepare(
        "UPDATE invitation_emails SET next_attempt_at = ? WHERE id = ? AND attempts = ?",
      ).bind(retryAt, job.id, claimed.attempts).run();
      console.error("Invitation email send failed", { id: job.id, attempt: claimed.attempts });
      continue;
    }

    await db.prepare(
      "UPDATE invitation_emails SET sent_at = ?, body = '' WHERE id = ? AND attempts = ?",
    ).bind(Date.now(), job.id, claimed.attempts).run();
  }
}
