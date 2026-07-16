import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

test("builds the invitation experience and public assets", async () => {
  const assetsUrl = new URL("../dist/client/assets/", import.meta.url);
  const assetNames = (await readdir(assetsUrl)).filter((name) => name.endsWith(".js"));
  const bundles = await Promise.all(assetNames.map((name) => readFile(new URL(name, assetsUrl), "utf8")));
  const clientCode = bundles.join("\n");

  await access(new URL("../dist/server/index.js", import.meta.url));
  await access(new URL("../dist/client/character.png", import.meta.url));
  await access(new URL("../dist/client/og.png", import.meta.url));
  assert.match(clientCode, /给特别的你/);
  assert.match(clientCode, /看看是什么/);
  assert.doesNotMatch(clientCode, /Your site is taking shape|codex-preview/);
});

test("ships a reusable configuration without a personal Sites project id", async () => {
  const [config, hosting, gitignore, envExample] = await Promise.all([
    readFile(new URL("../config/invitation.ts", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../.gitignore", import.meta.url), "utf8"),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
  ]);

  assert.match(config, /profileUrl/);
  assert.match(config, /food:[\s\S]*options/);
  assert.match(config, /activity:[\s\S]*options/);
  assert.doesNotMatch(hosting, /project_id/);
  assert.match(hosting, /"d1": "DB"/);
  assert.match(gitignore, /!\.env\.example/);
  assert.match(envExample, /^APP_MODE=live$/m);
  assert.match(envExample, /^ADMIN_PASSWORD=/m);
  await access(new URL("../public/character.png", import.meta.url));
  await access(new URL("../public/og.png", import.meta.url));
});

test("keeps demo deployments isolated from saved drafts, submissions, and admin data", async () => {
  const [runtimeMode, experience, submissionsApi, adminApi, adminPage] = await Promise.all([
    readFile(new URL("../lib/runtime-mode.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/invitation-experience.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/submissions/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/admin/page.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(runtimeMode, /APP_MODE/);
  assert.match(runtimeMode, /=== "demo"/);
  assert.match(experience, /demoMode \|\| !clientKey/);
  assert.match(experience, /演示模式 · 不会保存任何内容/);
  assert.match(submissionsApi, /if \(isDemoMode\(\)\)/);
  assert.match(submissionsApi, /status: 403/);
  assert.match(adminApi, /if \(isDemoMode\(\)\)/);
  assert.match(adminApi, /status: 404/);
  assert.match(adminPage, /if \(isDemoMode\(\)\) notFound\(\)/);
});
