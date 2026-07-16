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
  assert.match(envExample, /^ADMIN_PASSWORD=/m);
  await access(new URL("../public/character.png", import.meta.url));
  await access(new URL("../public/og.png", import.meta.url));
});
