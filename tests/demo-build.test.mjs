import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

test("builds a standalone demo without server bindings", async () => {
  const dist = new URL("../dist-demo/", import.meta.url);
  const html = await readFile(new URL("index.html", dist), "utf8");
  assert.match(html, /给特别的你/);
  assert.match(html, /不会保存或发送/);

  const assetNames = await readdir(new URL("assets/", dist));
  const jsNames = assetNames.filter((name) => name.endsWith(".js"));
  const cssNames = assetNames.filter((name) => name.endsWith(".css"));
  assert.ok(jsNames.length > 0, "expected a JavaScript bundle");
  assert.ok(cssNames.length > 0, "expected a CSS bundle");

  const readAssets = (names) => Promise.all(names.map((name) => readFile(new URL(`assets/${name}`, dist), "utf8")));
  const clientCode = (await readAssets(jsNames)).join("\n");
  const css = (await readAssets(cssNames)).join("\n");

  assert.match(clientCode, /这是一个可以亲手/);
  assert.match(clientCode, /走一遍的/);
  assert.match(clientCode, /不会保存，也不会发送/);
  assert.match(clientCode, /重新体验/);
  assert.match(clientCode, /上传照片，变成小人/);
  assert.match(clientCode, /现在的小人是我/);
  assert.match(clientCode, /照片只在浏览器本地处理，不会上传/);
  assert.match(clientCode, /createObjectURL/);
  assert.match(clientCode, /toDataURL\(/);
  assert.match(clientCode, /可以多选，也可以不选/);
  assert.match(clientCode, /只能选明天或之后的日期/);
  assert.doesNotMatch(clientCode, /cloudflare:workers/);
  assert.doesNotMatch(clientCode, /ADMIN_PASSWORD|RESEND_API_KEY|NOTIFICATION_EMAIL/);
  assert.doesNotMatch(clientCode, /example\.com/);
  assert.match(css, /prefers-reduced-motion/);

  await access(new URL("character.webp", dist));
  await access(new URL("character.png", dist));
  await access(new URL("og.png", dist));
});
