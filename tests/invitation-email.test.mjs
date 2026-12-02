import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../lib/invitation-email.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const { getInvitationMailer, ensureEmailOutbox, deliverInvitationEmails } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

function database() {
  const sqlite = new DatabaseSync(":memory:");
  const db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      let values = [];
      return {
        bind(...parameters) { values = parameters; return this; },
        async run() { return statement.run(...values); },
        async first() { return statement.get(...values) ?? null; },
        async all() { return { results: statement.all(...values) }; },
      };
    },
  };
  return { sqlite, db };
}

test("test and demo deployments do not send email or touch the outbox", async () => {
  for (const env of [{}, { APP_MODE: "demo", INVITATION_EMAIL: { send() { assert.fail(); } } }]) {
    assert.equal(getInvitationMailer(env), undefined);
    await deliverInvitationEmails(env);
  }
});

test("outbox sends to the server recipient once and clears delivered content", async () => {
  const { sqlite, db } = database();
  try {
    await ensureEmailOutbox(db);
    await db.prepare("INSERT INTO invitation_emails (id, body, next_attempt_at) VALUES (?, ?, ?)")
      .bind("reply-1", "时间：明天\n餐饮：火锅\n活动：散步\n留言：测试", 0).run();
    const messages = [];
    const env = {
      DB: db, APP_MODE: "live", INVITATION_EMAIL_FROM: "notify@example.com",
      INVITATION_EMAIL_TO: "owner@example.com",
      INVITATION_EMAIL: { async send(message) { messages.push(message); return { messageId: "mock-1" }; } },
    };
    await deliverInvitationEmails(env, "reply-1");
    await deliverInvitationEmails(env, "reply-1");
    assert.equal(messages.length, 1);
    assert.equal(messages[0].to, "owner@example.com");
    assert.match(messages[0].text, /时间：明天[\s\S]*留言：测试/);
    const row = await db.prepare("SELECT * FROM invitation_emails").first();
    assert.equal(row.body, "");
    assert.equal(row.attempts, 1);
    assert.ok(row.sent_at > 0);
  } finally { sqlite.close(); }
});

test("failed jobs back off, can be retried, and stop after six attempts", async () => {
  const { sqlite, db } = database();
  try {
    await ensureEmailOutbox(db);
    await db.prepare("INSERT INTO invitation_emails (id, body, next_attempt_at) VALUES (?, ?, ?)")
      .bind("retry-1", "测试回复", 0).run();
    let attempts = 0;
    const env = {
      DB: db, INVITATION_EMAIL_FROM: "notify@example.com", INVITATION_EMAIL_TO: "owner@example.com",
      INVITATION_EMAIL: { async send() { attempts++; throw new Error("simulated failure"); } },
    };
    await deliverInvitationEmails(env, "retry-1");
    await deliverInvitationEmails(env);
    assert.equal(attempts, 1);
    let row = await db.prepare("SELECT * FROM invitation_emails").first();
    assert.equal(row.sent_at, null);
    assert.equal(row.body, "测试回复");
    assert.ok(row.next_attempt_at > Date.now());
    for (let index = 0; index < 6; index++) {
      await db.prepare("UPDATE invitation_emails SET next_attempt_at = 0").run();
      await deliverInvitationEmails(env);
    }
    row = await db.prepare("SELECT * FROM invitation_emails").first();
    assert.equal(attempts, 6);
    assert.equal(row.attempts, 6);
  } finally { sqlite.close(); }
});
